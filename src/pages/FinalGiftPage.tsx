import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { CollectionPill } from '../components/CollectionPill';
import { Modal } from '../components/Modal';
import { MusicToggle } from '../components/MusicToggle';
import { Snowfall } from '../components/Snowfall';
import {
  TYPE_BASE_DELAY_MS,
  TYPE_STEP_MS,
  TypedText,
  tokenizeForTypewriter,
  type TypewriterTypo,
} from '../components/TypedText';
import { FINAL_DATES, LETTER } from '../data/letter';
import { useGame } from '../game/GameContext';
import { useReducedMotion } from '../hooks/useReducedMotion';

type FinalStage = 'gift' | 'envelope' | 'letter';

interface FinalGiftPageProps {
  onBack: () => void;
  onOpenCollection: () => void;
}

const LETTER_HELLO = '早安，午安，晚安。';

/**
 * 把信件的每一段拆成打字机字块，并记录每段的起始位置。
 * 所有段落的起始位置连在一起，整封信就从第一个字连续地“打”到最后一个字。
 */
function buildLetterTypeTimeline() {
  let cursor = 0;
  const allTokens: string[] = [];
  const segment = (text: string) => {
    const tokens = tokenizeForTypewriter(text);
    const startToken = cursor;
    cursor += tokens.length;
    allTokens.push(...tokens);
    return { tokens, startToken };
  };

  return {
    to: segment(LETTER.to),
    hello: segment(LETTER_HELLO),
    paragraphs: LETTER.paragraphs.map((paragraph) => segment(paragraph)),
    wish: segment(LETTER.wish),
    anniversary: segment(LETTER.anniversary),
    signature: segment(LETTER.signature),
    finalLines: LETTER.finalLines.map((line) => ({
      date: line.date ? segment(line.date) : null,
      text: segment(line.text),
    })),
    allTokens,
    totalTokens: cursor,
  };
}

interface LetterTypeFrame {
  /** 到这一帧为止，信里一共有多少个字块可见 */
  visibleTokens: number;
  /** 当前正在打错、等待删除的字块 */
  typo: TypewriterTypo | null;
  /** 这一帧停留多久后进入下一帧 */
  delayAfter: number;
}

type LetterTypeSegment = ReturnType<typeof buildLetterTypeTimeline>['to'];

const TYPE_SENTENCE_PAUSE_MS = 550;
const TYPE_PARAGRAPH_PAUSE_MS = 750;
const TYPE_TYPO_HOLD_MS = 1000;
const TYPE_BACKSPACE_GAP_MS = 650;
const TYPE_FINAL_HOLD_MS = 900;

function findPhraseStartToken(tokens: string[], phrase: string): number {
  const phraseChars = Array.from(phrase);
  for (let index = 0; index <= tokens.length - phraseChars.length; index += 1) {
    let matches = true;
    for (let offset = 0; offset < phraseChars.length; offset += 1) {
      if (tokens[index + offset] !== phraseChars[offset]) {
        matches = false;
        break;
      }
    }
    if (matches) return index;
  }
  return -1;
}

function buildLetterTypeFrames(
  timeline: ReturnType<typeof buildLetterTypeTimeline>,
): LetterTypeFrame[] {
  const typoIndexes = new Map<number, string>();

  // 只给信里几个具体的字安排“打错 → 删掉 → 重打”。
  // 错字只是打字过程中的临时帧，最终正文始终是 LETTER 里的原文。
  const addTypo = (segment: LetterTypeSegment | null, phrase: string, wrongChar: string) => {
    if (!segment) return;
    const start = findPhraseStartToken(segment.tokens, phrase);
    if (start < 0) return;
    const targetIndex = segment.startToken + start + Array.from(phrase).length - 1;
    typoIndexes.set(targetIndex, wrongChar);
  };

  addTypo(timeline.paragraphs[0], '什么时候', '侯');
  addTypo(timeline.paragraphs[2], '工科生', '声');
  addTypo(timeline.paragraphs[4], '银装素裹', '果');
  addTypo(timeline.paragraphs[5], '毛茸茸', '绒');
  addTypo(timeline.paragraphs[7], '又是一年圣诞', '蛋');

  const segmentEnds = new Set<number>();
  const markSegmentEnd = (segment: LetterTypeSegment | null) => {
    if (segment && segment.tokens.length > 0) {
      segmentEnds.add(segment.startToken + segment.tokens.length - 1);
    }
  };
  markSegmentEnd(timeline.to);
  markSegmentEnd(timeline.hello);
  timeline.paragraphs.forEach(markSegmentEnd);
  markSegmentEnd(timeline.wish);
  markSegmentEnd(timeline.anniversary);
  markSegmentEnd(timeline.signature);
  timeline.finalLines.forEach((line) => {
    markSegmentEnd(line.date);
    markSegmentEnd(line.text);
  });

  const delayForToken = (index: number) => {
    const token = timeline.allTokens[index];
    let delay = TYPE_STEP_MS;
    const lastChar = token[token.length - 1];
    if ('。！？'.includes(lastChar)) delay += TYPE_SENTENCE_PAUSE_MS;
    if (segmentEnds.has(index)) delay += TYPE_PARAGRAPH_PAUSE_MS;
    return delay;
  };

  const frames: LetterTypeFrame[] = [
    { visibleTokens: 0, typo: null, delayAfter: TYPE_BASE_DELAY_MS },
  ];

  for (let index = 0; index < timeline.totalTokens; index += 1) {
    const wrongChar = typoIndexes.get(index);
    if (wrongChar) {
      // 先打错，停一下；再删掉，留一个回车空白；最后重新打对。
      frames.push({
        visibleTokens: index + 1,
        typo: { index, char: wrongChar },
        delayAfter: TYPE_TYPO_HOLD_MS,
      });
      frames.push({
        visibleTokens: index,
        typo: null,
        delayAfter: TYPE_BACKSPACE_GAP_MS,
      });
    }
    frames.push({
      visibleTokens: index + 1,
      typo: null,
      delayAfter: delayForToken(index),
    });
  }

  const lastFrame = frames[frames.length - 1];
  if (lastFrame) {
    lastFrame.delayAfter = Math.max(lastFrame.delayAfter, TYPE_FINAL_HOLD_MS);
  }

  return frames;
}

const LETTER_TYPE_TIMELINE = buildLetterTypeTimeline();
const LETTER_TYPE_FRAMES = buildLetterTypeFrames(LETTER_TYPE_TIMELINE);

/**
 * 最终页：小镇变暗 → 树与两只熊 → 双人礼物盒 → 信封 → 真实信件。
 * 信件内容逐字来自「周年信.txt」，没有改写或补写私人故事。
 */
export function FinalGiftPage({ onBack, onOpenCollection }: FinalGiftPageProps) {
  const { markFinalLetterOpened, finalLetterOpened, collectedCount } = useGame();
  const reducedMotion = useReducedMotion();
  const [stage, setStage] = useState<FinalStage>('gift');
  const [giftOpening, setGiftOpening] = useState(false);
  const [envelopeOpening, setEnvelopeOpening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [revealLetter, setRevealLetter] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const letterScrollRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (stage !== 'letter') return;
    letterScrollRef.current?.scrollTo({ top: 0 });
  }, [stage]);

  const activeFrame = LETTER_TYPE_FRAMES[Math.min(frameIndex, LETTER_TYPE_FRAMES.length - 1)];
  const typedTokens = revealLetter ? LETTER_TYPE_TIMELINE.totalTokens : activeFrame.visibleTokens;
  const activeTypo = revealLetter ? null : activeFrame.typo;

  // 打字机：按预先生成的帧逐字推进。
  // 普通帧每 90ms 一个字；句号 / 段尾会停下来等读者；
  // 打错字的帧会先显示错字，停一下，再删掉、重新打对。
  useEffect(() => {
    if (stage !== 'letter' || revealLetter) return;

    const frame = LETTER_TYPE_FRAMES[frameIndex];
    if (!frame) {
      setRevealLetter(true);
      return;
    }

    const timer = window.setTimeout(() => {
      if (frameIndex >= LETTER_TYPE_FRAMES.length - 1) {
        setRevealLetter(true);
      } else {
        setFrameIndex((current) => current + 1);
      }
    }, frame.delayAfter);

    return () => window.clearTimeout(timer);
  }, [stage, revealLetter, frameIndex]);

  const openGift = () => {
    if (busy || stage !== 'gift') return;
    setBusy(true);
    setGiftOpening(true);
    timerRef.current = window.setTimeout(
      () => {
        setGiftOpening(false);
        setBusy(false);
        setStage('envelope');
      },
      reducedMotion ? 80 : 920,
    );
  };

  const openEnvelope = () => {
    if (busy || stage !== 'envelope') return;
    setBusy(true);
    setEnvelopeOpening(true);
    timerRef.current = window.setTimeout(
      () => {
        setEnvelopeOpening(false);
        setBusy(false);
        // 每次拆开信封都重新开始打字机效果；减少动态效果时直接显示全文。
        setFrameIndex(0);
        setRevealLetter(reducedMotion);
        setStage('letter');
        markFinalLetterOpened();
      },
      reducedMotion ? 80 : 1020,
    );
  };

  const closeLetter = () => {
    setStage('envelope');
  };

  const revealWholeLetter = () => {
    setRevealLetter(true);
  };

  const letterModal = (
    <Modal
      open={stage === 'letter'}
      onClose={closeLetter}
      ariaLabel="给好朋熊的两周年纪念信"
      className="letter-modal"
      showClose={false}
      closeOnBackdrop={false}
      initialFocusSelector=".letter-close"
    >
      <div className="letter-paper" data-testid="final-letter">
        <header className="letter-toolbar">
          <div>
            <p className="pixel-kicker">A LETTER FOR 好朋熊</p>
            <span>2026.12.25 · 两周年</span>
          </div>
          <button type="button" className="icon-close letter-close" onClick={closeLetter} aria-label="合上信">
            ×
          </button>
        </header>

        <div className="letter-scroll-wrap">
          <div
            className="letter-scroll"
            ref={letterScrollRef}
            onClick={() => {
              if (!revealLetter) revealWholeLetter();
            }}
          >
            <article className={`letter-sheet ${revealLetter ? 'is-reveal-all' : ''}`}>
              <div className="letter-sheet__decor" aria-hidden="true">
                <span className="letter-red-stamp">
                  <b>DEC</b>
                  <i>25</i>
                  <small>2026</small>
                </span>
                <div className="letter-avatars">
                  <img src={ASSETS.characters.avatarLeft} alt="" />
                  <img src={ASSETS.characters.avatarRight} alt="" />
                </div>
              </div>

              <p className="letter-to">
                <TypedText
                  tokens={LETTER_TYPE_TIMELINE.to.tokens}
                  startToken={LETTER_TYPE_TIMELINE.to.startToken}
                  visibleTokens={typedTokens}
                  typing={!revealLetter}
                  typo={activeTypo}
                />
              </p>
              <p className="letter-hello">
                <TypedText
                  tokens={LETTER_TYPE_TIMELINE.hello.tokens}
                  startToken={LETTER_TYPE_TIMELINE.hello.startToken}
                  visibleTokens={typedTokens}
                  typing={!revealLetter}
                  typo={activeTypo}
                />
              </p>

              {LETTER.paragraphs.map((_, index) => (
                <p key={index} className="letter-paragraph">
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.paragraphs[index].tokens}
                    startToken={LETTER_TYPE_TIMELINE.paragraphs[index].startToken}
                    visibleTokens={typedTokens}
                    typing={!revealLetter}
                    typo={activeTypo}
                  />
                </p>
              ))}

              <div className="letter-closing">
                <p>
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.wish.tokens}
                    startToken={LETTER_TYPE_TIMELINE.wish.startToken}
                    visibleTokens={typedTokens}
                    typing={!revealLetter}
                    typo={activeTypo}
                  />
                </p>
                <p>
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.anniversary.tokens}
                    startToken={LETTER_TYPE_TIMELINE.anniversary.startToken}
                    visibleTokens={typedTokens}
                    typing={!revealLetter}
                    typo={activeTypo}
                  />
                </p>
                <p className="letter-signature">
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.signature.tokens}
                    startToken={LETTER_TYPE_TIMELINE.signature.startToken}
                    visibleTokens={typedTokens}
                    typing={!revealLetter}
                    typo={activeTypo}
                  />
                </p>
              </div>

              <div className="letter-finale" aria-label="两周年的话">
                <span className="letter-finale__ornament" aria-hidden="true">
                  ✦
                </span>
                {LETTER.finalLines.map((line, index) => {
                  const typedLine = LETTER_TYPE_TIMELINE.finalLines[index];
                  return (
                    <p key={index} className={line.date ? 'has-date' : 'no-date'}>
                      {line.date && typedLine.date && (
                        <time>
                          <TypedText
                            tokens={typedLine.date.tokens}
                            startToken={typedLine.date.startToken}
                            visibleTokens={typedTokens}
                            typing={!revealLetter}
                            typo={activeTypo}
                          />
                        </time>
                      )}
                      <span>
                        <TypedText
                          tokens={typedLine.text.tokens}
                          startToken={typedLine.text.startToken}
                          visibleTokens={typedTokens}
                          typing={!revealLetter}
                          typo={activeTypo}
                        />
                      </span>
                    </p>
                  );
                })}
              </div>
            </article>
          </div>

          {!revealLetter && (
            <button
              type="button"
              className="letter-type-skip"
              onClick={revealWholeLetter}
              data-testid="letter-reveal-all"
            >
              <span aria-hidden="true">▸</span> 显示全文
            </button>
          )}
        </div>

        <footer className="letter-foot">
          <p>这封信写于两周年。谢谢你一直在这里。</p>
          <div className="letter-foot__actions">
            <button
              type="button"
              className="px-btn px-btn--primary"
              onClick={closeLetter}
              data-testid="close-letter"
            >
              合上信，抱抱熊
            </button>
            <button
              type="button"
              className="px-btn px-btn--ghost"
              onClick={() => letterScrollRef.current?.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' })}
            >
              回到开头
            </button>
          </div>
        </footer>
      </div>
    </Modal>
  );

  return (
    <main
      className={`screen final-screen final-stage-${stage} ${giftOpening ? 'is-gift-opening' : ''} ${
        envelopeOpening ? 'is-envelope-opening' : ''
      }`}
    >
      <div className="final-backdrop" aria-hidden="true">
        <div
          className="final-bg-town"
          style={{ backgroundImage: `url("${ASSETS.backgrounds.town}")` }}
        />
      </div>
      <div className="final-glow" aria-hidden="true" />
      <div
        className="final-art"
        aria-hidden="true"
        style={{ backgroundImage: `url("${ASSETS.backgrounds.splash}")` }}
      />
      <div className="final-dusk" aria-hidden="true" />
      <Snowfall count={22} speed={1.35} seed={2525} className="final-snow" />

      <header className="final-topbar">
        <button
          type="button"
          className="back-btn final-back"
          onClick={onBack}
          aria-label="回到圣诞小镇"
          data-testid="final-back"
        >
          <span aria-hidden="true">←</span> TOWN
        </button>
        <div className="final-topbar__tools">
          <MusicToggle compact />
          <CollectionPill onClick={onOpenCollection} />
        </div>
      </header>

      <section className="final-content" aria-label="最后一份礼物">
        <header className="final-heading">
          <p className="pixel-kicker">THE LAST GIFT · FOR TWO LITTLE BEARS</p>
          <h1>
            <span>THE LAST</span>
            <span>GIFT</span>
          </h1>
          <p className="final-heading__cn">最后一份礼物</p>
          <p className="final-heading__date">
            <span>{FINAL_DATES.start}</span>
            <i aria-hidden="true">✦</i>
            <span>{FINAL_DATES.end}</span>
          </p>
        </header>

        <div className="final-stage-area">
          {stage === 'gift' && (
            <div className="final-gift-wrap">
              <span className="final-gift-tag final-gift-tag--left" aria-hidden="true">
                TO 熊
              </span>
              <span className="final-gift-tag final-gift-tag--right" aria-hidden="true">
                FROM 人
              </span>
              <button
                type="button"
                className="final-gift"
                onClick={openGift}
                disabled={busy}
                aria-label="点击打开双人礼物盒"
                data-testid="final-gift"
              >
                <span className="final-gift__body" aria-hidden="true" />
                <span className="final-gift__lid" aria-hidden="true" />
                <span className="final-gift__ribbon-v" aria-hidden="true" />
                <span className="final-gift__ribbon-h" aria-hidden="true" />
                <span className="final-gift__bow" aria-hidden="true">
                  <i />
                  <i />
                </span>
                <span className="final-gift__sparkles" aria-hidden="true">
                  <i>✦</i>
                  <i>✦</i>
                  <i>✦</i>
                </span>
              </button>
              <p className="final-hint" aria-live="polite">
                {giftOpening
                  ? '礼物盒正在打开……'
                  : finalLetterOpened
                    ? '这封信你已经拆开过一次了。每一次，都算数。'
                    : '轻点礼物盒，打开它'}
              </p>
            </div>
          )}

          {stage === 'envelope' && (
            <div className="final-envelope-wrap">
              <button
                type="button"
                className="final-envelope"
                onClick={openEnvelope}
                disabled={busy}
                aria-label="点击信封，展开给好朋熊的信"
                data-testid="final-envelope"
              >
                <span className="final-envelope__shadow" aria-hidden="true" />
                <span className="final-envelope__front" aria-hidden="true" />
                <span className="final-envelope__flap" aria-hidden="true" />
                <span className="final-envelope__letter" aria-hidden="true" />
                <span className="final-envelope__stamp" aria-hidden="true">
                  <b>DEC</b>
                  <i>25</i>
                </span>
                <span className="final-envelope__to">TO · 好朋熊</span>
                <span className="final-envelope__from">FROM · 人</span>
                <span className="final-envelope__avatars" aria-hidden="true">
                  <img src={ASSETS.characters.avatarLeft} alt="" />
                  <img src={ASSETS.characters.avatarRight} alt="" />
                </span>
              </button>
              <p className="final-hint" aria-live="polite">
                {envelopeOpening ? '信封正在展开……' : '轻点信封，展开信纸'}
              </p>
            </div>
          )}

          {stage === 'letter' && (
            <p className="final-hint final-hint--behind" aria-hidden="true">
              信纸正在展开……
            </p>
          )}
        </div>
      </section>

      <p className="final-corner-mark" aria-hidden="true">
        {collectedCount} / 13 · MERRY CHRISTMAS
      </p>

      {letterModal}
    </main>
  );
}

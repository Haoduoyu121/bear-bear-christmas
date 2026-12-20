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
  const segment = (text: string) => {
    const tokens = tokenizeForTypewriter(text);
    const startToken = cursor;
    cursor += tokens.length;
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
    totalTokens: cursor,
  };
}

const LETTER_TYPE_TIMELINE = buildLetterTypeTimeline();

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
  const [typedTokens, setTypedTokens] = useState(0);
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

  // 打字机：每 16ms 多显出一个字块。先等信纸展开一小会儿，再开始打字。
  useEffect(() => {
    if (stage !== 'letter' || revealLetter) return;

    let intervalId: number | undefined;
    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setTypedTokens((current) => Math.min(current + 1, LETTER_TYPE_TIMELINE.totalTokens));
      }, TYPE_STEP_MS);
    }, TYPE_BASE_DELAY_MS);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [stage, revealLetter]);

  // 全部字块都打完之后，自动收掉“显示全文”按钮并定格全文。
  useEffect(() => {
    if (stage === 'letter' && typedTokens >= LETTER_TYPE_TIMELINE.totalTokens) {
      setRevealLetter(true);
    }
  }, [stage, typedTokens]);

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
        setTypedTokens(0);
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
    setTypedTokens(LETTER_TYPE_TIMELINE.totalTokens);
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
                />
              </p>
              <p className="letter-hello">
                <TypedText
                  tokens={LETTER_TYPE_TIMELINE.hello.tokens}
                  startToken={LETTER_TYPE_TIMELINE.hello.startToken}
                  visibleTokens={typedTokens}
                />
              </p>

              {LETTER.paragraphs.map((_, index) => (
                <p key={index} className="letter-paragraph">
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.paragraphs[index].tokens}
                    startToken={LETTER_TYPE_TIMELINE.paragraphs[index].startToken}
                    visibleTokens={typedTokens}
                  />
                </p>
              ))}

              <div className="letter-closing">
                <p>
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.wish.tokens}
                    startToken={LETTER_TYPE_TIMELINE.wish.startToken}
                    visibleTokens={typedTokens}
                  />
                </p>
                <p>
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.anniversary.tokens}
                    startToken={LETTER_TYPE_TIMELINE.anniversary.startToken}
                    visibleTokens={typedTokens}
                  />
                </p>
                <p className="letter-signature">
                  <TypedText
                    tokens={LETTER_TYPE_TIMELINE.signature.tokens}
                    startToken={LETTER_TYPE_TIMELINE.signature.startToken}
                    visibleTokens={typedTokens}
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
                          />
                        </time>
                      )}
                      <span>
                        <TypedText
                          tokens={typedLine.text.tokens}
                          startToken={typedLine.text.startToken}
                          visibleTokens={typedTokens}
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

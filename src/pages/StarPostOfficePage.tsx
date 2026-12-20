import { useEffect, useRef, useState } from 'react';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { BUILDING_MAP } from '../data/buildings';
import { useGame } from '../game/GameContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { CollectibleId } from '../types';

type PostLetterId = 'letter-2024' | 'letter-2025' | 'letter-2026';

interface PostLetter {
  id: PostLetterId;
  year: string;
  date: string;
  title: string;
  stampText: string;
  stampSub: string;
  reward: CollectibleId;
  body: string[];
  sign: string;
  note: string;
}

const POST_LETTERS: PostLetter[] = [
  {
    id: 'letter-2024',
    year: '2024',
    date: '2024.12.25',
    title: '初识',
    stampText: 'DEC 25',
    stampSub: 'FIRST HELLO',
    reward: 'stamp-dec25',
    body: ['2024年的圣诞节在一个关于自嘲熊的评论区相遇，开启了我们的故事。'],
    sign: '—— 写在故事开始的地方',
    note: '那年的圣诞夜，一只熊在评论区遇见了另一只熊。',
  },
  {
    id: 'letter-2025',
    year: '2025',
    date: '2025.12.25',
    title: '一周年',
    stampText: '1 YEAR',
    stampSub: 'BEAR MAIL',
    reward: 'stamp-year1',
    body: ['一周年快乐。', '人是熊的礼物。', '人爱人。'],
    sign: '—— 初识贴子 · 00:01',
    note: '凌晨 00:01，两只熊同时说了「一周年快乐」。',
  },
  {
    id: 'letter-2026',
    year: '2026',
    date: '2026.12.25',
    title: '两周年',
    stampText: '2 YEARS',
    stampSub: 'STAR POST',
    reward: 'stamp-year2',
    body: [
      '两只熊的故事还在继续。',
      '最后一封信，用一把星星钥匙封着。',
      '走遍六间小屋，收好八枚纪念，它就会打开。',
    ],
    sign: '—— 星星邮局',
    note: '这不是结尾。真正的那封信，在最后一份礼物里等着被拆开。',
  },
];

const STAMP_ORDER: Array<{ reward: CollectibleId; text: string; caption: string }> = [
  { reward: 'stamp-dec25', text: 'DEC 25', caption: '2024 · 初识' },
  { reward: 'stamp-year1', text: '1 YEAR', caption: '2025 · 一周年' },
  { reward: 'stamp-year2', text: '2 YEARS', caption: '2026 · 两周年' },
];

export function StarPostOfficePage({
  onBack,
  onOpenCollection,
  onOpenFinal,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
  onOpenFinal: () => void;
}) {
  const { collect, collected, visitedCount, preFinalCount, canOpenFinal, missingVisited, missingCollected } =
    useGame();
  const reducedMotion = useReducedMotion();
  const building = BUILDING_MAP['star-post-office'];
  const [activeId, setActiveId] = useState<PostLetterId | null>(null);
  const [clueNote, setClueNote] = useState('');
  const letterRef = useRef<HTMLDivElement>(null);
  const clueTimerRef = useRef<number | null>(null);
  const activeLetter = POST_LETTERS.find((letter) => letter.id === activeId) ?? null;

  useEffect(
    () => () => {
      if (clueTimerRef.current) window.clearTimeout(clueTimerRef.current);
    },
    [],
  );

  // 选好信之后，如果信纸在屏幕外，把它轻轻滚进来
  useEffect(() => {
    if (!activeId) return;
    const timer = window.setTimeout(() => {
      letterRef.current?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [activeId, reducedMotion]);

  const openLetter = (letter: PostLetter) => {
    setActiveId(letter.id);
    collect(letter.reward);
  };

  const handleFinalClick = () => {
    if (canOpenFinal) {
      onOpenFinal();
      return;
    }
    const reasons: string[] = [];
    if (missingVisited > 0) reasons.push(`还差 ${missingVisited} 间小屋`);
    if (missingCollected > 0) reasons.push(`还差 ${missingCollected} 枚纪念`);
    setClueNote(`线索还没集齐：${reasons.join('，')}。`);
    if (clueTimerRef.current) window.clearTimeout(clueTimerRef.current);
    clueTimerRef.current = window.setTimeout(() => setClueNote(''), 4200);
  };

  return (
    <SubpageLayout theme="post" onBack={onBack} onOpenCollection={onOpenCollection} seed={505}>
      <div className="subpage__column">
        <PageHero
          number={building.number}
          kicker="STAR POST OFFICE"
          title={building.name}
          tagline={building.pageIntro}
          art={building.image}
        />

        <section className="paper-panel post-desk" aria-label="星星邮局的信与邮戳">
          <div className="post-timeline">
            <span className="post-timeline__date">2024.12.25</span>
            <span className="post-timeline__line" aria-hidden="true">
              <i className={collected.includes('stamp-dec25') ? 'is-done' : ''} />
              <i className={collected.includes('stamp-year1') ? 'is-done' : ''} />
              <i className={collected.includes('stamp-year2') ? 'is-done' : ''} />
            </span>
            <span className="post-timeline__date">2026.12.25</span>
          </div>

          <div className="post-desk__head">
            <div>
              <p className="pixel-kicker">THREE LETTERS, TWO YEARS</p>
              <h2>三封没有寄出的信</h2>
            </div>
            <p>选一封信，轻轻拆开。每拆一封，就会得到一枚星形邮戳。</p>
          </div>

          <div className="post-letters" role="group" aria-label="选择要拆开的信">
            {POST_LETTERS.map((letter) => {
              const unlocked = collected.includes(letter.reward);
              const active = activeId === letter.id;
              return (
                <button
                  key={letter.id}
                  type="button"
                  className={`post-envelope ${unlocked ? 'is-unlocked' : ''} ${active ? 'is-active' : ''}`}
                  onClick={() => openLetter(letter)}
                  aria-pressed={active}
                  aria-label={`拆开 ${letter.date} 的信：${letter.title}${unlocked ? '，邮戳已收集' : ''}`}
                  data-testid={`post-letter-${letter.year}`}
                >
                  <span className="post-envelope__flap" aria-hidden="true" />
                  <span className="post-envelope__year">{letter.year}</span>
                  <span className="post-envelope__title">{letter.title}</span>
                  <span className="post-envelope__date">{letter.date}</span>
                  {unlocked && (
                    <span className="post-envelope__stamp" aria-hidden="true">
                      {letter.stampText}
                    </span>
                  )}
                  <span className="post-envelope__open" aria-hidden="true">
                    {active ? '已拆开' : '拆开'} <i>▸</i>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="post-letter-slot" ref={letterRef} aria-live="polite">
            {activeLetter ? (
              <article className="post-letter" key={activeLetter.id} data-testid="post-letter-sheet">
                <div className="post-letter__stamp" aria-hidden="true">
                  <span>{activeLetter.stampText}</span>
                  <small>{activeLetter.stampSub}</small>
                  <i>★</i>
                </div>
                <p className="post-letter__date">{activeLetter.date}</p>
                <h3>{activeLetter.title}</h3>
                <div className="post-letter__body">
                  {activeLetter.body.map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>
                <p className="post-letter__sign">{activeLetter.sign}</p>
                <p className="post-letter__note">{activeLetter.note}</p>
                <div className="post-letter__foot">
                  <span className="post-letter__collected">
                    <span aria-hidden="true">✦</span> 星形邮戳「{activeLetter.stampText}」已盖下
                  </span>
                  <button
                    type="button"
                    className="post-letter__close"
                    onClick={() => setActiveId(null)}
                  >
                    收起信纸
                  </button>
                </div>
              </article>
            ) : (
              <div className="post-letter-empty">
                <span aria-hidden="true">✉</span>
                <p>这里还空着一张信纸。</p>
                <small>拆开上面任意一封信，它就会被写上。</small>
              </div>
            )}
          </div>
        </section>

        <section className="paper-panel post-stamp-sheet" aria-labelledby="stamp-sheet-title">
          <div className="post-desk__head">
            <div>
              <p className="pixel-kicker">STAMP SHEET</p>
              <h2 id="stamp-sheet-title">邮票收集册</h2>
            </div>
            <p>三枚邮戳，对应三个日期。集齐后，最后一封信的线索就完整了。</p>
          </div>
          <div className="post-stamps">
            {STAMP_ORDER.map((stamp) => {
              const unlocked = collected.includes(stamp.reward);
              return (
                <div
                  key={stamp.reward}
                  className={`post-stamp ${unlocked ? 'is-unlocked' : 'is-locked'}`}
                  data-testid={`post-stamp-${stamp.reward}`}
                >
                  <div className="post-stamp__paper" aria-hidden="true">
                    <span>{unlocked ? stamp.text : '?'}</span>
                    <small>{stamp.caption}</small>
                    <i>★</i>
                  </div>
                  <p>{unlocked ? stamp.caption : '还没有盖下'}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className={`post-clue paper-panel ${canOpenFinal ? 'is-ready' : ''}`} aria-labelledby="clue-title">
          <p className="pixel-kicker">THE LAST CLUE</p>
          <h2 id="clue-title">最后一封信的线索</h2>
          <p className="post-clue__text">
            去走遍六间小屋，把至少八枚纪念收进纪念册。带上星形邮戳回到小镇，
            最后一份礼物就会为你亮起来——那里面，才是真正要拆开的那封信。
          </p>
          <div className="post-clue__checks">
            <span className={missingVisited === 0 ? 'is-done' : ''}>
              <b aria-hidden="true">{missingVisited === 0 ? '✓' : '○'}</b> 到访 {visitedCount}/6 间小屋
            </span>
            <span className={missingCollected === 0 ? 'is-done' : ''}>
              <b aria-hidden="true">{missingCollected === 0 ? '✓' : '○'}</b> 收集 {preFinalCount}/8 枚纪念
            </span>
          </div>
          <div className="post-clue__actions">
            <button
              type="button"
              className={`px-btn ${canOpenFinal ? 'px-btn--gold' : 'px-btn--locked'}`}
              onClick={handleFinalClick}
              aria-disabled={!canOpenFinal}
              data-testid="post-open-final"
            >
              {canOpenFinal ? '去打开最后一份礼物' : '线索尚未集齐'}
              <span aria-hidden="true">{canOpenFinal ? '✦' : '…'}</span>
            </button>
            <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
              回小镇
            </button>
          </div>
          <p className="post-clue__note" role="status" aria-live="polite">
            {clueNote ||
              (canOpenFinal
                ? '星星钥匙已经在你手里了。'
                : '把还缺的纪念补齐，最后一份礼物就会出现。')}
          </p>
        </section>
      </div>
    </SubpageLayout>
  );
}

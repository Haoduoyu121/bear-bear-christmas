import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { BUILDING_MAP } from '../data/buildings';
import { useGame } from '../game/GameContext';

type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

type PropKind = 'chicken' | 'gingerbread' | 'wreath' | 'bells' | 'hat' | 'bear';

interface ForestProp {
  kind: PropKind;
  image: string;
  alt: string;
  isChicken: boolean;
}

const DECOYS: Omit<ForestProp, 'isChicken'>[] = [
  { kind: 'gingerbread', image: ASSETS.decorations.gingerbread, alt: '姜饼人' },
  { kind: 'wreath', image: ASSETS.decorations.wreath, alt: '圣诞花环' },
  { kind: 'bells', image: ASSETS.decorations.bells, alt: '圣诞铃' },
  { kind: 'hat', image: ASSETS.decorations.santaHat, alt: '圣诞帽' },
  { kind: 'bear', image: ASSETS.decorations.whiteBearSanta, alt: '圣诞小白熊' },
];

const CHICKEN: ForestProp = {
  kind: 'chicken',
  image: ASSETS.decorations.chickenSanta,
  alt: '圣诞鼻孔鸡',
  isChicken: true,
};

const GAME_SECONDS = 20;
const PENALTY_SECONDS = 2;

/** 六个可能藏着东西的位置（3 列 × 2 行，稍微错开，避免像六宫格）。 */
const SPOTS = [
  { left: 5, top: 7, rotate: -4, scale: 0.94 },
  { left: 35, top: 5, rotate: 3, scale: 1.0 },
  { left: 65, top: 8, rotate: 5, scale: 0.9 },
  { left: 9, top: 47, rotate: 4, scale: 0.96 },
  { left: 39, top: 45, rotate: -3, scale: 0.88 },
  { left: 66, top: 48, rotate: 2, scale: 1.0 },
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function buildRound(): ForestProp[] {
  const props = shuffle(DECOYS).map((item) => ({ ...item, isChicken: false }));
  const target = Math.floor(Math.random() * (props.length + 1));
  props.splice(target, 0, CHICKEN);
  return props;
}

export function ChickenForestPage({
  onBack,
  onOpenCollection,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
}) {
  const { collect } = useGame();
  const building = BUILDING_MAP['chicken-forest'];
  const [status, setStatus] = useState<GameStatus>('ready');
  const [round, setRound] = useState(0);
  const [items, setItems] = useState<ForestProp[]>(() => buildRound());
  const [remaining, setRemaining] = useState(GAME_SECONDS);
  const [wrongSpot, setWrongSpot] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const wrongTimerRef = useRef<number | null>(null);
  const messageTimerRef = useRef<number | null>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);

  const clearAuxTimers = useCallback(() => {
    if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
  }, []);

  useEffect(() => clearAuxTimers, [clearAuxTimers]);

  // 计时器：每 100ms 减少一点，让圆环 / 进度条更顺滑
  useEffect(() => {
    if (status !== 'playing') return;
    const timer = window.setInterval(() => {
      setRemaining((current) => Math.max(0, Number((current - 0.1).toFixed(1))));
    }, 100);
    return () => window.clearInterval(timer);
  }, [status]);

  // 时间到 = 失败
  useEffect(() => {
    if (status === 'playing' && remaining <= 0) {
      setStatus('lost');
      setMessage('');
    }
  }, [remaining, status]);

  // 结果出现后，把焦点移到结果标题上，方便键盘 / 读屏用户
  useEffect(() => {
    if (status !== 'won' && status !== 'lost') return;
    const timer = window.setTimeout(() => resultTitleRef.current?.focus({ preventScroll: true }), 160);
    return () => window.clearTimeout(timer);
  }, [status]);

  const startGame = () => {
    clearAuxTimers();
    setItems(buildRound());
    setRemaining(GAME_SECONDS);
    setWrongSpot(null);
    setMessage('');
    setRound((current) => current + 1);
    setStatus('playing');
  };

  const handleSpotClick = (index: number) => {
    if (status !== 'playing') return;
    if (items[index]?.isChicken) {
      setStatus('won');
      setMessage('');
      collect('chicken');
      return;
    }

    setWrongSpot(index);
    setRemaining((current) => Math.max(0, Number((current - PENALTY_SECONDS).toFixed(1))));
    setMessage(`不是这只。再找找看——时间少了 ${PENALTY_SECONDS} 秒。`);
    if (wrongTimerRef.current) window.clearTimeout(wrongTimerRef.current);
    if (messageTimerRef.current) window.clearTimeout(messageTimerRef.current);
    wrongTimerRef.current = window.setTimeout(() => setWrongSpot(null), 460);
    messageTimerRef.current = window.setTimeout(() => setMessage(''), 1700);
  };

  const progress = Math.max(0, Math.min(100, (remaining / GAME_SECONDS) * 100));
  const timeIsShort = status === 'playing' && remaining <= 6;
  const overlayVisible = status !== 'playing';

  return (
    <SubpageLayout theme="forest" onBack={onBack} onOpenCollection={onOpenCollection} seed={303}>
      <div className="subpage__column">
        <PageHero
          number={building.number}
          kicker="CHICKEN FOREST"
          title={building.name}
          tagline={building.pageIntro}
          art={building.image}
        />

        <section className="forest-game paper-panel" aria-label="寻找鼻孔鸡小游戏">
          <div className="forest-hud">
            <div className={`forest-timer ${timeIsShort ? 'is-short' : ''}`} aria-live="off">
              <span className="pixel-kicker">TIME LEFT</span>
              <strong data-testid="forest-timer">{Math.ceil(remaining)}</strong>
              <small>秒</small>
            </div>
            <div className="forest-hud__center">
              <div className="forest-progress" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
              <p className="forest-message" role="status" aria-live="polite">
                {message ||
                  (status === 'playing'
                    ? '在雪堆和树丛之间找一找。'
                    : '六样东西藏在森林里，其中只有一只是鼻孔鸡。')}
              </p>
            </div>
            <div className="forest-round">
              <span className="pixel-kicker">ROUND</span>
              <strong>{String(Math.max(round, 1)).padStart(2, '0')}</strong>
            </div>
          </div>

          <div className={`forest-scene forest-scene--${status}`}>
            <div className="forest-scene__sky" aria-hidden="true" />
            <div className="forest-scene__trees" aria-hidden="true">
              <img src={ASSETS.decorations.miniTree} alt="" />
              <img src={ASSETS.decorations.miniTree} alt="" />
              <img src={ASSETS.decorations.miniTree} alt="" />
              <img src={ASSETS.decorations.miniTree} alt="" />
            </div>

            <div className="forest-props">
              {items.map((item, index) => {
                const spot = SPOTS[index];
                const isWrong = wrongSpot === index;
                const isRevealedChicken =
                  (status === 'won' || status === 'lost') && item.isChicken;
                return (
                  <button
                    key={`${round}-${index}`}
                    type="button"
                    className={`forest-spot ${isWrong ? 'is-wrong' : ''} ${
                      isRevealedChicken ? 'is-target' : ''
                    }`}
                    style={{
                      left: `${spot.left}%`,
                      top: `${spot.top}%`,
                      ['--spot-rotate' as string]: `${spot.rotate}deg`,
                      ['--spot-scale' as string]: spot.scale,
                    }}
                    onClick={() => handleSpotClick(index)}
                    disabled={status !== 'playing'}
                    aria-label={`检查第 ${index + 1} 个雪堆`}
                    data-testid={`forest-spot-${index}`}
                    data-prop={item.kind}
                  >
                    <span className="forest-spot__snow" aria-hidden="true" />
                    <img
                      className="forest-spot__prop"
                      src={item.image}
                      alt=""
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                    />
                    {status !== 'playing' && item.isChicken && (
                      <span className="forest-spot__ring" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {overlayVisible && (
              <div className="forest-overlay">
                {status === 'ready' && (
                  <div className="forest-overlay__card">
                    <p className="pixel-kicker">FIND THE CHICKEN</p>
                    <h2>森林里藏着谁？</h2>
                    <p>
                      六样东西躲在雪堆和树丛之间，其中只有一只是鼻孔鸡。
                      <br />
                      {GAME_SECONDS} 秒内找到它，点错会少 {PENALTY_SECONDS} 秒。
                    </p>
                    <button
                      type="button"
                      className="px-btn px-btn--primary"
                      onClick={startGame}
                      data-testid="forest-start"
                    >
                      开始寻找 <span aria-hidden="true">▸</span>
                    </button>
                  </div>
                )}

                {status === 'won' && (
                  <div className="forest-overlay__card forest-overlay__card--won">
                    <img
                      className="forest-result-chicken"
                      src={ASSETS.decorations.chickenSanta}
                      alt="被找到的圣诞鼻孔鸡"
                    />
                    <p className="pixel-kicker">FOUND YOU</p>
                    <h2 tabIndex={-1} ref={resultTitleRef}>
                      找到你了，鼻孔鸡。
                    </h2>
                    <p>它从雪堆后面探出头，像在说：被你发现了。</p>
                    <p className="forest-result__reward">
                      <span aria-hidden="true">✦</span> 小游戏奖励「捉到鼻孔鸡」已收进纪念册
                    </p>
                    <div className="forest-overlay__actions">
                      <button
                        type="button"
                        className="px-btn px-btn--primary"
                        onClick={startGame}
                        data-testid="forest-retry"
                      >
                        再找一次
                      </button>
                      <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
                        回小镇
                      </button>
                    </div>
                  </div>
                )}

                {status === 'lost' && (
                  <div className="forest-overlay__card forest-overlay__card--lost">
                    <img
                      className="forest-result-bear"
                      src={ASSETS.characters.jokeCry}
                      alt="没追到鼻孔鸡、眼泪汪汪的小熊"
                    />
                    <p className="pixel-kicker">TIME IS UP</p>
                    <h2 tabIndex={-1} ref={resultTitleRef} data-testid="forest-fail-text">
                      你甚至追不上鸡。
                    </h2>
                    <p>鼻孔鸡已经躲进更深的树丛里了。要不要再追一次？</p>
                    <div className="forest-overlay__actions">
                      <button
                        type="button"
                        className="px-btn px-btn--primary"
                        onClick={startGame}
                        data-testid="forest-retry"
                      >
                        再追一次
                      </button>
                      <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
                        回小镇
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="forest-footnote">
            小提示：鼻孔鸡不会跑，它只是藏得很好。点错雪堆会晃动，并扣掉 {PENALTY_SECONDS} 秒。
          </p>
        </section>
      </div>
    </SubpageLayout>
  );
}

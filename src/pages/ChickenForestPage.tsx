import { useEffect, useReducer, useRef, useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { BUILDING_MAP } from '../data/buildings';
import { useGame } from '../game/GameContext';
import {
  MEMORY_PAIR_COUNT,
  chooseChickenIndex,
  createInitialMemoryState,
  getMemoryMessage,
  memoryReducer,
} from '../game/memoryGame';

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

const PLAYER_REVEAL_DELAY = 850;
const CHICKEN_THINK_DELAY = 780;
const CARD_REVEAL_DELAY = 640;
const PAIR_CHECK_DELAY = 820;

/**
 * 鼻孔鸡森林入口 · 和鼻孔鸡玩记忆翻牌。
 *
 * 规则：16 张牌、8 对图案。玩家先翻两张；
 * 翻对了可以继续翻，翻错了才轮到鼻孔鸡；鼻孔鸡翻对了也会继续。
 * 鼻孔鸡会记住它见过的牌，但“鸡脑”偶尔会忘，所以玩家有反超的机会。
 */
export function ChickenForestPage({
  onBack,
  onOpenCollection,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
}) {
  const { collect } = useGame();
  const building = BUILDING_MAP['chicken-forest'];
  const [state, dispatch] = useReducer(memoryReducer, undefined, () => createInitialMemoryState());
  const [busy, setBusy] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const playerTimerRef = useRef<number | null>(null);
  const resultTitleRef = useRef<HTMLHeadingElement>(null);

  const isPlaying = state.status === 'playing';
  const isFinished = state.status === 'finished';
  const playerTurn = isPlaying && state.turn === 'player';
  const matchedPairs = state.scores.player + state.scores.chicken;
  const message = getMemoryMessage(state, busy);

  // 离开页面时清掉玩家这一回合的结算计时器
  useEffect(
    () => () => {
      if (playerTimerRef.current) window.clearTimeout(playerTimerRef.current);
    },
    [],
  );

  // 无论输赢，只要完整玩完一局，就收下这枚纪念
  useEffect(() => {
    if (state.status === 'finished') collect('chicken');
  }, [state.status, collect]);

  // 结果出现后，把焦点移到结果标题上，方便键盘 / 读屏用户
  useEffect(() => {
    if (!isFinished) return;
    const timer = window.setTimeout(() => {
      resultTitleRef.current?.focus({ preventScroll: true });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [isFinished]);

  // 鼻孔鸡的回合：想一会儿 → 翻第一张 → 翻第二张 → 结算。
  // 它翻对时状态里的 turn 仍然是 chicken，turnNonce 会增加，于是这里自动再走一轮。
  useEffect(() => {
    if (state.status !== 'playing' || state.turn !== 'chicken') return;

    let cancelled = false;
    setBusy(true);

    const run = async () => {
      await sleep(CHICKEN_THINK_DELAY);
      if (cancelled) return;

      const first = chooseChickenIndex(stateRef.current, null);
      if (first < 0) {
        setBusy(false);
        return;
      }
      dispatch({ type: 'REVEAL', index: first });

      await sleep(CARD_REVEAL_DELAY);
      if (cancelled) return;

      const second = chooseChickenIndex(stateRef.current, first);
      if (second < 0) {
        setBusy(false);
        return;
      }
      dispatch({ type: 'REVEAL', index: second });

      await sleep(PAIR_CHECK_DELAY);
      if (cancelled) return;

      dispatch({ type: 'RESOLVE' });
      setBusy(false);
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [state.status, state.turn, state.turnNonce]);

  const startGame = () => {
    if (playerTimerRef.current) {
      window.clearTimeout(playerTimerRef.current);
      playerTimerRef.current = null;
    }
    setBusy(false);
    dispatch({ type: 'START' });
  };

  const handleCardClick = (index: number) => {
    if (!playerTurn || busy) return;
    if (state.matchedBy[index] !== null || state.flipped.includes(index)) return;

    if (state.flipped.length === 0) {
      dispatch({ type: 'REVEAL', index });
      return;
    }

    if (state.flipped.length === 1) {
      dispatch({ type: 'REVEAL', index });
      setBusy(true);
      if (playerTimerRef.current) window.clearTimeout(playerTimerRef.current);
      playerTimerRef.current = window.setTimeout(() => {
        playerTimerRef.current = null;
        dispatch({ type: 'RESOLVE' });
        setBusy(false);
      }, PLAYER_REVEAL_DELAY);
    }
  };

  const playerScoreLabel =
    state.status === 'ready'
      ? '准备好了吗'
      : isFinished
        ? state.result === 'player'
          ? '本局赢家'
          : state.result === 'draw'
            ? '平局'
            : '下次再来'
        : playerTurn
          ? '你的回合'
          : '等待中';

  const chickenScoreLabel =
    state.status === 'ready'
      ? '牌已经洗好'
      : isFinished
        ? state.result === 'chicken'
          ? '本局赢家'
          : state.result === 'draw'
            ? '平局'
            : '下次再来'
        : state.turn === 'chicken'
          ? '正在想…'
          : '等待中';

  const resultTitle =
    state.result === 'player'
      ? '你赢啦！'
      : state.result === 'draw'
        ? '打成平手！'
        : '鼻孔鸡赢了这一局！';

  const resultKicker =
    state.result === 'player' ? 'YOU WIN' : state.result === 'draw' ? 'IT’S A DRAW' : 'CHICKEN WINS';

  const resultText =
    state.result === 'player'
      ? '鼻孔鸡把牌翻得啪啪响，最后还是你记得更牢。'
      : state.result === 'draw'
        ? '你和鼻孔鸡一样会记牌，连分数都一模一样。'
        : '它的记性今天格外好。要不要再来一局，把场子找回来？';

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

        <section
          className="memory-game paper-panel"
          aria-label="和鼻孔鸡玩记忆翻牌"
          data-testid="memory-game"
          data-status={state.status}
          data-turn={state.turn}
          data-busy={busy ? 'true' : 'false'}
          aria-busy={busy}
        >
          <div className="memory-game__inner">
            <div className="memory-game__head">
              <div>
                <p className="pixel-kicker">MEMORY MATCH</p>
                <h2>和鼻孔鸡翻牌</h2>
              </div>
              <span className="memory-game__pairs">
                {matchedPairs} / {MEMORY_PAIR_COUNT} 对
              </span>
            </div>

            <div
              className="memory-scoreboard"
              aria-label={`当前比分：你 ${state.scores.player} 比 ${state.scores.chicken} 鼻孔鸡`}
            >
              <div
                className={`memory-scorecard memory-scorecard--player ${
                  playerTurn ? 'is-active' : ''
                }`}
                data-testid="memory-player-card"
              >
                <img src={ASSETS.characters.jokeIdle} alt="" aria-hidden="true" />
                <span className="memory-scorecard__name">你</span>
                <strong data-testid="memory-score-player">{state.scores.player}</strong>
                <small>{playerScoreLabel}</small>
              </div>

              <span className="memory-vs" aria-hidden="true">
                VS
              </span>

              <div
                className={`memory-scorecard memory-scorecard--chicken ${
                  isPlaying && state.turn === 'chicken' ? 'is-active' : ''
                }`}
                data-testid="memory-chicken-card"
              >
                <img src={ASSETS.decorations.chickenSanta} alt="" aria-hidden="true" />
                <span className="memory-scorecard__name">鼻孔鸡</span>
                <strong data-testid="memory-score-chicken">{state.scores.chicken}</strong>
                <small>{chickenScoreLabel}</small>
              </div>
            </div>

            <div className="memory-talk" aria-live="polite">
              <img
                className="memory-talk__avatar"
                src={ASSETS.decorations.chickenSanta}
                alt=""
                aria-hidden="true"
              />
              <p className="memory-talk__bubble" data-testid="memory-message">
                {message}
              </p>
            </div>

            <div className="memory-stage">
              <div className="memory-board" role="group" aria-label="16 张记忆翻牌">
                {state.deck.map((card, index) => {
                  const owner = state.matchedBy[index];
                  const faceUp = state.flipped.includes(index) || owner !== null;
                  const disabled = !playerTurn || busy || faceUp;
                  return (
                    <button
                      key={index}
                      type="button"
                      className={`memory-card ${faceUp ? 'is-flipped' : ''} ${
                        owner ? `is-matched is-${owner}` : ''
                      }`}
                      onClick={() => handleCardClick(index)}
                      disabled={disabled}
                      aria-label={
                        owner
                          ? `已配对：${card.label}`
                          : faceUp
                            ? `已翻开：${card.label}`
                            : '未翻开的牌'
                      }
                      data-testid={`memory-card-${index}`}
                      data-pair-id={card.pairId}
                      data-owner={owner ?? undefined}
                      data-face-state={owner ? 'matched' : faceUp ? 'up' : 'down'}
                    >
                      <span className="memory-card__inner">
                        <span
                          className="memory-card__face memory-card__face--back"
                          aria-hidden="true"
                        >
                          <span>✦</span>
                        </span>
                        <span
                          className="memory-card__face memory-card__face--front"
                          aria-hidden="true"
                        >
                          <img src={card.image} alt="" draggable={false} />
                          <span className="memory-card__label">{card.label}</span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {state.status === 'ready' && (
                <div className="memory-overlay" data-testid="memory-ready">
                  <div className="memory-overlay__card">
                    <p className="pixel-kicker">FIND THE PAIRS</p>
                    <h2>和鼻孔鸡翻牌</h2>
                    <p>
                      16 张牌，8 对图案。翻开两张一样的牌，就能得 1 分，并且
                      <strong>继续翻</strong>；翻错了才轮到鼻孔鸡。谁最后凑的对多，谁就赢。
                    </p>
                    <button
                      type="button"
                      className="px-btn px-btn--primary"
                      onClick={startGame}
                      data-testid="memory-start"
                    >
                      开始翻牌 <span aria-hidden="true">▸</span>
                    </button>
                  </div>
                </div>
              )}

              {isFinished && (
                <div className="memory-overlay" data-testid="memory-result">
                  <div className="memory-overlay__card memory-result">
                    <div className="memory-result__art" aria-hidden="true">
                      {state.result === 'draw' ? (
                        <>
                          <img src={ASSETS.characters.jokeHappy} alt="" />
                          <img src={ASSETS.decorations.chickenSanta} alt="" />
                        </>
                      ) : (
                        <img
                          src={
                            state.result === 'player'
                              ? ASSETS.characters.jokeHappy
                              : ASSETS.decorations.chickenSanta
                          }
                          alt=""
                        />
                      )}
                    </div>
                    <p className="pixel-kicker">{resultKicker}</p>
                    <h2 ref={resultTitleRef} tabIndex={-1} data-testid="memory-result-title">
                      {resultTitle}
                    </h2>
                    <p className="memory-result__text">{resultText}</p>
                    <p className="memory-result__score" data-testid="memory-result-score">
                      你 <b>{state.scores.player}</b> : <b>{state.scores.chicken}</b> 鼻孔鸡
                    </p>
                    <div className="gift-result__reward">
                      <span aria-hidden="true">✦</span> 小游戏奖励「和鼻孔鸡的牌局」已收进纪念册
                    </div>
                    <div className="memory-result__actions">
                      <button
                        type="button"
                        className="px-btn px-btn--primary"
                        onClick={startGame}
                        data-testid="memory-retry"
                      >
                        再玩一局
                      </button>
                      <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
                        回小镇
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="memory-footnote">
              翻对继续、翻错换人。鼻孔鸡会记住看过的牌，但它的鸡脑偶尔也会忘——这就是你反超的机会。
            </p>
          </div>
        </section>
      </div>
    </SubpageLayout>
  );
}

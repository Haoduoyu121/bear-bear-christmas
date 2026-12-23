import { ASSETS } from '../assets/assetConfig';

export type MemoryPlayer = 'player' | 'chicken';
export type MemoryStatus = 'ready' | 'playing' | 'finished';
export type MemoryResult = MemoryPlayer | 'draw' | null;

export interface MemoryCard {
  pairId: string;
  label: string;
  image: string;
}

export interface MemoryState {
  status: MemoryStatus;
  deck: MemoryCard[];
  /** 当前翻开但还没有结算的牌（最多两张） */
  flipped: number[];
  /** 每张牌归谁所有；null = 还没配对 */
  matchedBy: (MemoryPlayer | null)[];
  scores: Record<MemoryPlayer, number>;
  turn: MemoryPlayer;
  /** 两只熊和鼻孔鸡见过的所有牌，用来模拟鼻孔鸡的记忆 */
  history: number[];
  lastMove: { by: MemoryPlayer; matched: boolean } | null;
  result: MemoryResult;
  /** 每次结算 / 开局递增，用来驱动鼻孔鸡的下一回合 */
  turnNonce: number;
}

export type MemoryAction =
  | { type: 'START' }
  | { type: 'REVEAL'; index: number }
  | { type: 'RESOLVE' };

/** 8 对牌面：轻松熊、自嘲熊、鼻孔鸡都是用户提供的原始 IP 素材。 */
export const MEMORY_CARDS: MemoryCard[] = [
  { pairId: 'joke', label: '自嘲熊', image: ASSETS.characters.jokeHappy },
  { pairId: 'rilakkuma', label: '轻松熊', image: ASSETS.decorations.rilakkumaSanta },
  { pairId: 'chicken', label: '鼻孔鸡', image: ASSETS.decorations.chickenSanta },
  { pairId: 'white-bear', label: '小白熊', image: ASSETS.decorations.whiteBearSanta },
  { pairId: 'gingerbread', label: '姜饼人', image: ASSETS.decorations.gingerbread },
  { pairId: 'wreath', label: '花环', image: ASSETS.decorations.wreath },
  { pairId: 'bells', label: '铃铛', image: ASSETS.decorations.bells },
  { pairId: 'tree', label: '小树', image: ASSETS.decorations.miniTree },
];

export const MEMORY_PAIR_COUNT = MEMORY_CARDS.length;

/**
 * 鼻孔鸡的“鸡脑”：
 * - 第一张牌：有一定概率想起之前已经见过的一整对牌；
 * - 第二张牌：有一定概率想起第一张牌的同伴。
 * 不是必记，所以它偶尔会“忘牌”，玩家有反超的机会。
 */
const CHICKEN_RECALL_FIRST = 0.68;
const CHICKEN_RECALL_SECOND = 0.78;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function buildMemoryDeck(): MemoryCard[] {
  return shuffle(
    MEMORY_CARDS.flatMap((card) => [
      { ...card },
      { ...card },
    ]),
  );
}

export function createInitialMemoryState(): MemoryState {
  const deck = buildMemoryDeck();
  return {
    status: 'ready',
    deck,
    flipped: [],
    matchedBy: Array<MemoryPlayer | null>(deck.length).fill(null),
    scores: { player: 0, chicken: 0 },
    turn: 'player',
    history: [],
    lastMove: null,
    result: null,
    turnNonce: 0,
  };
}

export function memoryReducer(state: MemoryState, action: MemoryAction): MemoryState {
  switch (action.type) {
    case 'START': {
      const deck = buildMemoryDeck();
      return {
        status: 'playing',
        deck,
        flipped: [],
        matchedBy: Array<MemoryPlayer | null>(deck.length).fill(null),
        scores: { player: 0, chicken: 0 },
        turn: 'player',
        history: [],
        lastMove: null,
        result: null,
        turnNonce: state.turnNonce + 1,
      };
    }

    case 'REVEAL': {
      const { index } = action;
      if (state.status !== 'playing') return state;
      if (index < 0 || index >= state.deck.length) return state;
      if (state.matchedBy[index] !== null) return state;
      if (state.flipped.includes(index) || state.flipped.length >= 2) return state;
      return {
        ...state,
        flipped: [...state.flipped, index],
        history: state.history.includes(index) ? state.history : [...state.history, index],
      };
    }

    case 'RESOLVE': {
      if (state.status !== 'playing' || state.flipped.length !== 2) return state;

      const [first, second] = state.flipped;
      const who = state.turn;
      const matched = state.deck[first].pairId === state.deck[second].pairId;
      let matchedBy = state.matchedBy;
      let scores = state.scores;

      if (matched) {
        matchedBy = [...state.matchedBy];
        matchedBy[first] = who;
        matchedBy[second] = who;
        scores = { ...state.scores, [who]: state.scores[who] + 1 };
      }

      const remaining = matchedBy.filter((owner) => owner === null).length;
      const lastMove = { by: who, matched };

      if (remaining === 0) {
        const result: MemoryResult =
          scores.player > scores.chicken
            ? 'player'
            : scores.player < scores.chicken
              ? 'chicken'
              : 'draw';
        return {
          ...state,
          flipped: [],
          matchedBy,
          scores,
          lastMove,
          status: 'finished',
          result,
          turnNonce: state.turnNonce + 1,
        };
      }

      // 规则：翻对了继续翻，翻错了才换对方。
      const nextTurn: MemoryPlayer = matched ? who : who === 'player' ? 'chicken' : 'player';
      return {
        ...state,
        flipped: [],
        matchedBy,
        scores,
        lastMove,
        turn: nextTurn,
        turnNonce: state.turnNonce + 1,
      };
    }

    default:
      return state;
  }
}

/** 鼻孔鸡选择下一张要翻的牌。-1 表示已经无牌可选。 */
export function chooseChickenIndex(state: MemoryState, first: number | null): number {
  const available = state.deck
    .map((_, index) => index)
    .filter(
      (index) =>
        state.matchedBy[index] === null &&
        !state.flipped.includes(index) &&
        (first === null || index !== first),
    );

  if (available.length === 0) return -1;
  const pickRandom = <T,>(pool: T[]): T => pool[Math.floor(Math.random() * pool.length)];

  if (first !== null) {
    const mate = available.find(
      (index) =>
        state.deck[index].pairId === state.deck[first].pairId && state.history.includes(index),
    );
    if (mate !== undefined && Math.random() < CHICKEN_RECALL_SECOND) {
      return mate;
    }
    const unseen = available.filter((index) => !state.history.includes(index));
    return pickRandom(unseen.length > 0 ? unseen : available);
  }

  if (Math.random() < CHICKEN_RECALL_FIRST) {
    const byPair = new Map<string, number[]>();
    available.forEach((index) => {
      const pairId = state.deck[index].pairId;
      const current = byPair.get(pairId) ?? [];
      current.push(index);
      byPair.set(pairId, current);
    });
    const knownPairs = Array.from(byPair.values()).filter(
      (indices) => indices.length === 2 && indices.every((index) => state.history.includes(index)),
    );
    if (knownPairs.length > 0) {
      return pickRandom(pickRandom(knownPairs));
    }
  }

  const unseen = available.filter((index) => !state.history.includes(index));
  return pickRandom(unseen.length > 0 ? unseen : available);
}

/** 鼻孔鸡的台词。它既是提示，也是这个游戏的“主持人”。 */
export function getMemoryMessage(state: MemoryState, busy: boolean): string {
  if (state.status === 'ready') return '牌已经洗好啦，准备好了就开局吧。';
  if (state.status === 'finished') {
    if (state.result === 'player') return '你赢啦！鼻孔鸡输得心服口服。';
    if (state.result === 'draw') return '平局！你和鼻孔鸡一样会记牌。';
    return '嘿嘿，这一局鼻孔鸡赢啦。';
  }
  if (state.turn === 'chicken') {
    return busy ? '让我看看这两张是不是一对……' : '轮到鼻孔鸡啦，让我想想……';
  }
  if (busy) return '看看这两张是不是一对……';
  if (state.flipped.length === 1) return '再翻一张吧，鼻孔鸡正在旁边看着呢。';
  if (state.lastMove?.by === 'player' && state.lastMove.matched) {
    return '哇，配对成功！你可以继续翻。';
  }
  if (state.lastMove?.by === 'chicken' && !state.lastMove.matched) {
    return '鼻孔鸡翻错啦，轮到你。';
  }
  return '轮到你啦，翻开两张一样的牌吧。';
}

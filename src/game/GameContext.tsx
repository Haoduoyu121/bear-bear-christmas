import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ASSETS } from '../assets/assetConfig';
import {
  COLLECTIBLE_IDS,
  PRE_FINAL_COLLECTIBLE_IDS,
} from '../data/collectibles';
import { ALL_BUILDING_IDS, FINAL_GATE, SITE } from '../data/site';
import type { BuildingId, CollectibleId } from '../types';

export interface GameState {
  collected: CollectibleId[];
  visited: BuildingId[];
  finalLetterOpened: boolean;
  musicOn: boolean;
}

const DEFAULT_STATE: GameState = {
  collected: [],
  visited: [],
  finalLetterOpened: false,
  musicOn: true,
};

const COLLECTIBLE_SET = new Set<string>(COLLECTIBLE_IDS);
const BUILDING_SET = new Set<string>(ALL_BUILDING_IDS);

function loadState(): GameState {
  try {
    const raw = window.localStorage.getItem(SITE.storageKey);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState> | null;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_STATE;

    const collected = Array.isArray(parsed.collected)
      ? Array.from(new Set(parsed.collected.filter((id): id is CollectibleId => typeof id === 'string' && COLLECTIBLE_SET.has(id))))
      : [];
    const visited = Array.isArray(parsed.visited)
      ? Array.from(new Set(parsed.visited.filter((id): id is BuildingId => typeof id === 'string' && BUILDING_SET.has(id))))
      : [];

    return {
      collected,
      visited,
      finalLetterOpened: parsed.finalLetterOpened === true,
      musicOn: parsed.musicOn !== false,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface GameContextValue {
  state: GameState;
  collected: CollectibleId[];
  visited: BuildingId[];
  musicOn: boolean;
  collectedCount: number;
  preFinalCount: number;
  visitedCount: number;
  canOpenFinal: boolean;
  missingVisited: number;
  missingCollected: number;
  finalLetterOpened: boolean;
  toasts: CollectibleId[];
  collect: (id: CollectibleId) => void;
  visitBuilding: (id: BuildingId) => void;
  markFinalLetterOpened: () => void;
  toggleMusic: () => void;
  dismissToast: (id: CollectibleId) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => loadState());
  const [toasts, setToasts] = useState<CollectibleId[]>([]);

  // 用 ref 记录已有的收藏，避免首次加载时就弹出「新收藏」提示
  const knownCollectedRef = useRef<Set<CollectibleId> | null>(null);
  if (knownCollectedRef.current === null) {
    knownCollectedRef.current = new Set(state.collected);
  }

  // 持久化。LocalStorage 不可用时（无痕模式等）静默降级，不影响网站流程。
  useEffect(() => {
    try {
      window.localStorage.setItem(SITE.storageKey, JSON.stringify(state));
    } catch {
      // ignore quota / privacy mode errors
    }
  }, [state]);

  // 检测新解锁的收藏，推入提示队列
  useEffect(() => {
    const known = knownCollectedRef.current;
    if (!known) return;
    const fresh = state.collected.filter((id) => !known.has(id));
    if (fresh.length === 0) return;
    fresh.forEach((id) => known.add(id));
    // 最终信件由信纸本身呈现，不再弹提示，避免挡住信封上的邮戳和装饰。
    const toastIds = fresh.filter((id) => id !== 'final-letter');
    // 同时解锁多枚时，只保留最新的一枚提示，避免连续弹窗遮挡内容。
    if (toastIds.length > 0) setToasts(toastIds.slice(-1));
  }, [state.collected]);

  // 背景音乐：只使用一个 Audio 实例，循环播放，默认开启。
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const audio = new Audio(ASSETS.audio.musicBox);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.56;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!state.musicOn) {
      audio.pause();
      return;
    }

    // 浏览器会拦截没有用户手势的自动播放。
    // 先尝试一次；如果被拦截，就等第一次 pointerdown / click / keydown 再播放。
    const tryPlay = () => {
      void audio.play().catch(() => undefined);
    };
    tryPlay();

    const cleanupFns: Array<() => void> = [];
    const once = (eventName: keyof WindowEventMap) => {
      const handler = () => {
        tryPlay();
        window.removeEventListener(eventName, handler);
      };
      window.addEventListener(eventName, handler);
      cleanupFns.push(() => window.removeEventListener(eventName, handler));
    };
    once('pointerdown');
    once('click');
    once('keydown');

    return () => cleanupFns.forEach((fn) => fn());
  }, [state.musicOn]);

  const collect = useCallback((id: CollectibleId) => {
    setState((prev) =>
      prev.collected.includes(id) ? prev : { ...prev, collected: [...prev.collected, id] },
    );
  }, []);

  const visitBuilding = useCallback((id: BuildingId) => {
    setState((prev) =>
      prev.visited.includes(id) ? prev : { ...prev, visited: [...prev.visited, id] },
    );
  }, []);

  const markFinalLetterOpened = useCallback(() => {
    setState((prev) => {
      const collected: CollectibleId[] = prev.collected.includes('final-letter')
        ? prev.collected
        : [...prev.collected, 'final-letter' as const];
      return { ...prev, collected, finalLetterOpened: true };
    });
  }, []);

  const toggleMusic = useCallback(() => {
    setState((prev) => ({ ...prev, musicOn: !prev.musicOn }));
  }, []);

  const dismissToast = useCallback((id: CollectibleId) => {
    setToasts((current) => current.filter((toastId) => toastId !== id));
  }, []);

  const value = useMemo<GameContextValue>(() => {
    const preFinalCount = state.collected.filter((id) =>
      PRE_FINAL_COLLECTIBLE_IDS.includes(id),
    ).length;
    const visitedCount = state.visited.length;
    const missingVisited = Math.max(FINAL_GATE.requiredVisited - visitedCount, 0);
    const missingCollected = Math.max(FINAL_GATE.requiredCollected - preFinalCount, 0);
    return {
      state,
      collected: state.collected,
      visited: state.visited,
      musicOn: state.musicOn,
      collectedCount: state.collected.length,
      preFinalCount,
      visitedCount,
      canOpenFinal: missingVisited === 0 && missingCollected === 0,
      missingVisited,
      missingCollected,
      finalLetterOpened: state.finalLetterOpened,
      toasts,
      collect,
      visitBuilding,
      markFinalLetterOpened,
      toggleMusic,
      dismissToast,
    };
  }, [
    state,
    toasts,
    collect,
    visitBuilding,
    markFinalLetterOpened,
    toggleMusic,
    dismissToast,
  ]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used inside <GameProvider>');
  }
  return context;
}

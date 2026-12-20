import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { CollectionDrawer } from './components/CollectionDrawer';
import { ToastHost } from './components/ToastHost';
import { BUILDING_MAP } from './data/buildings';
import { useReducedMotion } from './hooks/useReducedMotion';
import { GameProvider, useGame } from './game/GameContext';
import { BearBakeryPage } from './pages/BearBakeryPage';
import { BearHousePage } from './pages/BearHousePage';
import { BearTimesPage } from './pages/BearTimesPage';
import { ChickenForestPage } from './pages/ChickenForestPage';
import { FinalGiftPage } from './pages/FinalGiftPage';
import { GiftShopPage } from './pages/GiftShopPage';
import { IntroScreen } from './pages/IntroScreen';
import { SplashScreen } from './pages/SplashScreen';
import { StarPostOfficePage } from './pages/StarPostOfficePage';
import { TownScreen } from './pages/TownScreen';
import type { BuildingId, Screen } from './types';

function AppShell() {
  const { visitBuilding, canOpenFinal } = useGame();
  const reducedMotion = useReducedMotion();
  const [screen, setScreen] = useState<Screen>('splash');
  const [activeBuilding, setActiveBuilding] = useState<BuildingId | null>(null);
  const [collectionOpen, setCollectionOpen] = useState(false);

  const supportsViewTransition =
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

  /**
   * 页面切换：支持 View Transitions 的浏览器使用原生整页过渡；
   * 其他浏览器用外层 .page-enter 动画兜底。两者都尊重 prefers-reduced-motion。
   */
  const transitionTo = useCallback(
    (mutate: () => void) => {
      if (!supportsViewTransition || reducedMotion) {
        mutate();
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
        return;
      }
      document.startViewTransition?.(() => {
        flushSync(mutate);
        window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      });
    },
    [reducedMotion, supportsViewTransition],
  );

  const goIntro = useCallback(() => {
    transitionTo(() => setScreen('intro'));
  }, [transitionTo]);

  const goTown = useCallback(() => {
    transitionTo(() => {
      setActiveBuilding(null);
      setScreen('town');
    });
  }, [transitionTo]);

  const enterBuilding = useCallback(
    (id: BuildingId) => {
      transitionTo(() => {
        visitBuilding(id);
        setActiveBuilding(id);
        setScreen('building');
      });
    },
    [transitionTo, visitBuilding],
  );

  const enterFinal = useCallback(() => {
    if (!canOpenFinal) return;
    transitionTo(() => {
      setActiveBuilding(null);
      setScreen('final');
    });
  }, [canOpenFinal, transitionTo]);

  const openCollection = useCallback(() => setCollectionOpen(true), []);
  const closeCollection = useCallback(() => setCollectionOpen(false), []);

  useEffect(() => {
    let title = 'BEAR BEAR CHRISTMAS · 熊熊圣诞大作战';
    if (screen === 'intro') title = '圣诞开场 · BEAR BEAR CHRISTMAS';
    if (screen === 'town') title = 'BEAR TOWN · 熊熊圣诞大作战';
    if (screen === 'final') title = 'THE LAST GIFT · 熊熊圣诞大作战';
    if (screen === 'building' && activeBuilding) {
      title = `${BUILDING_MAP[activeBuilding].name} · 熊熊圣诞大作战`;
    }
    document.title = title;
  }, [screen, activeBuilding]);

  let page: ReactNode;
  if (screen === 'splash') {
    page = <SplashScreen onUnlocked={goIntro} />;
  } else if (screen === 'intro') {
    page = <IntroScreen onOpenGift={goTown} />;
  } else if (screen === 'final') {
    page = <FinalGiftPage onBack={goTown} onOpenCollection={openCollection} />;
  } else if (screen === 'building' && activeBuilding) {
    const id = activeBuilding;
    switch (id) {
      case 'gift-shop':
        page = <GiftShopPage onBack={goTown} onOpenCollection={openCollection} />;
        break;
      case 'bear-bakery':
        page = <BearBakeryPage onBack={goTown} onOpenCollection={openCollection} />;
        break;
      case 'chicken-forest':
        page = <ChickenForestPage onBack={goTown} onOpenCollection={openCollection} />;
        break;
      case 'bear-house':
        page = <BearHousePage onBack={goTown} onOpenCollection={openCollection} />;
        break;
      case 'star-post-office':
        page = (
          <StarPostOfficePage
            onBack={goTown}
            onOpenCollection={openCollection}
            onOpenFinal={enterFinal}
          />
        );
        break;
      case 'bear-times':
        page = <BearTimesPage onBack={goTown} onOpenCollection={openCollection} />;
        break;
      default:
        page = <TownScreen onOpenBuilding={enterBuilding} onOpenFinal={enterFinal} onOpenCollection={openCollection} />;
    }
  } else {
    page = (
      <TownScreen
        onOpenBuilding={enterBuilding}
        onOpenFinal={enterFinal}
        onOpenCollection={openCollection}
      />
    );
  }

  const pageKey = screen === 'building' && activeBuilding ? `building-${activeBuilding}` : screen;
  const useNativeTransition = supportsViewTransition && !reducedMotion;

  return (
    <div className={`app-root ${useNativeTransition ? 'has-view-transitions' : ''}`}>
      <div className={`page-root ${useNativeTransition ? '' : 'page-enter'}`} key={pageKey}>
        {page}
      </div>
      <CollectionDrawer open={collectionOpen} onClose={closeCollection} />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}

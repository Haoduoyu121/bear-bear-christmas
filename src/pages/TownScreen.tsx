import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { CollectionPill } from '../components/CollectionPill';
import { MusicToggle } from '../components/MusicToggle';
import { Snowfall } from '../components/Snowfall';
import { WelcomeOverlay } from '../components/WelcomeOverlay';
import { BUILDINGS, BUILDING_MAP } from '../data/buildings';
import { SITE } from '../data/site';
import { useGame } from '../game/GameContext';
import type { BuildingId } from '../types';

interface TownScreenProps {
  onOpenBuilding: (id: BuildingId) => void;
  onOpenFinal: () => void;
  onOpenCollection: () => void;
}

/** 点击房屋时，门口亮起暖光的大致位置（相对房屋图片宽高的百分比） */
const DOOR_POSITIONS: Record<BuildingId, { x: number; y: number }> = {
  'chicken-forest': { x: 50, y: 79 },
  'bear-house': { x: 42, y: 83 },
  'bear-times': { x: 81, y: 87 },
  'bear-bakery': { x: 31, y: 87 },
  'gift-shop': { x: 55, y: 87 },
  'star-post-office': { x: 51, y: 80 },
};

/** 小镇路灯的暖黄光晕位置（与底图对应） */
const LAMP_GLOWS = [
  { x: 12.2, y: 30.2, size: 24, delay: 0.0 },
  { x: 63.6, y: 18.0, size: 16, delay: 0.8 },
  { x: 92.7, y: 38.6, size: 21, delay: 1.3 },
  { x: 88.8, y: 74.7, size: 23, delay: 0.4 },
];

/** 圣诞树上的小闪光，轻微闪烁，不抢建筑的风头 */
const TREE_SPARKLES = [
  { x: 6, y: 43, delay: 0.2, duration: 3.2 },
  { x: 19, y: 19, delay: 1.1, duration: 2.8 },
  { x: 93, y: 22, delay: 0.6, duration: 3.5 },
  { x: 91, y: 59, delay: 1.8, duration: 2.6 },
  { x: 8, y: 66, delay: 0.9, duration: 3.0 },
  { x: 95, y: 84, delay: 2.1, duration: 3.1 },
];

/** 烟囱位置（基于房屋在场景中的位置估算），只做偶尔飘出的少量烟雾 */
const SMOKE_SOURCES = [
  { x: 78.7, y: 25.2, delay: 0.2 },
  { x: 68.9, y: 43.2, delay: 3.4 },
];

export function TownScreen({ onOpenBuilding, onOpenFinal, onOpenCollection }: TownScreenProps) {
  const { collectedCount, preFinalCount, visitedCount, canOpenFinal, missingVisited, missingCollected } =
    useGame();
  const [wobbleId, setWobbleId] = useState<BuildingId | null>(null);
  const [welcomeId, setWelcomeId] = useState<BuildingId | null>(null);
  const [finalShake, setFinalShake] = useState(false);
  const [finalNote, setFinalNote] = useState('');
  const clickTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      [clickTimerRef, noteTimerRef, shakeTimerRef].forEach((ref) => {
        if (ref.current) window.clearTimeout(ref.current);
      });
    },
    [],
  );

  const handleBuildingClick = useCallback(
    (id: BuildingId) => {
      if (wobbleId || welcomeId) return;
      setWobbleId(id);
      clickTimerRef.current = window.setTimeout(() => {
        setWobbleId(null);
        setWelcomeId(id);
      }, 430);
    },
    [wobbleId, welcomeId],
  );

  const handleOpenFinal = () => {
    if (canOpenFinal) {
      onOpenFinal();
      return;
    }
    const reasons: string[] = [];
    if (missingVisited > 0) reasons.push(`还差 ${missingVisited} 间小屋没去过`);
    if (missingCollected > 0) reasons.push(`还差 ${missingCollected} 枚纪念没收集`);
    setFinalNote(`${reasons.join('，')}。最后一份礼物还在等两只熊。`);
    setFinalShake(true);
    if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    noteTimerRef.current = window.setTimeout(() => setFinalNote(''), 4200);
    shakeTimerRef.current = window.setTimeout(() => setFinalShake(false), 620);
  };

  const activeBuilding = welcomeId ? BUILDING_MAP[welcomeId] : null;

  return (
    <main className="screen town-screen">
      <header className="town-hud">
        <div className="town-hud__inner">
          <div className="town-hud__brand">
            <p className="town-hud__title">BEAR TOWN</p>
            <p className="town-hud__subtitle">{SITE.townSubtitle}</p>
          </div>
          <div className="town-hud__tools">
            <MusicToggle compact />
            <CollectionPill onClick={onOpenCollection} />
          </div>
        </div>
        <div className="town-hud__progress" aria-hidden="true">
          <span className="town-hud__progress-track">
            <i style={{ width: `${Math.round((visitedCount / 6) * 100)}%` }} />
          </span>
          <small>
            {visitedCount}/6 到访 · {collectedCount} 枚纪念
          </small>
        </div>
      </header>

      <section className="town-stage" aria-label="圣诞小镇，共有六间可以进入的小屋" data-testid="town-stage">
        <img
          className="town-bg"
          src={ASSETS.backgrounds.town}
          alt="被雪覆盖的圣诞小镇，路灯发出暖黄色的光，远处有雪山和冷杉"
          draggable={false}
        />

        <div className="town-vignette" aria-hidden="true" />

        {LAMP_GLOWS.map((lamp, index) => (
          <span
            key={index}
            className="town-lamp-glow"
            aria-hidden="true"
            style={
              {
                left: `${lamp.x}%`,
                top: `${lamp.y}%`,
                width: `${lamp.size}%`,
                animationDelay: `${lamp.delay}s`,
              } as CSSProperties
            }
          />
        ))}

        <div className="town-smoke-layer" aria-hidden="true">
          {SMOKE_SOURCES.map((source, index) => (
            <span
              key={index}
              className="town-smoke"
              style={
                {
                  left: `${source.x}%`,
                  top: `${source.y}%`,
                  '--smoke-delay': `${source.delay}s`,
                } as CSSProperties
              }
            >
              <i />
              <i />
              <i />
            </span>
          ))}
        </div>

        <div className="town-sparkles" aria-hidden="true">
          {TREE_SPARKLES.map((sparkle, index) => (
            <span
              key={index}
              style={
                {
                  left: `${sparkle.x}%`,
                  top: `${sparkle.y}%`,
                  animationDelay: `${sparkle.delay}s`,
                  animationDuration: `${sparkle.duration}s`,
                } as CSSProperties
              }
            >
              ✦
            </span>
          ))}
        </div>

        <div className="town-buildings">
          {BUILDINGS.map((building) => {
            const door = DOOR_POSITIONS[building.id];
            const isWobbling = wobbleId === building.id;
            return (
              <div
                key={building.id}
                className={`town-building ${isWobbling ? 'is-wobbling' : ''}`}
                style={{ zIndex: building.position.z } as CSSProperties}
              >
                <button
                  type="button"
                  className="town-building__hit"
                  onClick={() => handleBuildingClick(building.id)}
                  aria-label={`进入${building.name}：${building.tagline}`}
                  data-testid={`building-${building.id}`}
                  style={
                    {
                      left: `${building.position.left}%`,
                      top: `${building.position.top}%`,
                      width: `${building.position.width}%`,
                      '--door-x': `${door.x}%`,
                      '--door-y': `${door.y}%`,
                    } as CSSProperties
                  }
                >
                  <img
                    className="town-building__img"
                    src={building.image}
                    alt=""
                    draggable={false}
                    decoding="async"
                  />
                </button>
                <button
                  type="button"
                  className={`town-building__label ${
                    building.label.align === 'center' ? 'is-center' : 'is-left'
                  }`}
                  onClick={() => handleBuildingClick(building.id)}
                  aria-hidden="true"
                  tabIndex={-1}
                  style={
                    {
                      left: `${building.label.x}%`,
                      bottom: `${building.label.bottom}%`,
                      '--label-fill': building.label.fill,
                      '--label-stroke': building.label.stroke,
                    } as CSSProperties
                  }
                  data-testid={`building-label-${building.id}`}
                >
                  {building.name}
                </button>
              </div>
            );
          })}
        </div>

        <Snowfall count={24} speed={1.25} seed={2025} />
      </section>

      <div className="town-tail">
        <div className="town-tail__inner">
          <div className="town-guide">
            <p className="pixel-kicker">KNOCK KNOCK</p>
            <h2>去敲一扇门吧</h2>
            <p>
              六间小屋，六个小地方。轻点房屋或者门牌，好朋熊会来给你开门。
              不必按顺序，小镇里的时间很慢。
            </p>
          </div>

          <section
            className={`final-cta ${canOpenFinal ? 'is-open' : 'is-locked'} ${
              finalShake ? 'is-shaking' : ''
            }`}
            aria-label="最终礼物"
          >
            <span className="final-cta__ring" aria-hidden="true" />
            <p className="pixel-kicker">THE LAST GIFT</p>
            <h2>{canOpenFinal ? '最后一份礼物，已经准备好了' : '最后一份礼物，还在等两只熊'}</h2>
            <p className="final-cta__lede">
              {canOpenFinal
                ? '六间小屋的灯都为你亮过了。带上纪念册，去把最后那封信拆开吧。'
                : '走遍六间小屋，把至少八枚纪念收进纪念册，最后一份礼物就会亮起来。'}
            </p>

            <div className="final-cta__checks">
              <span className={missingVisited === 0 ? 'is-done' : ''}>
                <b aria-hidden="true">{missingVisited === 0 ? '✓' : '○'}</b> 到访 {visitedCount}/6 间小屋
              </span>
              <span className={missingCollected === 0 ? 'is-done' : ''}>
                <b aria-hidden="true">{missingCollected === 0 ? '✓' : '○'}</b> 收集 {preFinalCount}/12 枚纪念
              </span>
            </div>

            <button
              type="button"
              className={`px-btn final-cta__button ${canOpenFinal ? 'px-btn--gold' : 'px-btn--locked'}`}
              onClick={handleOpenFinal}
              aria-disabled={!canOpenFinal}
              data-testid="open-final-gift"
            >
              {canOpenFinal ? '打开最后一份礼物' : '把礼物盒点亮'}
              <span aria-hidden="true">{canOpenFinal ? '✦' : '…'}</span>
            </button>

            <p className="final-cta__note" role="status" aria-live="polite">
              {finalNote || (canOpenFinal ? '点击后，小镇的灯会慢慢暗下来。' : '完成之后，这里会变成一封可以被打开的信。')}
            </p>
          </section>

          <footer className="town-footer">
            <p className="town-footer__motto">{SITE.footer}</p>
            <p className="town-footer__date">{SITE.dateRange}</p>
          </footer>
        </div>
      </div>

      {activeBuilding && (
        <WelcomeOverlay
          key={activeBuilding.id}
          building={activeBuilding}
          onClose={() => setWelcomeId(null)}
          onEnter={() => {
            if (welcomeId) onOpenBuilding(welcomeId);
          }}
        />
      )}
    </main>
  );
}

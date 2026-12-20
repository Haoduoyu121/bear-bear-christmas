import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { MusicToggle } from '../components/MusicToggle';
import { Snowfall } from '../components/Snowfall';
import { SITE } from '../data/site';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface IntroScreenProps {
  onOpenGift: () => void;
}

/**
 * 树上的小灯：按「树底 → 树中 → 树顶」分组，逐批亮起，星星最后亮。
 * 坐标为占场景的百分比。角色和树来自开屏底图，不重绘 IP。
 */
const LIGHTS: Array<{ x: number; y: number; delay: number; group: 'bottom' | 'middle' | 'top' }> = [
  { x: 40, y: 69, delay: 0.2, group: 'bottom' },
  { x: 47, y: 65, delay: 0.36, group: 'bottom' },
  { x: 55, y: 68, delay: 0.52, group: 'bottom' },
  { x: 63, y: 64, delay: 0.68, group: 'bottom' },
  { x: 35, y: 57, delay: 0.95, group: 'middle' },
  { x: 43, y: 54, delay: 1.1, group: 'middle' },
  { x: 51, y: 51, delay: 1.25, group: 'middle' },
  { x: 59, y: 53, delay: 1.4, group: 'middle' },
  { x: 67, y: 56, delay: 1.55, group: 'middle' },
  { x: 42, y: 43, delay: 1.8, group: 'top' },
  { x: 50, y: 38, delay: 1.95, group: 'top' },
  { x: 58, y: 40, delay: 2.1, group: 'top' },
  { x: 65, y: 44, delay: 2.25, group: 'top' },
  { x: 50, y: 29, delay: 2.4, group: 'top' },
];

const PHASE_TIMES = [1400, 4200, 5600, 6600] as const;

export function IntroScreen({ onOpenGift }: IntroScreenProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(0);
  const [skipped, setSkipped] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setSkipped(true);
      setPhase(4);
      return;
    }
    // 总时长约 6.6 秒，加上入场与灯光动画约 7 秒
    PHASE_TIMES.forEach((time, index) => {
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase(index + 1);
        }, time),
      );
    });
    return clearTimers;
  }, [reducedMotion, clearTimers]);

  const skip = () => {
    clearTimers();
    setSkipped(true);
    setPhase(4);
  };

  return (
    <main
      className={`screen intro-screen ${phase >= 1 ? 'is-lights-on' : ''} ${phase >= 2 ? 'is-lit' : ''} ${
        phase >= 3 ? 'is-titled' : ''
      } ${phase >= 4 ? 'is-ready' : ''} ${skipped ? 'is-skipped' : ''}`}
      aria-label="圣诞开场动画"
    >
      <div className="intro-art-wrap" aria-hidden="true">
        <img className="intro-art" src={ASSETS.backgrounds.splash} alt="" draggable={false} />
      </div>
      <div className="intro-veil" aria-hidden="true" />
      <div className="intro-bloom" aria-hidden="true" />
      <div className="intro-light-stage" aria-hidden="true">
        {LIGHTS.map((light, index) => (
          <span
            key={index}
            className={`intro-bulb intro-bulb--${light.group}`}
            style={
              {
                left: `${light.x}%`,
                top: `${light.y}%`,
                '--bulb-delay': `${light.delay}s`,
              } as CSSProperties
            }
          />
        ))}
        <span className="intro-star">
          <span className="intro-star__core">✦</span>
        </span>
      </div>

      <Snowfall count={26} speed={1.1} seed={1225} className="intro-snow" />

      <div className="intro-topbar">
        <span className="intro-topbar__mark">A BEAR BEAR CHRISTMAS</span>
        <div className="intro-topbar__actions">
          <MusicToggle compact />
          {phase < 4 && (
            <button type="button" className="intro-skip" onClick={skip} data-testid="intro-skip">
              跳过动画
            </button>
          )}
        </div>
      </div>

      <div className="intro-content">
        <p className="intro-overline">THE TOWN IS WAKING UP</p>
        <h1 className="intro-title">
          <span>MERRY</span>
          <span>CHRISTMAS</span>
        </h1>
        <p className="intro-cn">{SITE.nameCn}</p>
        <p className="intro-date">{SITE.dateRange}</p>
        <button
          type="button"
          className="px-btn px-btn--gold intro-open-btn"
          onClick={onOpenGift}
          data-testid="intro-open-gift"
        >
          打开这份礼物 <span aria-hidden="true">▸</span>
        </button>
        <p className="intro-footnote">轻轻一点，圣诞小镇就在前面。</p>
      </div>
    </main>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { WELCOME_LINES } from '../data/site';
import type { BuildingDef } from '../types';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Modal } from './Modal';

interface WelcomeOverlayProps {
  building: BuildingDef | null;
  onClose: () => void;
  onEnter: () => void;
}

/**
 * 统一的「好朋熊开门迎接」转场。
 *
 * 六间小屋复用同一套门、灯、探头小熊和对话框动画，
 * 只根据建筑替换名称、道具图和随机欢迎词，不为每间小屋单独做动画系统。
 */
export function WelcomeOverlay({ building, onClose, onEnter }: WelcomeOverlayProps) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState(reducedMotion ? 3 : 0);
  const [line] = useState(
    () => WELCOME_LINES[Math.floor(Math.random() * WELCOME_LINES.length)],
  );
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!building) return;
    if (reducedMotion) {
      setPhase(3);
      return;
    }
    timersRef.current = [
      window.setTimeout(() => setPhase(1), 260),
      window.setTimeout(() => setPhase(2), 900),
      window.setTimeout(() => setPhase(3), 1900),
    ];
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, [building, reducedMotion]);

  useEffect(() => {
    if (!building || phase < 3) return;
    const timer = window.setTimeout(() => {
      enterButtonRef.current?.focus({ preventScroll: true });
    }, 140);
    return () => window.clearTimeout(timer);
  }, [building, phase]);

  if (!building) return null;

  return (
    <Modal
      open
      onClose={onClose}
      ariaLabel={`${building.name} · 好朋熊在门口迎接你`}
      className="welcome-modal"
      showClose={false}
    >
      <div className={`welcome-inner welcome-phase-${phase}`} data-testid="welcome-overlay">
        <button type="button" className="icon-close welcome-close" onClick={onClose} aria-label="关闭欢迎转场">
          ×
        </button>

        <header className="welcome-head">
          <p className="pixel-kicker">
            ARRIVING AT · 0{building.number}
          </p>
          <h2>{building.name}</h2>
          <p className="welcome-head__en">{building.englishName}</p>
        </header>

        <div className="welcome-door-scene" aria-hidden="true">
          <div className="welcome-doorway">
            <div className="welcome-doorway__light" />
            <div className="welcome-bear-clip">
              <img
                className="welcome-bear"
                src={ASSETS.characters.peek}
                alt=""
                draggable={false}
              />
            </div>
            <div className="welcome-door welcome-door--left" />
            <div className="welcome-door welcome-door--right" />
          </div>
          <span className="welcome-snow welcome-snow--one" />
          <span className="welcome-snow welcome-snow--two" />
          <span className="welcome-snow welcome-snow--three" />
        </div>

        {phase < 3 ? (
          <p className="welcome-wait" role="status">
            门后好像有谁……
            <span className="welcome-wait__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </p>
        ) : (
          <div className="welcome-dialog" role="group" aria-label="好朋熊的欢迎词">
            <div className="welcome-bubble">
              <span className="welcome-bubble__name">好朋熊</span>
              <p>{line}</p>
            </div>
            <img
              className="welcome-dialog__prop"
              src={building.propImage}
              alt=""
              aria-hidden="true"
            />
            <div className="welcome-actions">
              <button
                ref={enterButtonRef}
                type="button"
                className="px-btn px-btn--primary welcome-enter-btn"
                onClick={onEnter}
                data-testid="welcome-enter"
              >
                进去看看 <span aria-hidden="true">▸</span>
              </button>
              <button type="button" className="px-btn px-btn--soft" onClick={onClose}>
                先不进去
              </button>
            </div>
            <p className="welcome-hint">{building.tagline}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

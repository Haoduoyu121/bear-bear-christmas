import { useGame } from '../game/GameContext';

interface MusicToggleProps {
  className?: string;
  /** 小屏上只显示图标与状态点 */
  compact?: boolean;
}

export function MusicToggle({ className = '', compact = false }: MusicToggleProps) {
  const { musicOn, toggleMusic } = useGame();
  return (
    <button
      type="button"
      className={`music-toggle ${musicOn ? 'is-on' : 'is-off'} ${compact ? 'is-compact' : ''} ${className}`}
      onClick={toggleMusic}
      aria-pressed={musicOn}
      aria-label={musicOn ? '关闭背景音乐' : '开启背景音乐'}
      data-testid="music-toggle"
      title={musicOn ? '背景音乐：开' : '背景音乐：关'}
    >
      <span className="music-toggle__icon" aria-hidden="true">
        <span className="music-note">♪</span>
        <span className="music-bars">
          <i />
          <i />
          <i />
        </span>
      </span>
      <span className="music-toggle__label">{musicOn ? 'MUSIC ON' : 'MUSIC OFF'}</span>
    </button>
  );
}

import { useGame } from '../game/GameContext';

interface CollectionPillProps {
  onClick: () => void;
  className?: string;
}

export function CollectionPill({ onClick, className = '' }: CollectionPillProps) {
  const { collectedCount } = useGame();
  return (
    <button
      type="button"
      className={`collection-pill ${className}`}
      onClick={onClick}
      aria-label={`打开纪念册，当前已收集 ${collectedCount} 枚`}
      data-testid="collection-pill"
    >
      <span className="collection-pill__star" aria-hidden="true">
        ✦
      </span>
      <span className="collection-pill__label">纪念</span>
      <span className="collection-pill__count">{collectedCount}</span>
    </button>
  );
}

import { useEffect } from 'react';
import { COLLECTIBLE_MAP } from '../data/collectibles';
import { useGame } from '../game/GameContext';
import type { CollectibleId } from '../types';
import { CollectibleVisual } from './CollectibleCard';

interface ToastItemProps {
  id: CollectibleId;
  onDismiss: (id: CollectibleId) => void;
}

function ToastItem({ id, onDismiss }: ToastItemProps) {
  const item = COLLECTIBLE_MAP[id];

  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), 3600);
    return () => window.clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <button
      type="button"
      className="collect-toast"
      onClick={() => onDismiss(id)}
      aria-label={`新收藏：${item.title}。点击关闭提示`}
      data-testid={`toast-${id}`}
    >
      <span className="collect-toast__art">
        <CollectibleVisual item={item} size="sm" />
      </span>
      <span className="collect-toast__text">
        <span className="collect-toast__kicker">NEW COLLECTION · 新收藏</span>
        <strong>{item.title}</strong>
        <span>{item.kindLabel} · 已收进纪念册</span>
      </span>
    </button>
  );
}

export function ToastHost() {
  const { toasts, dismissToast } = useGame();
  return (
    <div className="toast-host" aria-live="polite" aria-atomic="false">
      {toasts.map((id) => (
        <ToastItem key={id} id={id} onDismiss={dismissToast} />
      ))}
    </div>
  );
}

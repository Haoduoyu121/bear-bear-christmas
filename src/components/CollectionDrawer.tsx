import { COLLECTIBLES } from '../data/collectibles';
import { FINAL_GATE } from '../data/site';
import { useGame } from '../game/GameContext';
import { CollectibleCard } from './CollectibleCard';
import { Modal } from './Modal';

interface CollectionDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CollectionDrawer({ open, onClose }: CollectionDrawerProps) {
  const { collected, collectedCount, preFinalCount, canOpenFinal, visitedCount } = useGame();
  const total = COLLECTIBLES.length;
  const percent = Math.round((collectedCount / total) * 100);

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabel="我的纪念册"
      className="collection-modal"
      showClose={false}
      initialFocusSelector=".icon-close"
    >
      <div className="collection-drawer">
        <header className="collection-drawer__head">
          <div>
            <p className="pixel-kicker">MY LITTLE TREASURES</p>
            <h2>我的纪念册</h2>
          </div>
          <button type="button" className="icon-close" onClick={onClose} aria-label="关闭纪念册">
            ×
          </button>
        </header>
        <div className="collection-drawer__summary">
          <div className="collection-drawer__stats">
            <span>
              <b>{collectedCount}</b> / {total} 枚纪念
            </span>
            <span>
              <b>{visitedCount}</b> / {FINAL_GATE.maxVisited} 间小屋
            </span>
          </div>
          <div
            className="collection-progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={collectedCount}
            aria-label="纪念收集进度"
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="collection-drawer__tip">
            {canOpenFinal
              ? '最后的礼物已经为你准备好了。回到小镇，去打开它吧。'
              : `再收集 ${Math.max(FINAL_GATE.requiredCollected - preFinalCount, 0)} 枚纪念，并到访全部六间小屋，就能打开最后一份礼物。`}
          </p>
        </div>
        <div className="collection-drawer__scroll">
          <div className="collection-grid">
            {COLLECTIBLES.map((item) => (
              <CollectibleCard key={item.id} item={item} unlocked={collected.includes(item.id)} />
            ))}
          </div>
          <p className="collection-drawer__footnote">
            进度自动保存在这台设备的浏览器里（LocalStorage）。换设备或清除浏览器数据后不会同步。
          </p>
        </div>
      </div>
    </Modal>
  );
}

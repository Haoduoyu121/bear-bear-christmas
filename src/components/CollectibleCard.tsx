import type { CollectibleDef } from '../data/collectibles';

interface CollectibleVisualProps {
  item: CollectibleDef;
  size?: 'sm' | 'md' | 'lg';
}

/** 收藏物的视觉封面。优先使用用户素材 / CSS 邮票，不做额外 AI 图像。 */
export function CollectibleVisual({ item, size = 'md' }: CollectibleVisualProps) {
  if (item.kind === 'stamp') {
    return (
      <span className={`stamp-art stamp-art--${size}`} aria-hidden="true">
        <span className="stamp-art__inner">
          <span className="stamp-art__year">{item.stampText}</span>
          <span className="stamp-art__stars">✦ ✦ ✦</span>
          <span className="stamp-art__post">STAR POST</span>
        </span>
      </span>
    );
  }
  if (item.id === 'final-letter') {
    return (
      <span className={`letter-art letter-art--${size}`} aria-hidden="true">
        <span className="letter-art__flap" />
        <span className="letter-art__seal">熊</span>
      </span>
    );
  }
  if (item.kind === 'memorial') {
    return (
      <span className={`headline-art headline-art--${size}`} aria-hidden="true">
        <span className="headline-art__top">THE BEAR TIMES</span>
        <span className="headline-art__number">3,000+</span>
        <span className="headline-art__bottom">LIKES</span>
      </span>
    );
  }
  if (item.kind === 'quote') {
    return (
      <span className={`quote-art quote-art--${size}`} aria-hidden="true">
        <span className="quote-art__mark">“</span>
        <span className="quote-art__scribble" />
      </span>
    );
  }
  if (item.art) {
    return (
      <img
        className={`collectible-visual collectible-visual--${size}`}
        src={item.art}
        alt={item.artAlt ?? item.title}
        loading="lazy"
        decoding="async"
      />
    );
  }
  return (
    <span className={`glyph-art glyph-art--${size}`} aria-hidden="true">
      {item.glyph ?? '★'}
    </span>
  );
}

interface CollectibleCardProps {
  item: CollectibleDef;
  unlocked: boolean;
}

export function CollectibleCard({ item, unlocked }: CollectibleCardProps) {
  return (
    <article
      className={`collection-card collection-card--${item.kind} ${unlocked ? 'is-unlocked' : 'is-locked'}`}
      data-collectible={item.id}
      data-unlocked={unlocked}
    >
      <div className="collection-card__art">
        {unlocked ? (
          <CollectibleVisual item={item} />
        ) : (
          <span className="collection-card__lock" aria-hidden="true">
            ?
          </span>
        )}
      </div>
      <div className="collection-card__body">
        <p className="collection-card__kind">
          {unlocked ? item.kindLabel : 'LOCKED'} · {item.source.split(' · ')[0]}
        </p>
        <h3>{unlocked ? item.title : '还未收集'}</h3>
        {unlocked ? (
          <>
            {item.quote && (
              <blockquote className="collection-card__quote">
                「{item.quote}」
                {item.quoteSource && <cite>—— {item.quoteSource}</cite>}
              </blockquote>
            )}
            <p className="collection-card__subtitle">{item.subtitle}</p>
          </>
        ) : (
          <p className="collection-card__hint">{item.hint}</p>
        )}
      </div>
    </article>
  );
}

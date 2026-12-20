import type { ReactNode } from 'react';
import { CollectionPill } from './CollectionPill';
import { MusicToggle } from './MusicToggle';
import { Snowfall } from './Snowfall';

interface SubpageLayoutProps {
  theme: string;
  onBack: () => void;
  onOpenCollection: () => void;
  children: ReactNode;
  size?: 'md' | 'wide' | 'narrow';
  seed?: number;
}

/** 建筑内部页的通用外壳：固定返回栏 + 背景飘雪 + 内容列。 */
export function SubpageLayout({
  theme,
  onBack,
  onOpenCollection,
  children,
  size = 'md',
  seed = 1225,
}: SubpageLayoutProps) {
  return (
    <main className={`screen subpage subpage--${theme} subpage--${size}`}>
      <Snowfall count={14} speed={1.7} seed={seed} className="subpage-snow" />

      <header className="subpage-hud">
        <div className="subpage-hud__inner">
          <button
            type="button"
            className="back-btn"
            onClick={onBack}
            aria-label="返回圣诞小镇"
            data-testid="back-to-town"
          >
            <span aria-hidden="true">←</span> TOWN
          </button>
          <p className="subpage-hud__brand">BEAR BEAR CHRISTMAS</p>
          <div className="subpage-hud__tools">
            <MusicToggle compact />
            <CollectionPill onClick={onOpenCollection} />
          </div>
        </div>
      </header>

      <div className="subpage__content">{children}</div>
    </main>
  );
}

interface PageHeroProps {
  number: number;
  kicker: string;
  title: string;
  tagline: string;
  art: string;
  artAlt?: string;
}

export function PageHero({ number, kicker, title, tagline, art, artAlt = '' }: PageHeroProps) {
  return (
    <header className="page-hero">
      <div className="page-hero__copy">
        <p className="pixel-kicker">
          {kicker} · 0{number}
        </p>
        <h1>{title}</h1>
        <p>{tagline}</p>
      </div>
      <div className="page-hero__badge" aria-hidden="true">
        <img src={art} alt={artAlt} draggable={false} />
      </div>
    </header>
  );
}

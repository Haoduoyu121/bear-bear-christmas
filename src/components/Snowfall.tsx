import { useMemo, type CSSProperties } from 'react';

interface SnowfallProps {
  count?: number;
  className?: string;
  /** 雪花动画整体快慢：1 为正常，1.5 更慢，0.7 更快 */
  speed?: number;
  seed?: number;
}

interface Flake {
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  opacity: number;
  kind: 'dot' | 'star';
}

/** 确定性伪随机，避免每次渲染雪花都跳位置。 */
function seeded(seed: number): () => number {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

export function Snowfall({ count = 24, className = '', speed = 1, seed = 1225 }: SnowfallProps) {
  const flakes = useMemo<Flake[]>(() => {
    const random = seeded(seed);
    return Array.from({ length: count }, (_, index) => {
      const size = 2 + Math.round(random() * 6);
      return {
        left: 2 + random() * 96,
        size,
        delay: -random() * 18,
        duration: (8 + random() * 11) * speed,
        drift: (random() - 0.5) * 80,
        opacity: 0.35 + random() * 0.55,
        kind: index % 5 === 0 ? 'star' : 'dot',
      };
    });
  }, [count, seed, speed]);

  return (
    <div className={`snowfall ${className}`} aria-hidden="true">
      {flakes.map((flake, index) => {
        const style = {
          left: `${flake.left}%`,
          width: `${flake.size}px`,
          height: `${flake.size}px`,
          '--flake-opacity': flake.opacity,
          animationDelay: `${flake.delay}s`,
          animationDuration: `${flake.duration}s`,
          '--snow-drift': `${flake.drift}px`,
        } as CSSProperties;
        return (
          <span
            key={`${seed}-${index}`}
            className={`snowflake snowflake--${flake.kind}`}
            style={style}
          />
        );
      })}
    </div>
  );
}

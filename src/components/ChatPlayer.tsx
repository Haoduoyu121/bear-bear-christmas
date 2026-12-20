import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { FLIP_CHAT_SIDES } from '../data/site';
import type { ChatBeat, ChatStory } from '../types';
import { useGame } from '../game/GameContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ImageLightbox } from './ImageLightbox';

interface ChatPlayerProps {
  story: ChatStory;
}

function BeatView({
  beat,
  beatIndex,
  flipSides,
}: {
  beat: ChatBeat;
  beatIndex: number;
  flipSides: boolean;
}) {
  if (beat.system) {
    return (
      <div className="chat-system" role="note">
        {beat.system}
      </div>
    );
  }

  return (
    <>
      {beat.bubbles?.map((bubble, bubbleIndex) => {
        // 头像跟随发送方一起移动；对调后，原本右侧的发言出现在左侧，反之亦然。
        const displaySide = flipSides ? (bubble.from === 'left' ? 'right' : 'left') : bubble.from;
        const avatar =
          bubble.from === 'left' ? ASSETS.characters.avatarLeft : ASSETS.characters.avatarRight;
        return (
          <div
            key={`${beatIndex}-${bubbleIndex}`}
            className={`chat-row chat-row--${displaySide} ${bubble.sticker ? 'chat-row--sticker' : ''}`}
            style={{ '--row-delay': `${Math.min(bubbleIndex, 5) * 55}ms` } as CSSProperties}
            data-original-side={bubble.from}
          >
            <img className="chat-avatar" src={avatar} alt="" aria-hidden="true" />
            {bubble.text && <div className="chat-bubble">{bubble.text}</div>}
            {bubble.sticker && (
              <div className="chat-sticker-wrap">
                <img
                  className="chat-sticker"
                  src={bubble.sticker}
                  alt={bubble.stickerAlt ?? '聊天表情'}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

/**
 * 网站内聊天复刻播放器。
 * 「轻点对话区」或按「下一句」逐拍显示。
 * 聊天数据按原始截图方向记录；展示时根据 FLIP_CHAT_SIDES 把发送方 / 接收方左右对调。
 * 右上角随时可打开完整原图。
 */
export function ChatPlayer({ story }: ChatPlayerProps) {
  const { collect, collected } = useGame();
  const reducedMotion = useReducedMotion();
  const totalBeats = story.beats.length;
  const headAvatars = FLIP_CHAT_SIDES
    ? [ASSETS.characters.avatarRight, ASSETS.characters.avatarLeft]
    : [ASSETS.characters.avatarLeft, ASSETS.characters.avatarRight];
  const peopleLabel = FLIP_CHAT_SIDES ? '人 × 好朋熊' : '好朋熊 × 人';
  const [revealed, setRevealed] = useState(1);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const done = revealed >= totalBeats;
  const rewardUnlocked = collected.includes(story.reward);

  const next = useCallback(() => {
    setRevealed((current) => Math.min(current + 1, totalBeats));
  }, [totalBeats]);

  const rewind = useCallback(() => {
    setRevealed(1);
    if (messagesRef.current) messagesRef.current.scrollTop = 0;
  }, []);

  // 对话完全读完时，自动把对应的纪念 / 语录收进纪念册（重复调用不会重复添加）
  useEffect(() => {
    if (done) collect(story.reward);
  }, [done, collect, story.reward]);

  // 新的一拍出现后，自动滚动到最新消息
  useEffect(() => {
    const node = messagesRef.current;
    if (!node) return;
    const timer = window.setTimeout(() => {
      node.scrollTo({
        top: node.scrollHeight,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }, 90);
    return () => window.clearTimeout(timer);
  }, [revealed, reducedMotion]);

  return (
    <div className="chat-player" data-testid={`chat-player-${story.id}`}>
      <div className="chat-player__meta">
        <div>
          <p className="chat-player__eyebrow">{story.dateLabel}</p>
          <h3>{story.title}</h3>
          <p className="chat-player__intro">{story.intro}</p>
        </div>
        <button
          type="button"
          className="chat-origin-btn"
          onClick={() => setLightboxOpen(true)}
          data-testid={`chat-original-${story.id}`}
        >
          <span aria-hidden="true">▣</span> 原始记录 · {story.originals.length}
        </button>
      </div>

      <div className="chat-phone">
        <div className="chat-phone__top">
          <div className="chat-phone__people">
            <span className="chat-phone__avatars" aria-hidden="true">
              {headAvatars.map((avatar, index) => (
                <img key={index} src={avatar} alt="" />
              ))}
            </span>
            <span>
              <strong>{peopleLabel}</strong>
              <small>聊天复原 · 点一下屏幕，显示往下的对话</small>
            </span>
          </div>
          <span className="chat-phone__counter">
            {revealed} / {totalBeats}
          </span>
        </div>

        <div
          ref={messagesRef}
          className={`chat-messages ${done ? 'is-done' : ''}`}
          onClick={next}
          role="group"
          aria-label="聊天内容，轻点可显示下一句"
          data-testid={`chat-stage-${story.id}`}
        >
          {story.beats.slice(0, revealed).map((beat, index) => (
            <BeatView
              key={index}
              beat={beat}
              beatIndex={index}
              flipSides={FLIP_CHAT_SIDES}
            />
          ))}
          {!done && (
            <div className="chat-tap-hint" aria-hidden="true">
              <span>轻点屏幕</span>
              <i>▼</i>
            </div>
          )}
        </div>

        <div className="chat-phone__foot">
          <div className="chat-progress" aria-hidden="true">
            <span style={{ width: `${(revealed / totalBeats) * 100}%` }} />
          </div>
          <div className="chat-foot-row">
            {done ? (
              <>
                <span className={`chat-reward ${rewardUnlocked ? 'is-unlocked' : ''}`}>
                  <span aria-hidden="true">✦</span> {story.rewardLabel} · 已收入纪念册
                </span>
                <button type="button" className="chat-rewind-btn" onClick={rewind}>
                  再读一遍
                </button>
              </>
            ) : (
              <>
                <span className="chat-foot-tip">还有 {totalBeats - revealed} 句</span>
                <button
                  type="button"
                  className="chat-next-btn"
                  onClick={next}
                  data-testid={`chat-next-${story.id}`}
                >
                  下一句 <span aria-hidden="true">▾</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <ImageLightbox
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={story.title}
        images={story.originals}
      />
    </div>
  );
}

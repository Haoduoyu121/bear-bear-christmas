import { useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { BUILDING_MAP } from '../data/buildings';
import { useGame } from '../game/GameContext';

type PajamaId = 'candy' | 'forest' | 'stars';
type QuiltId = 'red' | 'green' | 'snow';
type PillowId = 'star' | 'heart' | 'bear';

const PAJAMAS: Array<{ id: PajamaId; name: string; note: string }> = [
  { id: 'candy', name: '红色糖果条纹', note: '像一颗薄荷糖' },
  { id: 'forest', name: '森林格纹', note: '把一棵小树穿在身上' },
  { id: 'stars', name: '奶油星星', note: '睡着了也会发光' },
];

const QUILTS: Array<{ id: QuiltId; name: string; note: string }> = [
  { id: 'red', name: '圣诞红格', note: '暖和得像刚出炉的姜饼' },
  { id: 'green', name: '森林绿格', note: '像被一棵冷杉抱住' },
  { id: 'snow', name: '奶油雪花', note: '软软的一层新雪' },
];

const PILLOWS: Array<{ id: PillowId; name: string; note: string; glyph: string }> = [
  { id: 'star', name: '星星抱枕', note: '把星星抱在怀里', glyph: '★' },
  { id: 'heart', name: '爱心抱枕', note: '晚安也是爱心形状的', glyph: '♥' },
  { id: 'bear', name: '小熊抱枕', note: '像抱住了另一只熊', glyph: '熊' },
];

const GOODNIGHT_QUOTES = [
  { text: '熊已经暖好被子了。', source: '互道晚安 04' },
  { text: '晚安熊 熊感到温暖了。', source: '互道晚安 02' },
  { text: '熊身边的位子每天都给熊留着呢。', source: '互道晚安 03' },
  { text: '熊一直给你留了床位。', source: '互道晚安 04' },
];

const DAILY_GIFTS = [
  { src: ASSETS.characters.waiting, title: '等你消息', note: '手机亮起来的时候' },
  { src: ASSETS.characters.cheer, title: '开心', note: '两只熊都笑得很开心' },
  { src: ASSETS.characters.peek, title: '探头', note: '看看人回来了没有' },
];

export function BearHousePage({
  onBack,
  onOpenCollection,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
}) {
  const { collect } = useGame();
  const building = BUILDING_MAP['bear-house'];
  const [pajama, setPajama] = useState<PajamaId | null>(null);
  const [quilt, setQuilt] = useState<QuiltId | null>(null);
  const [pillow, setPillow] = useState<PillowId | null>(null);
  const [lightsOff, setLightsOff] = useState(false);
  const [quote, setQuote] = useState<(typeof GOODNIGHT_QUOTES)[number] | null>(null);

  const allChosen = Boolean(pajama && quilt && pillow);

  const sayGoodnight = () => {
    if (!pajama || !quilt || !pillow) return;
    const index = (pajama.length + quilt.length + pillow.length) % GOODNIGHT_QUOTES.length;
    setQuote(GOODNIGHT_QUOTES[index]);
    setLightsOff(true);
    collect('goodnight');
  };

  const restart = () => {
    setPajama(null);
    setQuilt(null);
    setPillow(null);
    setLightsOff(false);
    setQuote(null);
  };

  return (
    <SubpageLayout theme="house" onBack={onBack} onOpenCollection={onOpenCollection} seed={404}>
      <div className="subpage__column">
        <PageHero
          number={building.number}
          kicker="BEAR HOUSE"
          title={building.name}
          tagline={building.pageIntro}
          art={building.image}
        />

        <div className="house-layout">
          <section
            className={`bedroom ${lightsOff ? 'is-dark' : ''} ${allChosen ? 'is-ready' : ''}`}
            aria-label="熊熊小屋里正在准备睡觉的床"
          >
            <div className="bedroom__window" aria-hidden="true">
              <span className="bedroom__moon" />
              <span className="bedroom__window-snow" />
            </div>
            <span className="bedroom__string" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            <img
              className="bedroom__tree"
              src={ASSETS.decorations.miniTree}
              alt=""
              aria-hidden="true"
              draggable={false}
            />
            <div className="bedroom__lamp" aria-hidden="true">
              <span />
            </div>

            <div className="bedroom__bed">
              <span className="bedroom__headboard" aria-hidden="true" />
              <span
                className={`bed-pillow ${pillow ? `pillow--${pillow}` : 'pillow--none'}`}
                aria-hidden="true"
              >
                {pillow ? PILLOWS.find((item) => item.id === pillow)?.glyph : '·'}
              </span>
              <img
                className={`bed-bear ${lightsOff ? 'is-sleepy' : ''}`}
                src={lightsOff ? ASSETS.characters.jokeSleepy : ASSETS.characters.jokeIdle}
                alt={lightsOff ? '困得闭上眼睛的小熊' : '还没睡着的小熊'}
                draggable={false}
              />
              <span
                className={`bed-quilt ${quilt ? `quilt--${quilt}` : 'quilt--none'}`}
                aria-hidden="true"
              />
              <span className="bedroom__bed-frame" aria-hidden="true" />
              <span className="bedroom__zzz" aria-hidden="true">
                Z <i>z</i> <i>z</i>
              </span>
              <div
                className={`bedroom__pajama ${
                  pajama ? `pajama--${pajama}` : 'pajama--none'
                }`}
                aria-label={
                  pajama ? `为熊准备的睡衣：${PAJAMAS.find((item) => item.id === pajama)?.name}` : '还没选睡衣'
                }
              >
                <span aria-hidden="true" />
              </div>
            </div>

            <p className="bedroom__caption">
              {lightsOff ? '晚安。房间里的灯关了，被窝是暖的。' : '小熊还没睡，正在等人把床铺好。'}
            </p>
          </section>

          {lightsOff && quote ? (
            <section className="paper-panel goodnight-result" aria-labelledby="goodnight-title">
              <p className="pixel-kicker">GOOD NIGHT, LITTLE BEAR</p>
              <h2 id="goodnight-title">晚安，好梦。</h2>
              <blockquote className="goodnight-quote">
                「{quote.text}」
                <cite>—— {quote.source}</cite>
              </blockquote>
              <div className="gift-tags" aria-label="今晚的晚安套装">
                <span>{PAJAMAS.find((item) => item.id === pajama)?.name}</span>
                <span>{QUILTS.find((item) => item.id === quilt)?.name}</span>
                <span>{PILLOWS.find((item) => item.id === pillow)?.name}</span>
              </div>
              <div className="gift-result__reward">
                <span aria-hidden="true">✦</span> 收藏贴纸「暖好的被窝」已收进纪念册
              </div>
              <div className="gift-result__actions">
                <button
                  type="button"
                  className="px-btn px-btn--primary"
                  onClick={restart}
                  data-testid="house-restart"
                >
                  开灯，再铺一次
                </button>
                <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
                  回小镇
                </button>
              </div>
            </section>
          ) : (
            <section className="paper-panel house-panel" aria-label="晚安套装">
              <div className="house-panel__head">
                <div>
                  <p className="pixel-kicker">BEDTIME ROUTINE</p>
                  <h2>今晚想怎么睡？</h2>
                </div>
                <span className="house-panel__progress">
                  {[pajama, quilt, pillow].filter(Boolean).length}/3
                </span>
              </div>

              <div className="house-group">
                <div className="house-group__head">
                  <span className="recipe-num">01</span>
                  <h3>睡衣</h3>
                </div>
                <div className="chip-row">
                  {PAJAMAS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip choice-chip--swatch ${
                        pajama === option.id ? 'is-selected' : ''
                      }`}
                      onClick={() => setPajama(option.id)}
                      aria-pressed={pajama === option.id}
                      data-testid={`house-pajamas-${option.id}`}
                    >
                      <i className={`mini-swatch pajama-swatch--${option.id}`} aria-hidden="true" />
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="house-group">
                <div className="house-group__head">
                  <span className="recipe-num">02</span>
                  <h3>被子</h3>
                </div>
                <div className="chip-row">
                  {QUILTS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip choice-chip--swatch ${
                        quilt === option.id ? 'is-selected' : ''
                      }`}
                      onClick={() => setQuilt(option.id)}
                      aria-pressed={quilt === option.id}
                      data-testid={`house-quilt-${option.id}`}
                    >
                      <i className={`mini-swatch quilt-swatch--${option.id}`} aria-hidden="true" />
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="house-group">
                <div className="house-group__head">
                  <span className="recipe-num">03</span>
                  <h3>抱枕</h3>
                </div>
                <div className="chip-row">
                  {PILLOWS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip ${pillow === option.id ? 'is-selected' : ''}`}
                      onClick={() => setPillow(option.id)}
                      aria-pressed={pillow === option.id}
                      data-testid={`house-pillow-${option.id}`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="px-btn px-btn--primary house-goodnight-btn"
                onClick={sayGoodnight}
                disabled={!allChosen}
                data-testid="house-goodnight"
              >
                关灯，说晚安 <span aria-hidden="true">☾</span>
              </button>
              {!allChosen && (
                <p className="recipe-panel__hint" role="status">
                  选好睡衣、被子和抱枕，再关灯。
                </p>
              )}
            </section>
          )}
        </div>

        <section className="paper-panel daily-gallery" aria-labelledby="daily-title">
          <div className="daily-gallery__head">
            <div>
              <p className="pixel-kicker">EVERYDAY COLLECTION</p>
              <h2 id="daily-title">熊熊日常收藏</h2>
            </div>
            <p>三枚会动的日常，陪两只熊一起过圣诞。</p>
          </div>
          <div className="daily-gallery__grid">
            {DAILY_GIFTS.map((gift) => (
              <figure key={gift.title} className="daily-card">
                <div className="daily-card__frame">
                  <img src={gift.src} alt={gift.title} loading="lazy" decoding="async" />
                </div>
                <figcaption>
                  <strong>{gift.title}</strong>
                  <span>{gift.note}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </div>
    </SubpageLayout>
  );
}

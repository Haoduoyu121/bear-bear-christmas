import { useMemo, useState, type CSSProperties } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { BUILDING_MAP } from '../data/buildings';
import { useGame } from '../game/GameContext';

type MilkId = 'whole' | 'oat' | 'choco';
type CocoaId = 'classic' | 'dark' | 'white';
type MarshmallowId = 'none' | 'three' | 'lots';
type CreamId = 'yes' | 'no';
type DecorId = 'star' | 'ginger' | 'dust';

interface Option<T extends string> {
  id: T;
  name: string;
  note: string;
}

const MILKS: Option<MilkId>[] = [
  { id: 'whole', name: '全脂牛奶', note: '绵密，像一条厚围巾' },
  { id: 'oat', name: '燕麦奶', note: '清甜，轻轻的谷物香' },
  { id: 'choco', name: '巧克力奶', note: '浓郁，给可可再加一层' },
];

const COCOAS: Option<CocoaId>[] = [
  { id: 'classic', name: '经典可可', note: '不苦不甜，刚刚好' },
  { id: 'dark', name: '浓郁黑巧', note: '大人的一点点苦' },
  { id: 'white', name: '白巧', note: '像一杯融化的雪' },
];

const MARSHMALLOWS: Option<MarshmallowId>[] = [
  { id: 'none', name: '不加', note: '清清爽爽' },
  { id: 'three', name: '三颗', note: '刚好的甜' },
  { id: 'lots', name: '满满一把', note: '快乐要溢出来了' },
];

const CREAMS: Option<CreamId>[] = [
  { id: 'yes', name: '加奶油', note: '杯口的一小朵云' },
  { id: 'no', name: '不加奶油', note: '让可可更直接' },
];

const DECORS: Option<DecorId>[] = [
  { id: 'star', name: '星星糖', note: '亮晶晶的' },
  { id: 'ginger', name: '姜饼人', note: '泡在杯沿上' },
  { id: 'dust', name: '可可粉', note: '最后筛上一层' },
];

const COCOA_COLORS: Record<CocoaId, string> = {
  classic: '#8a5638',
  dark: '#4f2e1f',
  white: '#d9c6a4',
};

const MILK_NOTES: Record<MilkId, string> = {
  whole: '牛奶倒进小锅，咕嘟咕嘟。',
  oat: '燕麦奶滑进锅里，带一点清甜的谷物香。',
  choco: '巧克力奶慢慢倒进去，颜色一下子深了。',
};

const COCOA_NOTES: Record<CocoaId, string> = {
  classic: '经典可可筛进去，香气一下子醒了。',
  dark: '黑巧在热气里慢慢化开，有一点大人的苦。',
  white: '白巧落进杯里，像一小块雪融化了。',
};

const MARSHMALLOW_NOTES: Record<MarshmallowId, string> = {
  none: '这杯不加棉花糖，清清爽爽。',
  three: '噗通、噗通、噗通，三颗棉花糖跳进了杯子。',
  lots: '哗啦一把棉花糖落下去，快乐快要溢出来了。',
};

const CREAM_NOTES: Record<CreamId, string> = {
  yes: '奶油在杯口转了一圈，变成一小朵云。',
  no: '没有奶油，可可的味道会更直接。',
};

const DECOR_NOTES: Record<DecorId, string> = {
  star: '最后放上一颗星星糖，亮晶晶的。',
  ginger: '姜饼人趴在杯沿上，好像在偷喝。',
  dust: '最后筛上一层可可粉，像刚下过一场小雪。',
};

const COCOA_REVIEWS = [
  '熊评：第一口是甜的，第二口是暖的，第三口就想分给熊。',
  '熊评：这杯要趁热喝，捧在手心里，冬天就短了一点。',
  '熊评：如果圣诞夜有味道，大概就是这一杯。',
  '熊评：喝之前先拍张照，喝完再偷偷续一杯。',
];

const MARSHMALLOW_COUNTS: Record<MarshmallowId, number> = {
  none: 0,
  three: 3,
  lots: 7,
};

/** 棉花糖在杯口的位置（相对杯子宽高的百分比）。按顺序取用。 */
const MARSHMALLOW_POSITIONS = [
  { left: 29, top: 27, rotate: -7 },
  { left: 47, top: 27, rotate: 4 },
  { left: 63, top: 28, rotate: -2 },
  { left: 37, top: 33, rotate: 5 },
  { left: 55, top: 34, rotate: -4 },
  { left: 70, top: 34, rotate: 6 },
  { left: 45, top: 22, rotate: 2 },
];

export function BearBakeryPage({
  onBack,
  onOpenCollection,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
}) {
  const { collect } = useGame();
  const building = BUILDING_MAP['bear-bakery'];
  const [milk, setMilk] = useState<MilkId | null>(null);
  const [cocoa, setCocoa] = useState<CocoaId | null>(null);
  const [marshmallow, setMarshmallow] = useState<MarshmallowId | null>(null);
  const [cream, setCream] = useState<CreamId | null>(null);
  const [decor, setDecor] = useState<DecorId | null>(null);
  const [finished, setFinished] = useState(false);
  const [review, setReview] = useState('');
  const [whisper, setWhisper] = useState('先选牛奶和可可，杯子就会慢慢满起来。');

  const allChosen = Boolean(milk && cocoa && marshmallow && cream && decor);
  const hasCocoa = Boolean(cocoa);
  const drinkColor = cocoa ? COCOA_COLORS[cocoa] : 'transparent';
  const marshmallowCount = marshmallow ? MARSHMALLOW_COUNTS[marshmallow] : 0;

  const chosenLabels = useMemo(
    () => ({
      milk: MILKS.find((item) => item.id === milk)?.name,
      cocoa: COCOAS.find((item) => item.id === cocoa)?.name,
      marshmallow: MARSHMALLOWS.find((item) => item.id === marshmallow)?.name,
      cream: CREAMS.find((item) => item.id === cream)?.name,
      decor: DECORS.find((item) => item.id === decor)?.name,
    }),
    [milk, cocoa, marshmallow, cream, decor],
  );

  const cup = (
    <div
      className={`cocoa-cup ${hasCocoa ? 'has-drink' : ''} ${finished ? 'is-finished' : ''}`}
      aria-hidden="true"
      style={{ '--drink-color': drinkColor } as CSSProperties}
    >
      <span className="cocoa-steam">
        <i />
        <i />
        <i />
      </span>
      <span className="cocoa-cup__handle" />
      <span className="cocoa-cup__rim" />
      <span className="cocoa-cup__body">
        <span className="cocoa-cup__label">BEAR BAKERY</span>
      </span>
      {cream === 'yes' && (
        <span className="cocoa-cream">
          <i />
          <i />
          <i />
        </span>
      )}
      {Array.from({ length: marshmallowCount }, (_, index) => {
        const position = MARSHMALLOW_POSITIONS[index % MARSHMALLOW_POSITIONS.length];
        return (
          <span
            key={index}
            className="cocoa-marshmallow"
            style={
              {
                left: `${position.left}%`,
                top: `${position.top}%`,
                transform: `rotate(${position.rotate}deg)`,
              } as CSSProperties
            }
          />
        );
      })}
      {decor === 'star' && <span className="cocoa-decor cocoa-decor--star">✦</span>}
      {decor === 'ginger' && (
        <img
          className="cocoa-decor cocoa-decor--ginger"
          src={ASSETS.decorations.gingerbread}
          alt=""
        />
      )}
      {decor === 'dust' && <span className="cocoa-decor cocoa-decor--dust" />}
      <span className="cocoa-cup__saucer" />
    </div>
  );

  const finishCocoa = () => {
    if (!milk || !cocoa || !marshmallow || !cream || !decor) return;
    const reviewIndex =
      (milk.length + cocoa.length + marshmallow.length + cream.length + decor.length) %
      COCOA_REVIEWS.length;
    setReview(
      `${MILK_NOTES[milk]} ${COCOA_NOTES[cocoa]} ${MARSHMALLOW_NOTES[marshmallow]} ${CREAM_NOTES[cream]} ${DECOR_NOTES[decor]} ${COCOA_REVIEWS[reviewIndex]}`,
    );
    setWhisper('好啦，趁热喝。');
    setFinished(true);
    collect('cocoa');
  };

  const restart = () => {
    setMilk(null);
    setCocoa(null);
    setMarshmallow(null);
    setCream(null);
    setDecor(null);
    setFinished(false);
    setReview('');
    setWhisper('先选牛奶和可可，杯子就会慢慢满起来。');
  };

  return (
    <SubpageLayout theme="bakery" onBack={onBack} onOpenCollection={onOpenCollection} seed={202}>
      <div className="subpage__column">
        <PageHero
          number={building.number}
          kicker="BEAR BAKERY"
          title={building.name}
          tagline={building.pageIntro}
          art={building.image}
        />

        <div className="cocoa-layout">
          <aside className="paper-panel cocoa-preview" aria-label="热可可预览">
            <p className="pixel-kicker">HOT COCOA</p>
            <div className="cocoa-preview__stage">{cup}</div>
            <div className="cocoa-preview__board">
              <span>今日特调</span>
              <strong>{finished ? '熊熊热可可' : '正在调制中'}</strong>
            </div>
            <p className="cocoa-preview__whisper" aria-live="polite">
              {whisper}
            </p>
          </aside>

          {finished ? (
            <section className="paper-panel cocoa-result" aria-labelledby="cocoa-result-title">
              <p className="pixel-kicker">READY TO SIP</p>
              <h2 id="cocoa-result-title">趁热喝。</h2>
              <div className="gift-tags" aria-label="这杯热可可的配方">
                {chosenLabels.milk && <span>{chosenLabels.milk}</span>}
                {chosenLabels.cocoa && <span>{chosenLabels.cocoa}</span>}
                {chosenLabels.marshmallow && <span>棉花糖·{chosenLabels.marshmallow}</span>}
                {chosenLabels.cream && <span>{chosenLabels.cream}</span>}
                {chosenLabels.decor && <span>{chosenLabels.decor}</span>}
              </div>
              <p className="cocoa-result__review">{review}</p>
              <div className="gift-result__reward">
                <span aria-hidden="true">✦</span> 收藏贴纸「一杯圣诞热可可」已收进纪念册
              </div>
              <div className="gift-result__actions">
                <button type="button" className="px-btn px-btn--primary" onClick={restart}>
                  再调一杯
                </button>
                <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
                  回小镇
                </button>
              </div>
            </section>
          ) : (
            <section className="paper-panel recipe-panel" aria-label="热可可配方">
              <div className="recipe-panel__head">
                <div>
                  <p className="pixel-kicker">RECIPE CARD</p>
                  <h2>调一杯热可可</h2>
                </div>
                <span className="recipe-panel__count">{[milk, cocoa, marshmallow, cream, decor].filter(Boolean).length}/5</span>
              </div>

              <div className="recipe-group">
                <div className="recipe-group__head">
                  <span className="recipe-num">01</span>
                  <h3>牛奶</h3>
                  <small>先倒牛奶，小火慢慢热</small>
                </div>
                <div className="chip-row">
                  {MILKS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip ${milk === option.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        setMilk(option.id);
                        setWhisper(MILK_NOTES[option.id]);
                      }}
                      aria-pressed={milk === option.id}
                      data-testid={`cocoa-milk-${option.id}`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="recipe-group">
                <div className="recipe-group__head">
                  <span className="recipe-num">02</span>
                  <h3>可可</h3>
                  <small>选一种可可，决定这杯的性格</small>
                </div>
                <div className="chip-row">
                  {COCOAS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip choice-chip--cocoa ${
                        cocoa === option.id ? 'is-selected' : ''
                      }`}
                      onClick={() => {
                        setCocoa(option.id);
                        setWhisper(COCOA_NOTES[option.id]);
                      }}
                      aria-pressed={cocoa === option.id}
                      data-testid={`cocoa-cocoa-${option.id}`}
                    >
                      <i
                        aria-hidden="true"
                        style={{ background: COCOA_COLORS[option.id] }}
                      />
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="recipe-group">
                <div className="recipe-group__head">
                  <span className="recipe-num">03</span>
                  <h3>棉花糖</h3>
                  <small>要几颗？</small>
                </div>
                <div className="chip-row">
                  {MARSHMALLOWS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip ${marshmallow === option.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        setMarshmallow(option.id);
                        setWhisper(MARSHMALLOW_NOTES[option.id]);
                      }}
                      aria-pressed={marshmallow === option.id}
                      data-testid={`cocoa-marshmallow-${option.id}`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="recipe-group">
                <div className="recipe-group__head">
                  <span className="recipe-num">04</span>
                  <h3>奶油</h3>
                  <small>杯口要不要一小朵云？</small>
                </div>
                <div className="chip-row">
                  {CREAMS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip ${cream === option.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        setCream(option.id);
                        setWhisper(CREAM_NOTES[option.id]);
                      }}
                      aria-pressed={cream === option.id}
                      data-testid={`cocoa-cream-${option.id}`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="recipe-group">
                <div className="recipe-group__head">
                  <span className="recipe-num">05</span>
                  <h3>装饰</h3>
                  <small>最后一步，让它看起来也像圣诞</small>
                </div>
                <div className="chip-row">
                  {DECORS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`choice-chip ${decor === option.id ? 'is-selected' : ''}`}
                      onClick={() => {
                        setDecor(option.id);
                        setWhisper(DECOR_NOTES[option.id]);
                      }}
                      aria-pressed={decor === option.id}
                      data-testid={`cocoa-decor-${option.id}`}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="px-btn px-btn--primary cocoa-finish"
                onClick={finishCocoa}
                disabled={!allChosen}
                data-testid="cocoa-finish"
              >
                完成热可可 <span aria-hidden="true">✦</span>
              </button>
              {!allChosen && (
                <p className="recipe-panel__hint" role="status">
                  五个步骤都选好之后，就可以端走这杯热可可了。
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </SubpageLayout>
  );
}

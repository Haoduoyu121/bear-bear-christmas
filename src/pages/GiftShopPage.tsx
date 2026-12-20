import { useMemo, useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { PageHero, SubpageLayout } from '../components/SubpageLayout';
import { BUILDING_MAP } from '../data/buildings';
import { useGame } from '../game/GameContext';

type PaperId = 'forest' | 'red' | 'cream';
type RibbonId = 'gold' | 'red' | 'cream';
type StickerId = 'wreath' | 'gingerbread' | 'bear';

interface PaperOption {
  id: PaperId;
  name: string;
  note: string;
}

interface RibbonOption {
  id: RibbonId;
  name: string;
  note: string;
}

interface StickerOption {
  id: StickerId;
  name: string;
  note: string;
  image: string;
}

const PAPERS: PaperOption[] = [
  { id: 'forest', name: '森林绿', note: '像折进一小片冷杉林' },
  { id: 'red', name: '圣诞红', note: '拆开时会有铃声响起' },
  { id: 'cream', name: '奶油白', note: '干净得像刚落下的雪' },
];

const RIBBONS: RibbonOption[] = [
  { id: 'gold', name: '复古金', note: '旧圣诞卡片上的颜色' },
  { id: 'red', name: '莓果红', note: '和礼物商店的遮阳棚同款' },
  { id: 'cream', name: '羊毛白', note: '像一小段暖和的围巾' },
];

const STICKERS: StickerOption[] = [
  { id: 'wreath', name: '冬青花环', note: '把圣诞挂在盒子上', image: ASSETS.decorations.wreath },
  { id: 'gingerbread', name: '姜饼人', note: '看起来就很好吃', image: ASSETS.decorations.gingerbread },
  { id: 'bear', name: '圣诞小熊', note: '让熊来守着这份礼物', image: ASSETS.decorations.whiteBearSanta },
];

const PAPER_NOTES: Record<PaperId, string> = {
  forest: '森林绿的包装纸，像把一小片冷杉林折进了礼物盒。',
  red: '圣诞红的包装纸，拆开的时候会像早晨的第一声铃。',
  cream: '奶油白的包装纸，像刚落下来的雪一样干净。',
};

const RIBBON_NOTES: Record<RibbonId, string> = {
  gold: '复古金的丝带绕过盒子，像一句很轻的祝福。',
  red: '莓果红的丝带打了一个不太完美但很认真的蝴蝶结。',
  cream: '羊毛白的丝带软软的，像把冬天系成了一个结。',
};

const STICKER_NOTES: Record<StickerId, string> = {
  wreath: '冬青花环贴在盒子角落，圣诞就算正式开始了。',
  gingerbread: '姜饼人贴在盒子角落，看起来像在偷偷守夜。',
  bear: '圣诞小熊坐在盒子角落，负责看着这份礼物被好好拆开。',
};

const REVIEW_LINES = [
  '熊评：如果熊收到它，会先舍不得拆开。',
  '熊评：这份礼物看起来像是从北极快递来的。',
  '熊评：包装纸的褶皱里，藏着一点点圣诞魔法。',
  '熊评：蝴蝶结很努力，熊很喜欢。',
  '熊评：可以给五颗星，多出来的一颗贴在盒子上。',
];

const STEPS = [
  { id: 'paper', label: '包装纸', hint: '先挑一张你喜欢的纸。' },
  { id: 'ribbon', label: '丝带', hint: '再选一条颜色相配的丝带。' },
  { id: 'sticker', label: '贴纸', hint: '最后，贴上一枚小小的贴纸。' },
] as const;

function GiftPreview({
  paper,
  ribbon,
  sticker,
}: {
  paper: PaperId | null;
  ribbon: RibbonId | null;
  sticker: StickerId | null;
}) {
  const stickerOption = STICKERS.find((item) => item.id === sticker);
  return (
    <div
      className={`gift-box preview-paper-${paper ?? 'none'} preview-ribbon-${ribbon ?? 'none'} ${
        paper && ribbon && sticker ? 'is-complete' : ''
      }`}
      aria-hidden="true"
    >
      <span className="gift-box__shadow" />
      <span className="gift-box__body" />
      <span className="gift-box__lid" />
      {ribbon && (
        <>
          <span className="gift-box__ribbon-v" />
          <span className="gift-box__ribbon-h" />
          <span className="gift-bow">
            <i />
            <i />
            <b />
          </span>
        </>
      )}
      {stickerOption && (
        <img className="gift-box__sticker" src={stickerOption.image} alt="" draggable={false} />
      )}
      <span className="gift-box__sparkle gift-box__sparkle--one">✦</span>
      <span className="gift-box__sparkle gift-box__sparkle--two">✦</span>
    </div>
  );
}

export function GiftShopPage({
  onBack,
  onOpenCollection,
}: {
  onBack: () => void;
  onOpenCollection: () => void;
}) {
  const { collect } = useGame();
  const building = BUILDING_MAP['gift-shop'];
  const [step, setStep] = useState(0);
  const [paper, setPaper] = useState<PaperId | null>(null);
  const [ribbon, setRibbon] = useState<RibbonId | null>(null);
  const [sticker, setSticker] = useState<StickerId | null>(null);
  const [finished, setFinished] = useState(false);
  const [review, setReview] = useState('');

  const currentStep = STEPS[step];
  const canNext = step === 0 ? Boolean(paper) : step === 1 ? Boolean(ribbon) : Boolean(sticker);

  const completedSelections = [paper, ribbon, sticker].filter(Boolean).length;

  const preview = useMemo(
    () => <GiftPreview paper={paper} ribbon={ribbon} sticker={sticker} />,
    [paper, ribbon, sticker],
  );

  const finishWrapping = () => {
    if (!paper || !ribbon || !sticker) return;
    const reviewIndex =
      (paper.length + ribbon.length + sticker.length + paper.charCodeAt(0)) % REVIEW_LINES.length;
    setReview(
      `${PAPER_NOTES[paper]} ${RIBBON_NOTES[ribbon]} ${STICKER_NOTES[sticker]} ${REVIEW_LINES[reviewIndex]}`,
    );
    setFinished(true);
    collect('gift-wrapped');
  };

  const restart = () => {
    setStep(0);
    setPaper(null);
    setRibbon(null);
    setSticker(null);
    setFinished(false);
    setReview('');
  };

  return (
    <SubpageLayout theme="gift" onBack={onBack} onOpenCollection={onOpenCollection} seed={101}>
      <div className="subpage__column">
        <PageHero
          number={building.number}
          kicker="GIFT SHOP"
          title={building.name}
          tagline={building.pageIntro}
          art={building.image}
        />

        {finished ? (
          <section className="paper-panel gift-result" aria-labelledby="gift-result-title">
            <div className="gift-result__preview">{preview}</div>
            <div className="gift-result__copy">
              <p className="pixel-kicker">WRAPPED WITH LOVE</p>
              <h2 id="gift-result-title">包好啦。</h2>
              <div className="gift-tags" aria-label="你的包装选择">
                <span>{PAPERS.find((item) => item.id === paper)?.name}包装纸</span>
                <span>{RIBBONS.find((item) => item.id === ribbon)?.name}丝带</span>
                <span>{STICKERS.find((item) => item.id === sticker)?.name}贴纸</span>
              </div>
              <p className="gift-result__review">{review}</p>
              <div className="gift-result__reward">
                <span aria-hidden="true">✦</span> 收藏贴纸「包装好的礼物」已收进纪念册
              </div>
              <div className="gift-result__actions">
                <button type="button" className="px-btn px-btn--primary" onClick={restart}>
                  再包一份
                </button>
                <button type="button" className="px-btn px-btn--ghost" onClick={onBack}>
                  回小镇
                </button>
              </div>
            </div>
          </section>
        ) : (
          <div className="craft-layout">
            <aside className="paper-panel craft-preview" aria-label="礼物预览">
              <p className="pixel-kicker">YOUR LITTLE GIFT</p>
              <div className="craft-preview__stage">{preview}</div>
              <div className="craft-preview__caption">
                {completedSelections === 0 && '一张还没开始包装的纸。'}
                {completedSelections === 1 && '选好包装纸了，再挑一条丝带吧。'}
                {completedSelections === 2 && '差最后一枚贴纸，礼物就完整了。'}
                {completedSelections === 3 && '看起来已经很像一份圣诞礼物了。'}
              </div>
            </aside>

            <section className="paper-panel craft-panel" aria-label="包装步骤">
              <div className="craft-steps">
                {STEPS.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`craft-step ${index === step ? 'is-current' : ''} ${
                      index < step ? 'is-done' : ''
                    }`}
                    onClick={() => {
                      if (index <= step) setStep(index);
                    }}
                    disabled={index > step}
                    aria-current={index === step ? 'step' : undefined}
                  >
                    <span>{index < step ? '✓' : `0${index + 1}`}</span>
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="craft-panel__heading">
                <p className="pixel-kicker">
                  STEP {step + 1} / {STEPS.length}
                </p>
                <h2>选一张{currentStep.label}</h2>
                <p>{currentStep.hint}</p>
              </div>

              {step === 0 && (
                <div className="craft-options craft-options--papers" role="group" aria-label="选择包装纸">
                  {PAPERS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`craft-option ${paper === option.id ? 'is-selected' : ''}`}
                      onClick={() => setPaper(option.id)}
                      aria-pressed={paper === option.id}
                      data-testid={`gift-paper-${option.id}`}
                    >
                      <span className={`paper-swatch paper-swatch--${option.id}`} aria-hidden="true" />
                      <strong>{option.name}</strong>
                      <small>{option.note}</small>
                      <i className="craft-option__check" aria-hidden="true">
                        {paper === option.id ? '✓' : ''}
                      </i>
                    </button>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="craft-options craft-options--ribbons" role="group" aria-label="选择丝带">
                  {RIBBONS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`craft-option craft-option--row ${
                        ribbon === option.id ? 'is-selected' : ''
                      }`}
                      onClick={() => setRibbon(option.id)}
                      aria-pressed={ribbon === option.id}
                      data-testid={`gift-ribbon-${option.id}`}
                    >
                      <span className={`ribbon-swatch ribbon-swatch--${option.id}`} aria-hidden="true" />
                      <span>
                        <strong>{option.name}</strong>
                        <small>{option.note}</small>
                      </span>
                      <i className="craft-option__check" aria-hidden="true">
                        {ribbon === option.id ? '✓' : ''}
                      </i>
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="craft-options craft-options--stickers" role="group" aria-label="选择贴纸">
                  {STICKERS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`craft-option ${sticker === option.id ? 'is-selected' : ''}`}
                      onClick={() => setSticker(option.id)}
                      aria-pressed={sticker === option.id}
                      data-testid={`gift-sticker-${option.id}`}
                    >
                      <img src={option.image} alt="" draggable={false} />
                      <strong>{option.name}</strong>
                      <small>{option.note}</small>
                      <i className="craft-option__check" aria-hidden="true">
                        {sticker === option.id ? '✓' : ''}
                      </i>
                    </button>
                  ))}
                </div>
              )}

              <div className="craft-nav">
                <button
                  type="button"
                  className="px-btn px-btn--ghost"
                  onClick={() => setStep((current) => Math.max(current - 1, 0))}
                  disabled={step === 0}
                >
                  <span aria-hidden="true">‹</span> 上一步
                </button>
                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    className="px-btn px-btn--primary"
                    onClick={() => setStep((current) => current + 1)}
                    disabled={!canNext}
                    data-testid="gift-next"
                  >
                    下一步 <span aria-hidden="true">▸</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="px-btn px-btn--primary"
                    onClick={finishWrapping}
                    disabled={!canNext}
                    data-testid="gift-finish"
                  >
                    完成包装 <span aria-hidden="true">✦</span>
                  </button>
                )}
              </div>
              {!canNext && (
                <p className="craft-panel__hint" role="status">
                  先选一个{currentStep.label}，再继续。
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </SubpageLayout>
  );
}

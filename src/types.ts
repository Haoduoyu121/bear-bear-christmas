export type Screen = 'splash' | 'intro' | 'town' | 'building' | 'final';

export type BuildingId =
  | 'chicken-forest'
  | 'bear-house'
  | 'bear-times'
  | 'bear-bakery'
  | 'gift-shop'
  | 'star-post-office';

export type CollectibleId =
  | 'gift-wrapped'
  | 'cocoa'
  | 'chicken'
  | 'goodnight'
  | 'stamp-dec25'
  | 'stamp-year1'
  | 'stamp-year2'
  | 'quote-lullaby'
  | 'quote-comfort'
  | 'quote-gift'
  | 'quote-firstmeet'
  | 'headline-3000'
  | 'final-letter';

export type CollectibleKind = 'sticker' | 'stamp' | 'quote' | 'memorial';

export interface BuildingLabelPosition {
  align: 'center' | 'left';
  /** 标签左边缘（left 模式）或中心线（center 模式），相对场景宽度的百分比 */
  x: number;
  /** 标签底边相对场景高度的百分比 */
  bottom: number;
  /** 圣诞配色门牌的填充色（需与描边色形成对比） */
  fill: string;
  /** 圣诞配色门牌的描边色 */
  stroke: string;
}

export interface BuildingPosition {
  left: number;
  top: number;
  width: number;
  z: number;
}

export interface BuildingDef {
  id: BuildingId;
  number: number;
  name: string;
  englishName: string;
  shortName: string;
  tagline: string;
  pageIntro: string;
  image: string;
  propImage: string;
  position: BuildingPosition;
  label: BuildingLabelPosition;
  accent: string;
}

export interface ChatBubble {
  from: 'left' | 'right';
  text?: string;
  sticker?: string;
  stickerAlt?: string;
}

export interface ChatBeat {
  system?: string;
  bubbles?: ChatBubble[];
}

export interface OriginalImage {
  src: string;
  caption: string;
  isScreenshot?: boolean;
}

export interface ChatStory {
  id: string;
  tab: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  intro: string;
  beats: ChatBeat[];
  originals: OriginalImage[];
  reward: CollectibleId;
  rewardLabel: string;
}

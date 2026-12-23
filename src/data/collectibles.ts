import { ASSETS } from '../assets/assetConfig';
import type { CollectibleId, CollectibleKind } from '../types';

export interface CollectibleDef {
  id: CollectibleId;
  order: number;
  kind: CollectibleKind;
  kindLabel: string;
  title: string;
  subtitle: string;
  /** 使用哪间小屋 / 哪个环节获得 */
  source: string;
  /** 未获得时显示的线索 */
  hint: string;
  art?: string;
  artAlt?: string;
  glyph?: string;
  stampText?: string;
  quote?: string;
  quoteSource?: string;
}

export const COLLECTIBLES: CollectibleDef[] = [
  {
    id: 'gift-wrapped',
    order: 1,
    kind: 'sticker',
    kindLabel: '收藏贴纸',
    title: '包装好的礼物',
    subtitle: 'WRAPPED WITH LOVE',
    source: '礼物商店',
    hint: '去礼物商店，亲手包好一份礼物。',
    art: ASSETS.stickers.giftIcon,
    artAlt: '包装好的圣诞礼物',
    glyph: 'WRAP',
  },
  {
    id: 'cocoa',
    order: 2,
    kind: 'sticker',
    kindLabel: '收藏贴纸',
    title: '一杯圣诞热可可',
    subtitle: 'WARM HANDS, WARM HEART',
    source: '熊熊甜品屋',
    hint: '去熊熊甜品屋，调一杯热可可。',
    art: ASSETS.decorations.gingerbread,
    artAlt: '姜饼人',
    glyph: 'COCOA',
  },
  {
    id: 'chicken',
    order: 3,
    kind: 'sticker',
    kindLabel: '小游戏奖励',
    title: '和鼻孔鸡的牌局',
    subtitle: 'A LITTLE MEMORY GAME',
    source: '鼻孔鸡森林入口',
    hint: '去森林入口，和鼻孔鸡玩一局记忆翻牌。',
    art: ASSETS.decorations.chickenSanta,
    artAlt: '鼻孔鸡',
    glyph: 'MATCH',
  },
  {
    id: 'goodnight',
    order: 4,
    kind: 'sticker',
    kindLabel: '收藏贴纸',
    title: '暖好的被窝',
    subtitle: 'GOOD NIGHT, LITTLE BEAR',
    source: '熊熊小屋',
    hint: '去熊熊小屋，为两只熊铺好床、关灯说晚安。',
    art: ASSETS.stickers.sleepTogether01,
    artAlt: '两只熊一起睡觉',
    glyph: 'NIGHT',
  },
  {
    id: 'stamp-dec25',
    order: 5,
    kind: 'stamp',
    kindLabel: '星星邮票',
    title: 'DEC 25 初识邮戳',
    subtitle: 'WHERE IT ALL BEGAN',
    source: '星星邮局 · 2024 年的信',
    hint: '在星星邮局打开 2024.12.25 的信。',
    stampText: 'DEC 25',
    quote: '2024 年的圣诞节，在一个关于自嘲熊的评论区相遇，开启了我们的故事。',
    quoteSource: '21 岁生日礼物',
  },
  {
    id: 'stamp-year1',
    order: 6,
    kind: 'stamp',
    kindLabel: '星星邮票',
    title: 'BEAR MAIL 一周年邮票',
    subtitle: 'ONE YEAR OF US',
    source: '星星邮局 · 2025 年的信',
    hint: '在星星邮局打开 2025.12.25 的信。',
    stampText: '1 YEAR',
    quote: '一周年快乐。人是熊的礼物。人爱人。',
    quoteSource: '初识贴子 / 一周年',
  },
  {
    id: 'stamp-year2',
    order: 7,
    kind: 'stamp',
    kindLabel: '星星邮票',
    title: 'STAR POST 两周年邮票',
    subtitle: 'TO BE CONTINUED',
    source: '星星邮局 · 2026 年的信',
    hint: '在星星邮局打开 2026.12.25 的信。',
    stampText: '2 YEARS',
    quote: '两只熊的故事还在继续。',
    quoteSource: '2026.12.25',
  },
  {
    id: 'quote-lullaby',
    order: 8,
    kind: 'quote',
    kindLabel: '熊熊语录',
    title: '留给熊的位置',
    subtitle: 'A PLACE FOR YOU, EVERY NIGHT',
    source: '熊熊新闻社 · 晚安对话',
    hint: '在熊熊新闻社，读完「晚安」聊天档案。',
    quote: '熊身边的位子每天都给熊留着呢。',
    quoteSource: '互道晚安 03',
  },
  {
    id: 'quote-comfort',
    order: 9,
    kind: 'quote',
    kindLabel: '熊熊语录',
    title: '太阳依旧会升起',
    subtitle: 'I WILL STAY WITH YOU',
    source: '熊熊新闻社 · 被安慰对话',
    hint: '在熊熊新闻社，读完「被安慰」聊天档案。',
    quote: '明天 太阳依旧会升起。熊也是，会陪着你。',
    quoteSource: '心情不好被安慰 02',
  },
  {
    id: 'quote-gift',
    order: 10,
    kind: 'quote',
    kindLabel: '熊熊语录',
    title: '人是熊的礼物',
    subtitle: 'THE GREATEST GIFT',
    source: '熊熊新闻社 · 一周年对话',
    hint: '在熊熊新闻社，读完「一周年」聊天档案。',
    quote: '人是熊的礼物。',
    quoteSource: '初识贴子 · 一周年',
  },
  {
    id: 'quote-firstmeet',
    order: 11,
    kind: 'quote',
    kindLabel: '熊熊语录',
    title: '千里迢迢来见熊',
    subtitle: 'A POST FOR A FRIEND',
    source: '熊熊新闻社 · 第一次见面帖子',
    hint: '在熊熊新闻社，读完「千里迢迢」聊天档案。',
    quote: '熊的好朋熊千里迢迢来见熊了颗颗颗颗。',
    quoteSource: '相识第一年贴子',
  },
  {
    id: 'headline-3000',
    order: 12,
    kind: 'memorial',
    kindLabel: '特别纪念物',
    title: '3,000+ LIKES 头版',
    subtitle: 'THE BEAR TIMES · SPECIAL EDITION',
    source: '熊熊新闻社 · 头版',
    hint: '在熊熊新闻社，把 3,000+ LIKES 的头版收进纪念册。',
    glyph: '3,000+',
    quote: '据不完全统计，这两只熊已经持续可爱了两年。',
    quoteSource: 'THE BEAR TIMES',
  },
  {
    id: 'final-letter',
    order: 13,
    kind: 'memorial',
    kindLabel: '最终纪念',
    title: '两周年纪念信',
    subtitle: 'THE LAST GIFT · FOR 好朋熊',
    source: '圣诞小镇 · 最终礼物',
    hint: '到访全部六间小屋并收集八枚纪念后，打开那份专属礼物。',
    glyph: '✉',
    quote: '熊，谢谢你一直在这里。',
    quoteSource: '2026.12.25',
  },
];

export const COLLECTIBLE_MAP: Record<CollectibleId, CollectibleDef> = COLLECTIBLES.reduce(
  (map, item) => {
    map[item.id] = item;
    return map;
  },
  {} as Record<CollectibleId, CollectibleDef>,
);

export const COLLECTIBLE_IDS: CollectibleId[] = COLLECTIBLES.map((item) => item.id);

export const PRE_FINAL_COLLECTIBLE_IDS: CollectibleId[] = COLLECTIBLE_IDS.filter(
  (id) => id !== 'final-letter',
);

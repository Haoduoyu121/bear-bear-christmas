import type { BuildingId } from '../types';

export const SITE = {
  name: 'BEAR BEAR CHRISTMAS',
  nameCn: '熊熊圣诞大作战',
  subtitle: 'A SECRET CHRISTMAS',
  /** 仅作为纪念仪式使用的进入密码 */
  password: '20241225',
  startedAt: '2024.12.25',
  nowAt: '2026.12.25',
  dateRange: '2024.12.25 — 2026.12.25',
  townSubtitle: 'A LITTLE CHRISTMAS VILLAGE',
  footer: 'SIX LITTLE PLACES, ONE LITTLE WORLD.',
  storageKey: 'bear-bear-christmas:v1',
} as const;

/** 最终礼物开启条件：到访全部六间小屋，并至少收集 8 枚（共 12 枚）非最终纪念。 */
export const FINAL_GATE = {
  requiredVisited: 6,
  requiredCollected: 8,
  maxVisited: 6,
  preFinalCollectibles: 12,
} as const;

export const ALL_BUILDING_IDS: BuildingId[] = [
  'chicken-forest',
  'bear-house',
  'bear-times',
  'bear-bakery',
  'gift-shop',
  'star-post-office',
];

/**
 * 站内聊天是否把左右两侧的发送方 / 接收方对调。
 * true 时：原本截图左侧的发言显示在右侧，原本右侧的发言显示在左侧，头像跟随发送方移动。
 * 原始截图查看器不做镜像，避免中文被左右翻转。
 */
export const FLIP_CHAT_SIDES = true;

export const WELCOME_LINES = [
  '你终于来啦！',
  '欢迎欢迎！',
  '快进来吧，外面好冷！',
  '今天也是熊熊营业的一天。',
  '熊熊已经等你很久啦！',
] as const;

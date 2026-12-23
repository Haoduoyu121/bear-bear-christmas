import { ASSETS } from '../assets/assetConfig';
import type { BuildingDef, BuildingId } from '../types';

/**
 * 六间建筑。
 *
 * 数组顺序 = 主页面上的图层顺序（从下到上）：
 *   鼻孔鸡森林入口 → 熊熊小屋 → 熊熊新闻社 → 熊熊甜品屋 → 礼物商店 → 星星邮局
 * 与用户提供的摆位参考图保持一致。
 *
 * position 均为相对小镇底图（1024 × 1536）的百分比：
 *   left / top 是左上角，width 是宽度；高度由原图比例自动撑开，不拉伸。
 * label 是名称牌的定位，独立于房屋本体，避免被相邻建筑遮挡。
 */
export const BUILDINGS: BuildingDef[] = [
  {
    id: 'chicken-forest',
    number: 3,
    name: '鼻孔鸡森林入口',
    shortName: '森林入口',
    englishName: 'CHICKEN FOREST',
    tagline: '和鼻孔鸡打一局翻牌',
    pageIntro: '林子里支起了一张小木桌。鼻孔鸡把牌洗好，等你来翻一局。',
    image: ASSETS.buildings.forestEntrance,
    propImage: ASSETS.decorations.chickenSanta,
    position: { left: 16.5, top: 15.8, width: 31, z: 1 },
    label: { align: 'center', x: 32, bottom: 66.9, fill: '#f6dfa1', stroke: '#264535' },
    accent: '#73866A',
  },
  {
    id: 'bear-house',
    number: 4,
    name: '熊熊小屋',
    shortName: '熊熊小屋',
    englishName: 'BEAR HOUSE',
    tagline: '晚安，是每天留给熊的位置',
    pageIntro: '壁炉噼啪作响，被子已经暖好了。今晚，想怎么睡？',
    image: ASSETS.buildings.bearHouse,
    propImage: ASSETS.decorations.wreath,
    position: { left: 58.5, top: 20.3, width: 31.5, z: 2 },
    label: { align: 'center', x: 74.2, bottom: 61.1, fill: '#fff4dd', stroke: '#7a2420' },
    accent: '#A83232',
  },
  {
    id: 'bear-times',
    number: 6,
    name: '熊熊新闻社',
    shortName: '新闻社',
    englishName: 'BEAR TIMES',
    tagline: '两只熊的纪念档案',
    pageIntro: '这里没有大新闻，只有两只熊持续可爱的日常。',
    image: ASSETS.buildings.bearTimes,
    propImage: ASSETS.decorations.gingerbread,
    position: { left: 14, top: 35.7, width: 28.5, z: 3 },
    label: { align: 'left', x: 2.8, bottom: 48.1, fill: '#f6dfa1', stroke: '#4a2a1b' },
    accent: '#633F2D',
  },
  {
    id: 'bear-bakery',
    number: 2,
    name: '熊熊甜品屋',
    shortName: '甜品屋',
    englishName: 'BEAR BAKERY',
    tagline: '圣诞夜，来一杯热可可',
    pageIntro: '牛奶、可可、棉花糖，还有一点点奶油。今天想喝哪一杯？',
    image: ASSETS.buildings.bearBakery,
    propImage: ASSETS.decorations.bells,
    position: { left: 59.5, top: 39.5, width: 33, z: 4 },
    label: { align: 'center', x: 77.2, bottom: 39.0, fill: '#fff4dd', stroke: '#7a2420' },
    accent: '#D5B779',
  },
  {
    id: 'gift-shop',
    number: 1,
    name: '礼物商店',
    shortName: '礼物商店',
    englishName: 'GIFT SHOP',
    tagline: '把心意包进一张纸里',
    pageIntro: '挑一张包装纸，系上丝带，再贴一枚小小的贴纸。',
    image: ASSETS.buildings.giftShop,
    propImage: ASSETS.decorations.santaHat,
    position: { left: 16.5, top: 51.8, width: 35, z: 5 },
    label: { align: 'center', x: 34.4, bottom: 28.6, fill: '#f6dfa1', stroke: '#7a2420' },
    accent: '#A83232',
  },
  {
    id: 'star-post-office',
    number: 5,
    name: '星星邮局',
    shortName: '星星邮局',
    englishName: 'STAR POST OFFICE',
    tagline: '把想说的话，寄给两年后的我们',
    pageIntro: '三封没有寄出的信，三枚等着被盖下的星形邮戳。',
    image: ASSETS.buildings.starPostOffice,
    propImage: ASSETS.decorations.miniTree,
    position: { left: 58.0, top: 61.2, width: 29.5, z: 6 },
    label: { align: 'center', x: 72.6, bottom: 19.2, fill: '#fff4dd', stroke: '#264535' },
    accent: '#A83232',
  },
];

export const BUILDING_MAP: Record<BuildingId, BuildingDef> = BUILDINGS.reduce(
  (map, building) => {
    map[building.id] = building;
    return map;
  },
  {} as Record<BuildingId, BuildingDef>,
);

export const BUILDING_ORDER_BY_NUMBER: BuildingDef[] = [...BUILDINGS].sort(
  (a, b) => a.number - b.number,
);

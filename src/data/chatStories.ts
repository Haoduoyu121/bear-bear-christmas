import { ASSETS } from '../assets/assetConfig';
import type { ChatStory } from '../types';

/**
 * 聊天档案。
 *
 * 所有对话均逐句整理自 D:\图片\自嘲熊\真实记录 中用户提供的原始截图。
 * 只拆成「轻点一次，显示下一拍」的网站内对话，不增写、不虚构。
 * 每段故事都保留 originals：可在熊熊新闻社里随时查看未经修改的原始截图。
 *
 * 数据里的 left = 原始截图左侧（好朋熊），right = 原始截图右侧（人）。
 * 站内展示时由 src/data/site.ts 的 FLIP_CHAT_SIDES 统一把两边对调，头像跟随发送方移动；
 * 原始截图查看器保持原方向，不做镜像。
 */
export const CHAT_STORIES: ChatStory[] = [
  {
    id: 'goodnight',
    tab: '晚安',
    title: '晚安，是每天留给熊的位置',
    subtitle: 'GOOD NIGHT, LITTLE BEAR',
    dateLabel: '互道晚安 · 六张原始截图',
    intro: '轻点一下对话区，让好朋熊继续说下一句。',
    reward: 'quote-lullaby',
    rewardLabel: '语录 · 留给熊的位置',
    beats: [
      {
        bubbles: [
          { from: 'left', text: '熊就这样爬进熊的被窝 和熊一起睡' },
          { from: 'left', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '下雨了 熊冷 熊要一起睡' },
          { from: 'left', sticker: ASSETS.stickers.initialSender, stickerAlt: '坐着的小熊' },
          { from: 'left', sticker: ASSETS.stickers.sleepTogether02, stickerAlt: '两只熊盖着被子' },
        ],
      },
      {
        bubbles: [
          { from: 'right', text: '熊' },
          { from: 'right', text: '快来' },
          { from: 'right', text: '一起睡觉' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether02, stickerAlt: '两只熊盖着被子' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '熊！居然没睡' },
          { from: 'left', text: '晚安熊 熊感到温暖了' },
        ],
      },
      {
        bubbles: [
          { from: 'right', text: '熊要和你睡觉' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
          { from: 'right', text: '谢谢熊' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether02, stickerAlt: '两只熊盖着被子' },
          { from: 'right', text: '关灯 晚安 熊' },
        ],
      },
      { system: '星期六 00:05' },
      {
        bubbles: [
          { from: 'left', text: '熊身边的位子每天都给熊留着呢' },
          { from: 'left', text: '晚安熊 好梦' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '爬进熊的被窝' },
          { from: 'right', text: '晚安 熊' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '熊已经暖好被子了' },
          { from: 'left', text: '晚安' },
        ],
      },
      {
        bubbles: [
          { from: 'right', text: '熊一直给你留了床位' },
          { from: 'right', text: '晚安' },
        ],
      },
      {
        bubbles: [
          { from: 'left', sticker: ASSETS.stickers.sleepAlone, stickerAlt: '一只熊独自睡觉' },
          { from: 'left', text: '晚安 人 晚安熊' },
        ],
      },
      {
        bubbles: [
          { from: 'right', text: '晚安 晚安' },
          { from: 'right', text: '人 熊' },
          { from: 'right', text: '都晚安' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether02, stickerAlt: '两只熊盖着被子' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '晚安熊' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
          { from: 'left', sticker: ASSETS.stickers.sleepAlone, stickerAlt: '一只熊独自睡觉' },
        ],
      },
      {
        bubbles: [
          { from: 'right', text: '晚安' },
          { from: 'right', text: '熊' },
          { from: 'right', text: '给熊让个位置' },
          { from: 'right', sticker: ASSETS.stickers.sleepTogether01, stickerAlt: '两只熊一起睡觉' },
        ],
      },
    ],
    originals: [
      { src: ASSETS.screenshots.goodnight01, caption: '互道晚安 01', isScreenshot: true },
      { src: ASSETS.screenshots.goodnight02, caption: '互道晚安 02', isScreenshot: true },
      { src: ASSETS.screenshots.goodnight03, caption: '互道晚安 03', isScreenshot: true },
      { src: ASSETS.screenshots.goodnight04, caption: '互道晚安 04', isScreenshot: true },
      { src: ASSETS.screenshots.goodnight05, caption: '互道晚安 05', isScreenshot: true },
      { src: ASSETS.screenshots.goodnight06, caption: '互道晚安 06', isScreenshot: true },
    ],
  },
  {
    id: 'comfort',
    tab: '被安慰',
    title: '如果熊觉得累累的',
    subtitle: 'I WILL STAY WITH YOU',
    dateLabel: '心情不好被安慰 · 两张原始截图',
    intro: '有些话不用很长，只要有人说「会陪着你」。',
    reward: 'quote-comfort',
    rewardLabel: '语录 · 太阳依旧会升起',
    beats: [
      {
        bubbles: [
          { from: 'left', text: '在熊想熊的时候' },
          { from: 'left', text: '发现原来你也在想熊' },
          { from: 'left', sticker: ASSETS.stickers.comfortCry, stickerAlt: '感动到流泪的小熊' },
        ],
      },
      {
        bubbles: [
          { from: 'right', text: '熊' },
          { from: 'right', text: '我们还是好朋友' },
        ],
      },
      {
        bubbles: [{ from: 'left', text: '熊 感动' }],
      },
      {
        bubbles: [
          { from: 'left', text: '如果熊觉得累累的' },
          { from: 'left', text: '熊就好好睡一觉' },
          { from: 'left', text: '明天 太阳依旧会升起' },
          { from: 'left', text: '熊也是' },
          { from: 'left', text: '会陪着你' },
        ],
      },
    ],
    originals: [
      { src: ASSETS.screenshots.comfort01, caption: '心情不好被安慰 01', isScreenshot: true },
      { src: ASSETS.screenshots.comfort02, caption: '心情不好被安慰 02', isScreenshot: true },
    ],
  },
  {
    id: 'anniversary',
    tab: '一周年',
    title: '一周年，人是熊的礼物',
    subtitle: 'ONE YEAR OF US',
    dateLabel: '初识贴子 · 00:01',
    intro: '零点零一分，两只熊同时说了「一周年快乐」。',
    reward: 'quote-gift',
    rewardLabel: '语录 · 人是熊的礼物',
    beats: [
      { system: '00:01' },
      {
        bubbles: [
          { from: 'left', text: '一周年快乐' },
          { from: 'right', text: '一周年快乐' },
          { from: 'right', text: '熊' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '人是熊的礼物' },
          { from: 'left', sticker: ASSETS.stickers.firstSenderSticker, stickerAlt: '小熊贴贴' },
          { from: 'right', sticker: ASSETS.stickers.firstReceiverSticker, stickerAlt: '戴帽子的小兔' },
        ],
      },
      {
        bubbles: [{ from: 'left', text: '人爱人' }],
      },
    ],
    originals: [
      { src: ASSETS.screenshots.firstChat, caption: '一周年 · 00:01', isScreenshot: true },
      { src: ASSETS.screenshots.anniversarySender, caption: '一周年 · 发送方的手绘' },
      { src: ASSETS.screenshots.anniversaryReceiver, caption: '一周年 · 接收方的手绘' },
    ],
  },
  {
    id: 'firstmeet',
    tab: '千里迢迢',
    title: '千里迢迢，来见熊了',
    subtitle: 'A POST FOR A FRIEND',
    dateLabel: '相识第一年 · 千里迢迢',
    intro: '「还有两个月就是熊熊认识一周年，但是熊等不及了。」',
    reward: 'quote-firstmeet',
    rewardLabel: '语录 · 千里迢迢来见熊',
    beats: [
      {
        bubbles: [
          {
            from: 'left',
            text: '其实熊打算晚点去找熊的 还有两个月就是熊熊认识一周年，但是熊等不及了，又怕人会忘记',
          },
          { from: 'left', sticker: ASSETS.stickers.initialSender, stickerAlt: '坐着的小熊' },
          { from: 'left', text: '所以熊决定这几天就出发' },
        ],
      },
      {
        bubbles: [
          { from: 'left', text: '人说会给熊送上快递车 呆上几天就会看见熊了' },
          { from: 'right', text: '熊这就让人把熊接过来' },
          { from: 'left', text: '到时候 熊带着暗号 人可以通过暗号找到熊' },
        ],
      },
    ],
    originals: [
      { src: ASSETS.screenshots.firstMeetPost, caption: '相识第一年 · 千里迢迢', isScreenshot: true },
    ],
  },
];

export const BIRTHDAY_STORY_ID = 'birthday';

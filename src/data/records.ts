import { ASSETS } from '../assets/assetConfig';

export const QUOTE_STRIP = [
  {
    text: '熊身边的位子每天都给熊留着呢。',
    source: '互道晚安 03',
  },
  {
    text: '如果熊觉得累累的，熊就好好睡一觉。明天 太阳依旧会升起。',
    source: '心情不好被安慰 02',
  },
  {
    text: '人是熊的礼物。',
    source: '初识贴子 · 一周年',
  },
] as const;

export const BIRTHDAY_RECORD = {
  title: '我的 21 岁生日礼物来自好朋熊',
  image: ASSETS.screenshots.birthdayGift,
  imageAlt: '好朋熊送来的 21 岁生日礼物：自嘲熊周边、雨伞插画、耳机与香氛',
  /** 原图上的文字，逐字保留，仅做分段 */
  caption: [
    '来自好朋熊的礼物',
    '简直是全世界最可爱的女孩。',
    '我们很少谈及彼此的生活，甚至交流也是断断续续，不需要每天都联系，不需要每次联系都要聊长篇大论，她的存在让我意识到，原来人与人之间的联系可以这样轻盈。',
    '2024年的圣诞节在一个关于自嘲熊的评论区相遇，开启了我们的故事。真好，我只能说真好。',
    '喜欢自嘲熊真好，自嘲熊真可爱，你也一样。',
  ],
} as const;

export const NEWSPAPER = {
  masthead: 'THE BEAR TIMES',
  edition: 'SPECIAL ANNIVERSARY EDITION',
  volume: 'VOL. 2 · NO. 1225',
  dateLine: 'DEC 25, 2026',
  headline: '3,000+ LIKES',
  dek: '据不完全统计，这两只熊已经持续可爱了两年。',
  stamp: 'INTERNET FAMOUS EVENT',
  columns: [
    {
      heading: '两只熊的两年',
      body: '从 2024 年圣诞节在自嘲熊评论区相遇，到 2026 年圣诞节，两只熊的故事一直在继续。没有每日更新的连载，只有断断续续、轻轻的联络。',
    },
    {
      heading: '本报编辑部',
      body: '本报不接受投稿，只负责把已有的真实记录收好：聊天、帖子、照片、信件，以及那些没头没尾却让人心软的晚安。',
    },
  ],
  pullQuote: '熊的好朋熊千里迢迢来见熊了颗颗颗颗。',
  pullQuoteSource: '相识第一年贴子',
} as const;

export const ANNIVERSARY_DRAWINGS = {
  sender: {
    src: ASSETS.screenshots.anniversarySender,
    caption: '一周年 · 发送方的手绘',
  },
  receiver: {
    src: ASSETS.screenshots.anniversaryReceiver,
    caption: '一周年 · 接收方的手绘',
  },
} as const;

/**
 * 统一素材配置。
 *
 * 所有组件只通过这里读取图片 / 音频路径，不直接写死文件名。
 * 想替换任何素材：保持 public/assets 下的相对路径不变，覆盖同名文件即可。
 */
const BASE = import.meta.env.BASE_URL;

export const asset = (relativePath: string): string =>
  `${BASE}assets/${relativePath.replace(/^\/+/, '')}`;

export const ASSETS = {
  backgrounds: {
    splash: asset('backgrounds/splash-scene.png'),
    town: asset('backgrounds/town-base.png'),
  },
  buildings: {
    forestEntrance: asset('buildings/forest-entrance.png'),
    bearHouse: asset('buildings/bear-house.png'),
    bearTimes: asset('buildings/bear-times.png'),
    bearBakery: asset('buildings/bear-bakery.png'),
    giftShop: asset('buildings/gift-shop.png'),
    starPostOffice: asset('buildings/star-post-office.png'),
  },
  decorations: {
    rilakkumaSanta: asset('decorations/rilakkuma-santa.png'),
    whiteBearSanta: asset('decorations/white-bear-santa.png'),
    chickenSanta: asset('decorations/chicken-santa.png'),
    gingerbread: asset('decorations/gingerbread.png'),
    wreath: asset('decorations/wreath.png'),
    bells: asset('decorations/bells.png'),
    santaHat: asset('decorations/santa-hat.png'),
    miniTree: asset('decorations/mini-tree.png'),
  },
  characters: {
    jokeIdle: asset('characters/joke-idle.png'),
    jokeHappy: asset('characters/joke-happy.png'),
    jokeSleepy: asset('characters/joke-sleepy.png'),
    jokeQuestion: asset('characters/joke-question.png'),
    jokeSweat: asset('characters/joke-sweat.png'),
    jokeCry: asset('characters/joke-cry.png'),
    peek: asset('characters/peek.gif'),
    lookAtYou: asset('characters/look-at-you.gif'),
    cheer: asset('characters/cheer.gif'),
    waiting: asset('characters/waiting.gif'),
    excited: asset('characters/excited.gif'),
    merryChristmas: asset('characters/merry-christmas.gif'),
    hereICome: asset('characters/here-i-come.gif'),
    rilaChristmas: asset('characters/rila-christmas.gif'),
    avatarLeft: asset('characters/avatar-left.png'),
    avatarRight: asset('characters/avatar-right.png'),
    bearPair: asset('characters/bear-pair.png'),
  },
  stickers: {
    sleepTogether01: asset('stickers/sleep-together-01.png'),
    sleepTogether02: asset('stickers/sleep-together-02.png'),
    sleepAlone: asset('stickers/sleep-alone.png'),
    initialSender: asset('stickers/initial-sender.png'),
    firstSenderSticker: asset('stickers/first-sender-sticker.png'),
    firstReceiverSticker: asset('stickers/first-receiver-sticker.png'),
    comfortCry: asset('stickers/comfort-cry.png'),
    giftIcon: asset('stickers/gift-icon.png'),
  },
  screenshots: {
    goodnight01: asset('screenshots/goodnight-01.jpg'),
    goodnight02: asset('screenshots/goodnight-02.jpg'),
    goodnight03: asset('screenshots/goodnight-03.jpg'),
    goodnight04: asset('screenshots/goodnight-04.jpg'),
    goodnight05: asset('screenshots/goodnight-05.jpg'),
    goodnight06: asset('screenshots/goodnight-06.jpg'),
    comfort01: asset('screenshots/comfort-01.jpg'),
    comfort02: asset('screenshots/comfort-02.jpg'),
    firstChat: asset('screenshots/first-chat.png'),
    firstMeetPost: asset('screenshots/first-meet-post.jpg'),
    anniversarySender: asset('screenshots/anniversary-sender.png'),
    anniversaryReceiver: asset('screenshots/anniversary-receiver.png'),
    birthdayGift: asset('screenshots/birthday-gift.jpg'),
  },
  ui: {
    favicon: asset('ui/favicon.png'),
  },
  audio: {
    musicBox: asset('audio/christmas-music-box.wav'),
  },
} as const;

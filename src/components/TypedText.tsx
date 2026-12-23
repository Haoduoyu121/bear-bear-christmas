/**
 * 每个“字块”出现的间隔（毫秒）。越小越快。
 * 90ms 大约是每秒 11 个字，再配合句号 / 段尾停顿，是能跟得上的读信速度。
 */
export const TYPE_STEP_MS = 90;
/** 信纸展开后，第一个字出现前的留白（毫秒）。 */
export const TYPE_BASE_DELAY_MS = 500;

const CLOSING_PUNCTUATION = new Set(Array.from('，。！？；：、）》」』】〉…—·,.!?;:%)]}”’'));
const OPENING_PUNCTUATION = new Set(Array.from('（《「『【〈“‘([{'));
const ASCII_WORD = /[A-Za-z0-9]/;
const ASCII_WORD_PART = /[A-Za-z0-9.\-/:]/;

/**
 * 把文本拆成打字机字块。
 *
 * 大多数字符一个字块；连续的数字（如日期 2024.12.25）放在一起，
 * 收尾标点跟着前一个字，避免换行时标点孤零零跑到下一行。
 * 这是一层排版保护，不会改变文字内容。
 */
export function tokenizeForTypewriter(text: string): string[] {
  const chars = Array.from(text);
  const tokens: string[] = [];
  let index = 0;

  while (index < chars.length) {
    const char = chars[index];

    if (CLOSING_PUNCTUATION.has(char) && tokens.length > 0) {
      tokens[tokens.length - 1] += char;
      index += 1;
      continue;
    }

    if (OPENING_PUNCTUATION.has(char)) {
      if (index + 1 < chars.length) {
        tokens.push(char + chars[index + 1]);
        index += 2;
      } else {
        tokens.push(char);
        index += 1;
      }
      continue;
    }

    if (ASCII_WORD.test(char)) {
      let end = index + 1;
      while (end < chars.length && ASCII_WORD_PART.test(chars[end])) end += 1;
      tokens.push(chars.slice(index, end).join(''));
      index = end;
      continue;
    }

    tokens.push(char);
    index += 1;
  }

  return tokens;
}

export interface TypewriterTypo {
  /** 这个字块在整封信里的全局序号 */
  index: number;
  /** 临时打错的字 */
  char: string;
}

interface TypedTextProps {
  tokens: string[];
  /** 这一段从整封信的第几个字块开始 */
  startToken: number;
  /** 整封信当前已经显示到第几个字块 */
  visibleTokens: number;
  /** 是否正在打字：用来给最后一个显示的字符画出闪烁光标 */
  typing?: boolean;
  /** 当前打错、马上要删掉重打的那个字 */
  typo?: TypewriterTypo | null;
}

/**
 * 按进度显示文字的字块。
 * 还没显示的字块也留在 DOM 里（占住原来的排版位置），
 * 所以文字打出来时整封信不会上下跳动。
 */
export function TypedText({
  tokens,
  startToken,
  visibleTokens,
  typing = false,
  typo = null,
}: TypedTextProps) {
  return (
    <>
      {tokens.map((token, index) => {
        const globalIndex = startToken + index;
        const shown = globalIndex < visibleTokens;
        const isTypo = shown && typo?.index === globalIndex;
        const isTypingHead = typing && shown && globalIndex === visibleTokens - 1;
        return (
          <span
            key={index}
            data-token-index={globalIndex}
            className={`typed-char ${shown ? 'is-shown' : ''} ${isTypo ? 'is-typo' : ''} ${
              isTypingHead ? 'is-typing-head' : ''
            }`}
          >
            {isTypo ? typo.char : token}
          </span>
        );
      })}
    </>
  );
}

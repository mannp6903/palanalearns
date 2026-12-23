// What a swipe card can be. Only keys here: all words are in src/i18n/gu.json and en.json.
// A letter is a key such as "ga" or "k-aa". A number is "d5": the figure is digit.5 and it is spoken as num.5.

export type Spot = [column: number, row: number];
export interface Option { pic?: string; key?: string; right?: boolean }
export type Card =
  | { type: 'meet'; word: string }
  | { type: 'see'; letter: string; word?: string }
  | { type: 'trace'; letter: string }
  | { type: 'memory'; letter: string }
  | { type: 'find'; letter: string; others: [string, string] }
  /** "inside": no word starts with this letter, so the question is which word has it. */
  | { type: 'choose'; letter: string; word: string; others: [string, string]; inside?: true }
  | { type: 'say'; letter: string; word: string }
  | { type: 'read'; word: string; others: [string, string] }
  | { type: 'surprise'; pic: string }
  /** Barakhadi: a letter, its sign, and what they become together. */
  | { type: 'sign'; base: string; made: string }
  /** Letters or numbers to tap and hear. */
  | { type: 'chart'; ask: string; letters: string[] }
  /** A picture and one line. Stories, Stage 0, and short English talks. */
  | { type: 'tell'; scene: string; line: string; mean?: string }
  /** A question with pictures or words to tap. When every answer is good, all have "right". */
  | { type: 'pick'; ask: string; hear?: string; show?: string; scene?: string; /** The words of a message on a phone. */ message?: string; options: Option[]; good?: string }
  /** Something to say aloud. No microphone: the child taps when done. */
  | { type: 'speak'; line: string; mean?: string; how?: 'soft' | 'loud' | 'lion'; scene?: string }
  /** Something to do away from the screen. */
  | { type: 'act'; line: string; scene: string }
  | { type: 'count'; pic: string; n: number }
  | { type: 'howmany'; pic: string; n: number; others: [number, number] }
  | { type: 'sum'; pic: string; from: number; change: number; others: [number, number] }
  /** A new English word: picture, word, and what it means. */
  | { type: 'english'; pic: string; line: string; mean: string }
  /** Tap the words of an English line in the right order. */
  | { type: 'order'; line: string; mean: string; pic: string }
  /**
   * A small program: arrows bring the animal to its goal. Places are [column, row] from 0.
   * "repeat": the arrows run again and again. "fix": the program is there already and one arrow is wrong.
   */
  | { type: 'arrows'; who: string; goal: string; from: Spot; to: Spot; blocks: Spot[]; mode?: 'repeat' | 'fix'; given?: string }
  /** Typing practice with the phone's own keyboard. Nothing is sent or kept, and "next" always works. */
  | { type: 'type'; line: string; mean?: string; pic: string }
  /** The end of every safety lesson: not your fault, tell an adult, call. */
  | { type: 'safe'; lines: string[]; number: '1098' | '14416' | '1930'; scene?: string };

export interface Lesson { id: string; pic: string; cards: Card[]; /** Needs a teacher or health worker as well. */ safety?: true }

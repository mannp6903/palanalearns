// The big pictures of stories and Stage 0: a background, and our own small pictures placed on it.
// Each piece: picture, left, top, size, and "flip" to look the other way. The picture is 320 wide and 200 high.
export type Piece = [pic: string, x: number, y: number, size: number, flip?: 'flip'];
export interface SceneArt { bg: string; on: Piece[] }

export const SCENES: Record<string, SceneArt> = {
  // Stage 0
  asking: { bg: 'bg-school', on: [['s-kid', 40, 60, 126], ['s-bubbleQ', 108, 4, 74], ['s-teach', 176, 52, 136]] },
  science: { bg: 'bg-room', on: [['s-science', 60, 42, 140], ['s-lens', 158, 74, 72], ['s-bubbleQ', 128, 2, 78], ['i-lab', 238, 100, 58]] },
  helping: { bg: 'bg-home', on: [['s-kid2Up', 96, 70, 118], ['s-big', 176, 54, 136]] },
  towerFell: { bg: 'bg-room', on: [['s-blocks', 128, 78, 112], ['s-kid', 30, 60, 126]] },
  towerUp: { bg: 'bg-room', on: [['tower', 156, 62, 122], ['s-kidUp', 40, 56, 128]] },
  climb: { bg: 'bg-plain', on: [['s-hill', 120, 22, 176], ['s-kidWalk', 74, 88, 98]] },
  oneleg: { bg: 'bg-plain', on: [['s-kidOne', 34, 48, 136], ['s-kid2Up', 164, 48, 136]] },
  kidHappy: { bg: 'bg-plain', on: [['s-kidUp', 94, 44, 140], ['s-heart', 214, 34, 58]] },
  stop: { bg: 'bg-plain', on: [['s-kidStop', 60, 42, 144], ['stop', 196, 40, 88]] },
  telling: { bg: 'bg-home', on: [['s-kidSay', 84, 72, 116], ['s-bubbleOk', 128, 20, 66], ['s-big', 178, 52, 138]] },
  secret: { bg: 'bg-plain', on: [['s-gift', 34, 96, 72], ['s-kidSad', 98, 60, 122], ['s-bubbleOk', 188, 4, 62], ['s-big2', 198, 44, 142]] },
  phoneMask: { bg: 'bg-room', on: [['s-phoneQ', 176, 34, 142], ['s-kid2', 34, 54, 132]] },
  phoneAsk: { bg: 'bg-room', on: [['s-phoneCam', 176, 34, 142], ['s-kidStop', 30, 54, 132]] },
  phoneCode: { bg: 'bg-room', on: [['s-phoneCode', 176, 34, 142], ['s-kid2', 34, 54, 132]] },
  meeting: { bg: 'bg-plain', on: [['s-kidStop', 24, 54, 132], ['s-phoneQ', 208, 74, 88], ['i-no', 156, 24, 60]] },
  teasing: { bg: 'bg-school', on: [['s-kidSad', 18, 58, 128], ['s-rude', 120, 52, 136], ['s-bubbleBad', 70, 2, 66]] },
  kidSad: { bg: 'bg-rain', on: [['s-kidSad', 98, 58, 130]] },
  breathe: { bg: 'bg-plain', on: [['s-kidBreathe', 92, 48, 138], ['i-wind', 214, 62, 76]] },
  // Things to do
  counting: { bg: 'bg-room', on: [['s-kid2', 34, 54, 132], ['s-spoons', 172, 78, 108]] },
  fingers: { bg: 'bg-plain', on: [['s-kidUp', 34, 52, 134], ['stop', 176, 46, 118]] },
  steps: { bg: 'bg-field', on: [['s-kidWalk', 40, 44, 128], ['s-step', 164, 80, 120]] },
  stones: { bg: 'bg-plain', on: [['s-kid', 30, 52, 134], ['s-stones', 162, 62, 130]] },
  beans: { bg: 'bg-room', on: [['s-kid2', 12, 50, 132], ['s-beans', 132, 42, 176]] },
  explaining: { bg: 'bg-home', on: [['s-kidUp', 92, 72, 116], ['s-big', 176, 54, 136]] },
  reading: { bg: 'bg-home', on: [['reads', 100, 68, 122], ['s-big', 194, 54, 136]] },
  // Stories
  'story1-1': { bg: 'bg-lake', on: [['s-hathi', 30, 40, 118], ['dado', 166, 92, 46]] },
  'story1-2': { bg: 'bg-lake', on: [['s-splash', 146, 96, 72], ['dado', 158, 126, 46], ['s-hathi', 12, 40, 110]] },
  'story1-3': { bg: 'bg-lake', on: [['s-hathi', 14, 42, 112], ['batak', 146, 74, 76, 'flip'], ['s-bubbleHi', 196, 20, 76], ['dado', 244, 134, 42]] },
  'story1-4': { bg: 'bg-lake', on: [['s-hathi', 10, 42, 112], ['batak', 134, 92, 84, 'flip'], ['dado', 112, 124, 44]] },
  'story1-5': { bg: 'bg-field', on: [['s-hathi', 28, 60, 122], ['batak', 212, 90, 82, 'flip'], ['dado', 156, 40, 46]] },
  'story2-1': { bg: 'bg-school', on: [['kachbo', 60, 104, 84]] },
  'story2-2': { bg: 'bg-field', on: [['s-step', 10, 112, 92], ['kachbo', 110, 92, 92], ['i-clock', 226, 26, 50]] },
  'story2-3': { bg: 'bg-rain', on: [['kachbo', 116, 98, 92]] },
  'story2-4': { bg: 'bg-rain', on: [['kachbo', 66, 104, 88], ['chhatri', 158, 32, 74], ['s-biladi', 196, 68, 118]] },
  'story2-5': { bg: 'bg-school', on: [['s-biladi', 104, 72, 112], ['kachbo', 30, 104, 84], ['chhatri', 66, 48, 70]] },
  'story3-1': { bg: 'bg-field', on: [['s-vandro', 40, 54, 126], ['s-melon', 166, 74, 112]] },
  'story3-2': { bg: 'bg-field', on: [['s-vandro', 34, 58, 122], ['s-melon', 132, 74, 112], ['s-up', 252, 78, 50]] },
  'story3-3': { bg: 'bg-field', on: [['s-hathi', 2, 46, 112], ['saslu', 92, 98, 72], ['s-vandro', 210, 62, 110], ['s-melon', 146, 88, 90]] },
  'story3-4': { bg: 'bg-field', on: [['s-hathi', 8, 62, 116], ['saslu', 124, 116, 70], ['s-vandro', 196, 74, 112], ['s-melon', 104, 28, 104]] },
  'story3-5': { bg: 'bg-field', on: [['s-hathi', 4, 56, 116], ['tarbuch', 124, 76, 78], ['saslu', 122, 124, 66], ['s-vandro', 204, 68, 114]] },
  'story4-1': { bg: 'bg-rain', on: [['popat', 70, 78, 108], ['s-bubbleQ', 160, 34, 80]] },
  'story4-2': { bg: 'bg-rain', on: [['popat', 28, 92, 92], ['mor', 160, 68, 126], ['s-bubbleQ', 116, 22, 64]] },
  'story4-3': { bg: 'bg-school', on: [['popat', 28, 108, 78], ['mor', 96, 86, 104]] },
  'story4-4': { bg: 'bg-school', on: [['cloud', 78, 2, 68], ['popat', 14, 108, 74], ['mor', 74, 100, 88], ['s-teach', 150, 56, 138]] },
  'story4-5': { bg: 'bg-plain', on: [['popat', 60, 72, 112], ['s-bubbleQ', 156, 24, 74], ['s-bubbleHi', 216, 84, 74]] },
  // English
  hello1: { bg: 'bg-school', on: [['popat', 22, 78, 100], ['s-bubbleHi', 104, 34, 72], ['mor', 168, 70, 124]] },
  hello2: { bg: 'bg-field', on: [['s-biladi', 26, 62, 124], ['s-bubbleHi', 134, 34, 70], ['saslu', 196, 86, 96]] },
  thisCat: { bg: 'bg-room', on: [['s-kidSay', 26, 54, 134], ['s-biladi', 170, 66, 122]] },
  thisBall: { bg: 'bg-plain', on: [['s-kid2Say', 26, 52, 134], ['dado', 186, 104, 76]] },
  pointing: { bg: 'bg-room', on: [['s-kidSay', 26, 54, 134], ['tower', 176, 78, 96]] },
  likeMango: { bg: 'bg-plain', on: [['s-kidUp', 34, 50, 136], ['keri', 176, 70, 96], ['s-heart', 244, 30, 46]] },
  likeMilk: { bg: 'bg-room', on: [['s-kid2', 34, 54, 132], ['dudh', 180, 82, 90], ['s-heart', 150, 30, 44]] },
  jumping: { bg: 'bg-field', on: [['jump', 40, 34, 128], ['s-vandro', 182, 56, 126]] },
  village: { bg: 'bg-field', on: [['ghar', 34, 70, 86], ['zaad', 122, 62, 88], ['ghar', 210, 78, 78], ['s-kid', 118, 96, 98]] },
};
/** The backgrounds and pictures of the story maker. Real phones draw them on a canvas, so the list is short. */
export const TALE = {
  places: ['bg-field', 'bg-lake', 'bg-home', 'bg-school', 'bg-rain'],
  who: ['s-hathi', 's-vandro', 's-biladi', 'popat', 'kachbo', 'saslu', 'mor', 'batak'],
  things: ['dado', 'keri', 'tarbuch', 'chhatri', 'patang', 'fuggo', 'i-book', 'zaad'],
} as const;

// The picture topics of the Explore page, in the order they are shown.
export const TOPICS: [id: string, pic: string][] = [
  ['stories', 'i-story'], ['science', 'i-lab'], ['maths', 'i-math'], ['english', 'i-english'], ['computers', 'i-computer'],
  ['ai', 'robot'], ['art', 'i-song'], ['country', 'mor'], ['money', 'coin'], ['signs', 'signHands'],
];
export const EXPLORE = TOPICS.map(([id]) => id);

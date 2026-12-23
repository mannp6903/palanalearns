// "What do you love?" (SPEC section 9): the pictures, and the projects each one brings. The skills stay the same.
export interface Project { step: string; pic: string; word: string; why: string; path: string }
export interface Love { id: string; pic: string; projects: Project[]; links: string[] }
const P: Record<string, Project> = {
  kite: { step: 'kite', pic: 'patang', word: 'make.kite', why: 'make.why.game', path: 'make/kite-game/' },
  game: { step: 'game', pic: 'gameBoard', word: 'game.title', why: 'make.why.game', path: 'make/game/' },
  film: { step: 'film', pic: 'film', word: 'film.title', why: 'make.why.film', path: 'make/film/' },
  flip: { step: 'flip', pic: 'flip', word: 'paper.flip', why: 'make.why.flip', path: 'make/flip/' },
  tune: { step: 'tune', pic: 'jaltarang', word: 'paper.tune', why: 'make.why.tune', path: 'make/tune/' },
  cricket: { step: 'cricket', pic: 'cricket', word: 'bat.title', why: 'make.why.cricket', path: 'make/cricket/' },
  teach: { step: 'teach', pic: 'robot', word: 'teach.title', why: 'make.why.teach', path: 'make/teach/' },
  story: { step: 'story', pic: 'i-story', word: 'tale.title', why: 'make.why.story', path: 'make/story/' },
  toy: { step: 'toy', pic: 'heli', word: 'paper.toy', why: 'make.why.toy', path: 'make/toy/' },
  talk: { step: 'talk', pic: 'i-mouth', word: 'talk.title', why: 'make.why.film', path: 'make/talk/' },
  letter: { step: 'letter', pic: 'letter', word: 'post.title', why: 'make.why.letter', path: 'make/letter/' },
  plan: { step: 'plan', pic: 'plan', word: 'future.title', why: 'make.why.plan', path: 'make/plan/' },
};
/** Every project, for the Make page. */
export const PROJECTS: Project[] = Object.values(P);
export const LOVES: Love[] = [
  { id: 'games', pic: 'gameBoard', projects: [P.kite, P.game], links: ['scratch'] },
  { id: 'videos', pic: 'film', projects: [P.film], links: [] },
  { id: 'drawing', pic: 'i-pencil', projects: [P.flip], links: ['scratchjr'] },
  { id: 'music', pic: 'i-song', projects: [P.tune], links: ['chrome-music-lab'] },
  { id: 'cricket', pic: 'cricket', projects: [P.cricket], links: [] },
  { id: 'animals', pic: 'haran', projects: [P.teach], links: ['teachable-machine'] },
  { id: 'stories', pic: 'telling', projects: [P.story], links: [] },
  { id: 'machines', pic: 'gears', projects: [P.toy], links: ['arvind-gupta-toys-from-trash'] },
];

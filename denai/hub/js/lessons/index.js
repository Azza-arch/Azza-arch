// Interactive lessons (#/belajar/<chapter>/<subtopic>): one card at a time, built on the verified note content.
// Design (owner, Dec 2026, from the learning research in the hub docs):
//   * a challenge before the explanation (problem first, then teach);
//   * short idea + the note's own interactive visual + an immediate check on every learning card;
//   * a full worked example, then a faded one (the learner writes the last step);
//   * a short mixed quiz with feedback written for the common mistakes, then the existing 5-question practice set.
// A lesson only says WHICH note sections, visuals and examples to show and adds the checks; the explanation text, the
// visuals and the worked examples stay in the notes file, so the lesson never drifts from the verified content.
// Register a lesson here; subtopics without one keep the plain note.
const LOADERS = {
  't4-1/1.1': () => import('./t4-1.js').then((m) => m.L1_1),
  't4-1/1.2': () => import('./t4-1.js').then((m) => m.L1_2),
  't4-1/1.3': () => import('./t4-1.js').then((m) => m.L1_3),
  't4-2/2.1': () => import('./t4-2.js').then((m) => m.L2_1),
  't4-2/2.2': () => import('./t4-2.js').then((m) => m.L2_2),
  't4-2/2.3': () => import('./t4-2.js').then((m) => m.L2_3),
  't4-3/3.1': () => import('./t4-3.js').then((m) => m.L3_1),
  't4-3/3.2': () => import('./t4-3.js').then((m) => m.L3_2),
  't4-4/4.1': () => import('./t4-4.js').then((m) => m.L4_1),
  't4-4/4.2': () => import('./t4-4.js').then((m) => m.L4_2),
  't4-4/4.3': () => import('./t4-4.js').then((m) => m.L4_3),
  't4-4/4.4': () => import('./t4-4.js').then((m) => m.L4_4),
  't4-5/5.1': () => import('./t4-5.js').then((m) => m.L5_1),
  't4-5/5.2': () => import('./t4-5.js').then((m) => m.L5_2),
  't4-6/6.1': () => import('./t4-6.js').then((m) => m.L6_1),
  't4-6/6.2': () => import('./t4-6.js').then((m) => m.L6_2),
  't4-6/6.3': () => import('./t4-6.js').then((m) => m.L6_3),
  't4-7/7.1': () => import('./t4-7.js').then((m) => m.L7_1),
  't4-7/7.2': () => import('./t4-7.js').then((m) => m.L7_2),
  't4-7/7.3': () => import('./t4-7.js').then((m) => m.L7_3),
  't4-7/7.4': () => import('./t4-7.js').then((m) => m.L7_4),
  't5-6/6.1': () => import('./t5-6.js').then((m) => m.L6_1),
  't5-6/6.2': () => import('./t5-6.js').then((m) => m.L6_2),
  't5-6/6.3': () => import('./t5-6.js').then((m) => m.L6_3),
  't5-6/6.4': () => import('./t5-6.js').then((m) => m.L6_4),
  't5-6/6.5': () => import('./t5-6.js').then((m) => m.L6_5),
  't5-6/6.6': () => import('./t5-6.js').then((m) => m.L6_6),
};

export const hasLesson = (ch, sub) => Object.hasOwn(LOADERS, `${ch}/${sub}`);
export const lessonHref = (ch, sub) => `#/belajar/${ch}/${sub}`;
export const loadLesson = (ch, sub) => (hasLesson(ch, sub) ? LOADERS[`${ch}/${sub}`]() : Promise.resolve(null));

/* Homepage copy and navigation — the front door reads from here. */

export const home = {
  greeting: "hey, i'm sandarva.",
  voiceAbove: [
    "and this is where i put what i've made, what i've read, and occasionally what i'm thinking about.",
  ],
  voiceBelow: [
    'i love making things for people. things that are really useful to people, in a way that gives them insanely wonderful experience.',
    "i'm mostly a product guy.",
  ],
  /* Readings shelf: how many books sit beside the current one (archive/home previews). */
  shelf: 10,
  touchLabel: 'Two hands reaching toward each other, drawn in dots. When they touch, the point of contact opens into a portrait.',
  touchHints: {
    hands: 'move through them · press and hold to let them touch',
    handsTouch: 'press and hold to let them touch',   // finger, not cursor: nothing to "move through"
    again: 'again',
  },
}
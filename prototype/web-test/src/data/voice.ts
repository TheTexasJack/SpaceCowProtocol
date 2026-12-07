/*
 * What the heroes say out loud.  Each line is one recorded take in src/audio/, in the same
 * order: the first `spawn` line is `ermess-spawn-1`, and so on.  The game shows the words in
 * the log as it plays the take.
 *
 * Nathan's direction for Ermess: "no shouting, he's talking to himself."  His two lines are the
 * first two under `respawn`; the rest are Claudia's, in that vein, and his to cut.
 */
export interface VoiceLines {
  /** Stepping out of the tube at the start of a run. */
  spawn: string[];
  /** Stepping out of the tube again, as a clone, after a death. */
  respawn: string[];
}

export const VOICE: Record<string, VoiceLines> = {
  ermess: {
    spawn: [
      "Alright.  Let's get to work.",
      'Another day, another derelict.',
      'Knees still work.  Good enough.',
      'Quiet.  Never trust quiet.',
      'Find the cow.  Go home.  Simple.',
      'Smells like rust and trouble.',
      'Huh.  Seen worse.',
    ],
    respawn: [
      "Well, that wasn't good.",
      'Hmmm.  Not again.',
      "That's gonna itch for a week.",
      'New body.  Same bad knees.',
      "Okay.  Let's not do that twice.",
      "I'm getting too old to die this much.",
      'Huh.  Thought I had him.',
      'Nobody saw that.  Good.',
    ],
  },
};

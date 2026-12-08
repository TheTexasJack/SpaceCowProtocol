# Parked audio

Sound that is finished enough to use and is NOT in the build.  Nothing here is fetched by a player: the build only takes files from `src/audio/`.  To bring a piece in, move its two files to `src/audio/` and name it in the code.

## psion/

Three four minute pieces for the Grey psions.  Nathan: "For our psions I'm interested in testing our same easy edm style, but leaning to witch house edm with a therramin."  And, after hearing them: "These are good.  They all have similar vibes so let's use them.  We'll save them for higher levels when we introduce the gray psions."

| File | What it is | Tempo | Strongest notes | Bass share before | After |
| --- | --- | --- | --- | --- | --- |
| `psion-theremin` | An easy slow groove with a theremin singing over it | 120 | E, B, G (E minor) | 60% | 36% |
| `psion-radiophonic` | A pulsing bass figure with a swooping, sliding tone on top | 120 | E, G, D sharp | 55% | 32% |
| `psion-seance` | The darkest: organ chords, a ghost choir pad, two theremins | 120 | E, C, B, G (E minor) | 66% | 49% |

Each has the same treatment as the exploring pieces: nothing under 38 Hz, 6 dB off everything under 110 Hz, then set to -22 LUFS.  "Bass share" is how much of the sound's energy sits between 40 and 100 Hz, measured by script.  Nobody on the build side has heard them; Seance is still half bass and is the one to check on small speakers.

Where they play (a psion level, a psion room, while a psion is in sight) is not decided.

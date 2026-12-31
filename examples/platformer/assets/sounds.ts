import type { PCSoundModule } from "../../../palmcup/audio";

export const hello: PCSoundModule = [
  "sawtooth",
  1.0,
  0.05,
  0.0,
  0.1,
  [
    [60, 0.0, 0.1],
    [74, 0.1, 0.2],
    [76, 0.2, 0.3],
    [79, 0.3, 0.4],
    [80, 0.4, 0.5],
    [82, 0.5, 1.0, 60],
  ],
];

export const alarm: PCSoundModule = ["sawtooth", 0.1, 0.02, 0.0, 0.0, [[55, 0.0, 0.1]]];

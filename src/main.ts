// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { PC_Init, PC_Canvas, PC_Entity, PC_TileMap } from "./palmcup";
import { PC_SoundBank, PC_Note } from "./palmcup/audio";
import { key_held, key_pressed } from "./palmcup/input";

// User defined game art and entity/map config:
const playerSprite = `
........00000000........
.......0999999990......
......088889988880......
.....09300399300390.....
.....09300399300390.....
.....09933999933990.....
....0099988888899900....
....0999033333309990....
.....09998888889990.....
.....08999888899980.....
......089999999980....
.....08889999998880....
....0998880000888990...
....0899988888899990..
....0999999999999990.
.....00000000000000...
`;

// TODO make an extension that colors the numbers by the palette
// TODO: add a way to fill with solid color instead of tile
const mapTemplate = `
0000000000000000000000000000000000000000
0000011101110100010001011010101110000000
0000010101010100011011010010101020000000
0000022002220200020102020020202200000000
0000020002020200020002020020202000000000
0000020002020222020002022022202000000000
0000000000000000000000000000000000000000
0000000000000000000000000000000000000000
0000000000000000000000000000000000000000
0000000000000000000000000000000000000000
0000000000000000000000000000000000000000
0000000000000000000000000001100000000000
0000000000000000000000000011100000000000
0000000000000000000000000111100000000000
0000000000000000000000001111100000000000
0000000000000000000000011111100000000000
0000000000000000000000111111100000000000
0000000000000000000001111111100000000000
0000000000000000000011111111100000000000
0000000000000000000111111111100000222222
0000000000000000022111111111100000211111
0000000000000000222111111111100000211111
0000000000000002222111111111100000211111
0000000000000022222111111111100000211111
1111111111111112211111111111110000211111
1111111111111112111111111111110000000111
1111111111111111111111111111110000000011
1111111111111111111111111111111000000001
1111111111111111111111111111111100000001
1111111111111111111111111111111111000001
1111111111111111111111111111111111110001
1111111111111111111111111111111111111111
`;

const myTileset = [
  `
  DDDDDDDD 
  DDDDDDDD  
  DDDDDDDD  
  DDDDDDDD
  DDDDDDDD
  DDDDDDDD
  DDDDDDDD    
  DDDDDDDD    
  `,
  `
  9999999-
  78888880
  78888880
  78888880
  78888880
  78888880
  78888880
  00000000
  `,
  `
  7777777-
  79999990
  79999990
  79999990
  79999990
  79999990
  79999990
  00000000
  `,
];

const map = PC_TileMap({
  tile_size: 8,
  tile_set: myTileset,
  map_template: mapTemplate,
});

const player = PC_Entity({
  template: playerSprite,
  spawn_point: map.grid_coords(22, 2),
  kinetic: {
    speed: 400,
    wallbound: true,
  },
});

const sounds = await PC_SoundBank({
  tick: {
    wave: "sawtooth",
    length: 1.0,
    gain: 0.05,
    attack: 0.0,
    decay: 0.1,
    notes: [
      PC_Note(60, 0.0, 0.1),
      PC_Note(74, 0.1, 0.2),
      PC_Note(76, 0.2, 0.3),
      PC_Note(79, 0.3, 0.4),
      PC_Note(80, 0.4, 0.5),
      PC_Note(82, 0.5, 1.0, 60),
    ],
  },

  walk: {
    wave: [0, 1, 2, 3, 4],
    length: 0.01,
    gain: 0.02,
    attack: 0.0,
    decay: 0.01,
    notes: [PC_Note(60, 0.0, 0.01, 100)],
  },
});

let time = 0;
// the heart of the engine:
PC_Init({
  update: (dt: number) => {
    let dx = 0;
    let dy = 0;

    if (key_held("right")) dx += 1;
    if (key_held("left")) dx -= 1;
    if (key_held("up")) dy -= 1;
    if (key_held("down")) dy += 1;

    if (key_pressed("space")) {
      sounds.play("tick");
    }
    if (key_pressed("up") || key_pressed("down") || key_pressed("left") || key_pressed("right")) {
      sounds.play("walk");
    }
    if (dx !== 0 || dy !== 0) {
      player.move(dt, dx, dy);
    }
    time += dt;
  },

  draw: () => {
    PC_Canvas.clear(0);
    map.draw();
    const s = Math.sin(time * 2) * 6;
    for (let i = 0; i < 16; i++) {
      PC_Canvas.draw_rect((80 - i / 2) | 0, (100 + s * i) | 0, 16 + i, 16 + i, i);
    }
    player.draw();
  },
});

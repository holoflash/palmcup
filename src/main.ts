// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { Palmcup, PC_Entity, PC_Screen } from "./palmcup";
import { PC_Vec2 } from "./palmcup/vec2";

const width = 200;
const height = 200;

const controlledEntity = PC_Entity.controlled({
  moveable: true,
  start_pos: PC_Vec2.zero(),
  sprite: [
    [0, 0, 0, 3, 3, 0, 0, 0],
    [0, 0, 0, 4, 4, 0, 0, 0],
    [0, 0, 1, 3, 3, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 5, 5, 5, 5, 1, 0],
    [0, 1, 5, 5, 5, 5, 1, 0],
    [0, 0, 5, 0, 0, 5, 0, 0],
    [0, 0, 5, 0, 0, 5, 0, 0],
  ],
});

const staticEntity = PC_Entity.static({
  start_pos: PC_Vec2.new(100, 100),
  sprite: [
    // TODO: Seriously, this is NOT a fun way to draw sprites
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 4, 4, 4, 4, 1, 1],
    [1, 1, 4, 4, 4, 4, 1, 1],
    [1, 1, 4, 4, 4, 4, 1, 1],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
  ],
});

// ### User defined callback ###
function update(dt: number) {
  staticEntity.pos.x += 1 * dt;
  controlledEntity.control();
}

// ### User defined callback ###
function draw() {
  PC_Screen.clear(0);
  controlledEntity.draw();
  staticEntity.draw();
}

Palmcup({
  width,
  height,
  update,
  draw,
});

console.log("controlledEntity", controlledEntity.id);
console.log("staticEntity", staticEntity.id);

controlledEntity.advertise("touched the wall"); // tell the mailbox you'll be emitting this event
// const PC_Mailbox = {
//   "touched the wall": { emiters: [ 0 ], subscribers [ ] }
// };

// throw, or ignore if message is not already registered?
staticEntity.subscribe("touched the wall", () => {
  /* callback to fire when the message arrives */
});
// const PC_Mailbox = {
//   "touched the wall": { emiters: [ 0 ], subscribers [ 1 ] }
// };

if (controlledEntity.pos.x >= width) {
  controlledEntity.send("touch the wall");
}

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

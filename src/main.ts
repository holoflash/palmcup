import { Palmcup, PCE_Entity, PCE_Screen } from "./palmcup";
import { PCE_Vec2 } from "./palmcup/vec2";

// ******* This file is for trying out the engine. ********

const width = 320;
const height = 180;

// ******** Stuff like this can later live in an examples folder. *********

const palmee = PCE_Entity.player({
  moveable: true,
  start_pos: PCE_Vec2.zero(),
  sprite: [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 0, 1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
  ],
});

// TODO an "un-movable" entity should not be a "player"
const cuppy = PCE_Entity.player({
  start_pos: PCE_Vec2.new(width / 2, height / 2),
  sprite: [
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 0],
    [1, 1, 0, 1, 1, 0, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
    [0, 1, 0, 0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1, 1, 0, 0],
    [0, 0, 0, 1, 1, 0, 0, 0],
  ],
});

// ### User defined callback ###
function update(dt: number) {
  palmee.pos.x += 10 * dt;
  palmee.move();
}

// ### User defined callback ###
function draw() {
  PCE_Screen.clear(0);
  palmee.draw();
  cuppy.draw();
}

Palmcup({
  width,
  height,
  update,
  draw,
});

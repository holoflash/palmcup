// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { PC_Engine, PC_Entity, PC_Screen } from "./palmcup";
import { PC_Vec2 } from "./palmcup/vec2";

const width = 200;
const height = 200;

const controlledEntity = PC_Entity.create({
  moveable: true,
  speed: 200,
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

const staticEntity = PC_Entity.create({
  start_pos: PC_Vec2.new(0, 100),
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

let messageTransmitted = false;

// Maxed out usage example:
// from_id is the sender id
// [from_ids] allows to filter senders
controlledEntity.receive(
  "I win!",
  (fromId) => {
    console.log("Entity:", fromId, "says - I Won!");
  },
  [staticEntity.id],
);

PC_Engine.init({
  width,
  height,
  update: (dt: number) => {
    staticEntity.pos.x += 100 * dt;
    controlledEntity.control(dt);

    if (!messageTransmitted && staticEntity.pos.x >= width - 8) {
      staticEntity.send("I win!", [controlledEntity.id]);
      messageTransmitted = true;
    }
  },
  draw: () => {
    PC_Screen.clear(0);
    controlledEntity.draw();
    staticEntity.draw();
  },
});

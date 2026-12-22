// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { PC_Engine, PC_Entity, PC_Screen } from "./palmcup";
import { PC_Vec2 } from "./palmcup/vec2";

// TODO: Allow registering user defined names for entities?
const player = PC_Entity.create({
  kinetic: { entity: "player", speed: 200, clamp_to_bounds: true },
  start_pos: PC_Vec2.zero(),
  sprite: [
    [-1, -1, -1, 3, 3, -1, -1, -1],
    [-1, -1, -1, 4, 4, -1, -1, -1],
    [-1, -1, 8, 3, 3, 8, -1, -1],
    [-1, 8, 8, 8, 8, 8, 8, -1],
    [-1, 8, 12, 12, 12, 12, 8, -1],
    [-1, 8, 12, 12, 12, 12, 8, -1],
    [-1, -1, 12, -1, -1, 12, -1, -1],
    [-1, -1, 12, -1, -1, 12, -1, -1],
  ],
});

const enemy = PC_Entity.create({
  start_pos: PC_Vec2.new(-1, 100),
  sprite: [
    // TODO: Seriously, this is NOT a fun way to draw sprites
    // Need to come up with something that makes it feeel like drawing and that allows to visualize the sprite
    [-1, -1, 2, 2, 2, 2, -1, -1],
    [-1, 2, 2, 2, 2, 2, 2, -1],
    [2, 2, 4, 4, 4, 4, 2, 1],
    [2, 2, 4, 4, 4, 4, 2, 1],
    [2, 2, 4, 4, 4, 4, 2, 1],
    [-1, 2, -1, -1, -1, -1, 2, -1],
    [-1, -1, 2, 2, 2, 2, -1, -1],
    [-1, -1, -1, 2, 2, -1, -1, -1],
  ],
});

let messageTransmitted = false;

// Maxed out usage example:
// from_id is the sender id
// [from_ids] allows to filter senders
player.receive({
  // To enable type safety and reduce errors, messages should be registered during init
  // and not freely written on call/respond sites.
  message: "I win!",
  on_received: (fromId) => {
    console.log(`Entity: ${fromId} says - "I Won!"`);
    messageTransmitted = true;
  },
  from_ids: [enemy.id],
});

PC_Engine.init({
  update: (dt: number) => {
    enemy.pos.x += 100 * dt;
    player.move(dt);

    if (!messageTransmitted && enemy.pos.x >= PC_Screen.WIDTH - 8) {
      enemy.send({ message: "I win!", to_ids: [player.id] });
    }
  },
  draw: () => {
    PC_Screen.clear(0);
    // *** palette ***
    for (let w = 0; w < PC_Screen.WIDTH; w++) {
      for (let c = 0; c < 16; c++) {
        PC_Screen.pixel(c, w, c);
      }
    }
    player.draw();
    enemy.draw();
  },
});

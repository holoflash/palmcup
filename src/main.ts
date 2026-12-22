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

const enemy = PC_Entity.create({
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
    player.draw();
    enemy.draw();
    // *** pixels ***
    for (let v_line = 0; v_line < 4; v_line++) {
      PC_Screen.pixel({ color: 4, x: 100, y: 100 + v_line });
    }
    // TODO: Maybe not ALL user functions need to take params in objects
    PC_Screen.pixel({ color: 4, x: 101, y: 100 });
    PC_Screen.pixel({ color: 4, x: 102, y: 100 });
    PC_Screen.pixel({ color: 4, x: 103, y: 100 });
    PC_Screen.pixel({ color: 4, x: 103, y: 101 });
    PC_Screen.pixel({ color: 4, x: 101, y: 102 });
    PC_Screen.pixel({ color: 4, x: 102, y: 102 });
    //******************************** */
  },
});

// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { PC_Engine, PC_Entity, PC_Screen } from "./palmcup";
import { PC_Vec2 } from "./palmcup/vec2";

// TODO: Allow registering user defined names for entities?
const player = PC_Entity.create({
  state: { flags: { alive: true } },
  kinetic: { entity: "player", speed: 200, clamp_to_bounds: true },
  spawn_point: PC_Vec2.zero(),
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
  spawn_point: PC_Vec2.new(-1, 100),
  sprite: [
    // TODO: Seriously, this is NOT a fun way to draw sprites
    // Need to come up with something that makes it feeel like drawing
    // an allows to visualize the sprite better in code
    [15, 15, 15, 15, 15, 15, 15],
    [-1, 15, 13, 12, 11, 10, 9, 15],
    [-1, -1, 15, 3, 4, 5, 6, 7, 8, 9, 15, 15],
    [-1, -1, -1, 15, 11, 10, 9, 8, 7, 6, 5, 15, 15],
    [-1, -1, -1, -1, 15, 5, 6, 7, 8, 9, 10, 11, 12, 15],
    [-1, -1, -1, -1, 15, 10, 9, 8, 7, 6, 5, 4, 3, 15, 15, 15],
    [-1, -1, -1, 15, 4, 5, 6, 7, 8, 9, 10, 11, 11, 15],
    [-1, -1, 15, 12, 11, 10, 9, 8, 7, 6, 5, 15],
    [-1, 15, 15, 3, 4, 5, 6, 7, 8, 9, 15, 15],
    [15, 15, 15, 15, 15, 15, 15, 15],
  ],
});

player.receive_message({
  // To enable type safety and reduce errors, messages should be registered during init
  // and not freely written at call/respond sites.
  // Same goes for the flag/count names!
  message: "I win!",
  on_received: (fromId) => {
    console.log(`Entity: ${fromId} says - "I Won!"`);
    player.set_flag("alive", false);
  },
  from_ids: [enemy.id],
});

// TODO: move entity creation into the init function!
// Will avoid some potential timing bugs and make the engine feel more self-contained.
PC_Engine.init({
  update: (dt: number) => {
    if (player.get_flag("alive")) {
      enemy.position.x += 100 * dt;
      player.move(dt);
    }

    if (player.get_flag("alive") && enemy.position.x >= PC_Screen.WIDTH - 16) {
      enemy.send_message({ message: "I win!", to_ids: [player.id] });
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
    enemy.draw();
    player.draw();
  },
});

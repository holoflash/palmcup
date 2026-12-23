// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { PC_Init, PC_Mail, PC_Screen, PC_Vec2 } from "./palmcup";

const playerSprite = [
  [-1, -1, -1, 3, 3, -1, -1, -1],
  [-1, -1, -1, 4, 4, -1, -1, -1],
  [-1, -1, 8, 3, 3, 8, -1, -1],
  [-1, 8, 8, 8, 8, 8, 8, -1],
  [-1, 8, 12, 12, 12, 12, 8, -1],
  [-1, 8, 12, 12, 12, 12, 8, -1],
  [-1, -1, 12, -1, -1, 12, -1, -1],
  [-1, -1, 12, -1, -1, 12, -1, -1],
];

const enemySprite = [
  // TODO: Seriously, this is NOT a fun way to draw sprites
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
];

PC_Init((entity) => {
  const player = entity({
    state: { flags: { alive: true } },
    kinetic: { entity: "player", speed: 200, wallbound: true },
    spawn_point: PC_Vec2.zero(),
    sprite: playerSprite,
  });

  const enemy = entity({
    spawn_point: PC_Vec2.new(-1, 100),
    sprite: enemySprite,
  });

  PC_Mail.subscribe(player, {
    message: "I win!",
    on_received: (sender) => {
      console.log(`Entity: ${sender.id} says - "I Won!"`);
      console.log(`Sender coordinates: x:${sender.position.x | 0}; y: ${sender.position.y}`);

      player.set_flag("alive", false);
      // unsubscribe not really needed here due to condition in update()
      PC_Mail.unsubscribe(player, "I win!");
      // Will be used when multiple subscribers exist and need to unsubscribe individually
    },
  });

  return {
    update: (dt: number) => {
      if (player.get_flag("alive")) {
        enemy.position.x += 100 * dt;
        player.move(dt);
      }

      const enemyWon = enemy.position.x >= PC_Screen.WIDTH - 16;
      if (player.get_flag("alive") && enemyWon) {
        PC_Mail.send(enemy, { message: "I win!", to_ids: [player.id] });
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
  };
});

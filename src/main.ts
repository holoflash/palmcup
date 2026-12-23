// **********************************************************
// ** This file is for trying out the engine ****************
// ** Stuff like this can later live in an examples folder **
// **********************************************************

import { PC_Init, PC_Mail, PC_Screen, PC_Vec2 } from "./palmcup";

// Well, not gonna lie, this is not bad for a sprite format!
// It kinda does feel like drawing now
// No-one says it has to be numbers easier.
// depending on the palette, there may be a letter/symbol that nicely represents each color
const playerSprite = `
-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-.
4-----------------------------------4.
---FFF--EE--D---CC-CC--BB-A--A--999--.
4-F--F-E--E-D---C-C-C-B---A--A-9--9-4.
--FFF--EEEE-D---C---C-B---A--A-999---.
4-F----E--E-DDD-C---C--BB--AA--9----4.
-------------------------------------.
4----------------77-----5-----------4.
-----------8-8--7--7----5------------.
4-----------8----77--6--5-----------4.
-------------------------------------.
-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-4-.
`;

const enemySprite = `
--7777--.
-747747-.
74044047.
77488477.
--8888--.
-77--77-.
-7----7-.
77----77.
`;

PC_Init((entity) => {
  const player = entity({
    state: { flags: { alive: true } },
    kinetic: { entity: "player", speed: 200, wallbound: true },
    spawn_point: PC_Vec2.zero(),
    sprite: playerSprite,
    // TODO: don't make the user say this
    // it's already present in the sprite
    height: 12,
    width: 37,
  });

  const enemy = entity({
    spawn_point: PC_Vec2.new(-1, 100),
    sprite: enemySprite,
    height: 8,
    width: 8,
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

      const enemyWon = enemy.position.x >= PC_Screen.WIDTH - 8;
      if (player.get_flag("alive") && enemyWon) {
        PC_Mail.send(enemy, { message: "I win!", to_ids: [player.id] });
      }
    },

    draw: () => {
      PC_Screen.clear(0);
      enemy.draw();
      player.draw();
    },
  };
});

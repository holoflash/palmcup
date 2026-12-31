import { PC_Entity, PC_Init, PC_Canvas } from "../../palmcup/engine";
import { PC_SoundBank } from "../../palmcup/audio";
import { key_pressed, key_held } from "../../palmcup/input";
import { platformer_map, platformer_player_sprite, platformer_tileset } from "../assets/sprites";
import { alarm, hello } from "../assets/sounds";

// *****************************
// BASIC PLATFORMER GAME EXAMPLE
// *****************************

const sounds = await PC_SoundBank({ hello, alarm });

const player = PC_Entity({
  template: platformer_player_sprite,
  spawn_point: { x: 8, y: 176 },
  kinetic: {
    speed: 400,
    solid: true,
  },
});

PC_Init((create_world, create_camera) => {
  const world = create_world({
    tile_size: 8,
    map_template: platformer_map,
    tiles: platformer_tileset,
    // collidable_tiles: new Set([1, 2]),
  });

  const camera = create_camera({
    sw: 240,
    sh: 200,
    sx: player.pos.x,
    sy: player.pos.y,
  });

  sounds.play("hello");

  return {
    update: (dt: number) => {
      if (key_pressed("space")) {
        // JUMP!
      }

      let dx = 0;
      let dy = 0;

      if (key_held("right")) dx += 1;
      if (key_held("left")) dx -= 1;
      if (key_held("up")) dy -= 1;
      if (key_held("down")) dy += 1;

      if (dx !== 0 || dy !== 0) {
        player.move(dt, dx, dy, world);
      }

      camera.follow(player);
    },

    draw: () => {
      PC_Canvas.clear(0);
      world.draw();
      player.draw();
    },
  };
});

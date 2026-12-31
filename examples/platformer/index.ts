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
  spawn_point: { x: 15, y: 176 },
  kinetic: { world_bound: true },
});

const PLAYER_SPEED = 250;
const PLAYER_JUMP_POWER = 400;
const WORLD_GRAVITY = 900;

PC_Init((create_world, create_camera) => {
  const world = create_world({
    tile_size: 8,
    map_template: platformer_map,
    tiles: platformer_tileset,
    collidable_tiles: new Set([1, 2]),
  });

  const camera = create_camera({
    sw: 260,
    sh: 220,
    sx: player.pos.x,
    sy: player.pos.y,
  });

  sounds.play("hello");

  return {
    update: (dt: number) => {
      player.velocity.x = 0;
      const grounded = player.touching.down;

      if (key_held("left")) player.velocity.x -= grounded ? PLAYER_SPEED : PLAYER_SPEED * 0.5;
      if (key_held("right")) player.velocity.x += grounded ? PLAYER_SPEED : PLAYER_SPEED * 0.5;
      if (key_pressed("space") && grounded) player.velocity.y = -PLAYER_JUMP_POWER;

      player.velocity.y += WORLD_GRAVITY * dt;

      player.move(dt);
      camera.follow(player, { x: 0, y: -72 });
    },
    draw: () => {
      PC_Canvas.clear(0);
      world.draw();
      player.draw();
    },
  };
});

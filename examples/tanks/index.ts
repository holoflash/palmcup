import { PC_SoundBank } from "../../palmcup/audio";
import { PC_Entity, PC_Init, PC_Canvas } from "../../palmcup/engine";
import { key_held } from "../../palmcup/input";

const playerTank = `
------7-------
------7-------
------7-------
799---7----798
887---7----888
797---7----899
887-797888-888
797-7999998899
88779777898888
79779779898899
88777998898888
79787779988899
887-888888-888
798--------899
`;

const player = PC_Entity({
  template: playerTank,
  spawn_point: { x: 100, y: 100 },
  kinetic: { world_bound: true, rotate_to_movement: true },
});

// TODO: looping sound sshould be possible to toggle on/off
const sounds = await PC_SoundBank({
  moving: ["sawtooth", 1.0, 0.05, 0.0, 0.1, [[30, 0.0, 0.1]]],
});

const PLAYER_SPEED = 100;
PC_Init(() => {
  return {
    update: (dt: number) => {
      player.velocity.x = 0;
      player.velocity.y = 0;

      // TODO: sprite rotation based on direction!!
      // AND allow to pass directional sprites (pain in the ass with the current sprite format though)
      if (key_held("left")) player.velocity.x -= PLAYER_SPEED;
      if (key_held("right")) player.velocity.x += PLAYER_SPEED;
      if (key_held("up")) player.velocity.y -= PLAYER_SPEED;
      if (key_held("down")) player.velocity.y += PLAYER_SPEED;

      player.move(dt);
      if (player.velocity.x !== 0 || player.velocity.y !== 0) {
        sounds.play("moving");
      }
    },
    draw: () => {
      PC_Canvas.clear(0);
      player.draw();
    },
  };
});

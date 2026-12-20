import { clear, player, palmcup, state, pixel, Vec2_ZERO } from "./palmcup";

// This file is for trying out the engine.
// Stuff like this can later live in an examples folder.

const palmee = player({
  moveable: true,
  startPos: Vec2_ZERO(),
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

const game_state = state({
  playerDead: false,
  playerScore: 0,
});

// Feels somewhat awkward
// Maybe state should be an optional "player" attachment.
palmcup({
  width: 300,
  height: 250,
  update() {
    palmee.move();
    if (palmee.pos.y < 120) {
      game_state.playerScore++;
    } else if (!game_state.playerDead) {
      game_state.playerDead = true;
      console.log("DEAD");
    }
  },
  draw() {
    clear(0);
    for (let i = 0; i < game_state.playerScore; i++) {
      pixel(2, 0 + i, 1);
    }
    palmee.draw();
  },
});

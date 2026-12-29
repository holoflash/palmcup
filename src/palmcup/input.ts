const BTN = {
  left: 1 << 0,
  right: 1 << 1,
  up: 1 << 2,
  down: 1 << 3,
  space: 1 << 4,
} as const;
type PCButton = keyof typeof BTN;

let g_buttons = 0;
let g_prev_buttons = 0;

export const KEYMAP: Record<string, number> = {
  // Directional
  ArrowLeft: BTN.left,
  KeyA: BTN.left,
  ArrowRight: BTN.right,
  KeyD: BTN.right,
  ArrowUp: BTN.up,
  KeyW: BTN.up,
  ArrowDown: BTN.down,
  KeyS: BTN.down,
  // Other
  Space: BTN.space,
};

export function key_held(b: PCButton): boolean {
  return (g_buttons & BTN[b]) !== 0;
}

export function key_pressed(b: PCButton): boolean {
  return (g_buttons & BTN[b]) !== 0 && (g_prev_buttons & BTN[b]) === 0;
}

export function key_released(b: PCButton): boolean {
  return (g_buttons & BTN[b]) === 0 && (g_prev_buttons & BTN[b]) !== 0;
}

export function step_input() {
  g_prev_buttons = g_buttons;
}

export function attach_listeners() {
  window.addEventListener("keydown", (e) => {
    const key_mask = KEYMAP[e.code];
    if (key_mask) {
      e.preventDefault();
      g_buttons |= key_mask;
    }
  });
  window.addEventListener("keyup", (e) => {
    const key_mask = KEYMAP[e.code];
    if (key_mask) {
      e.preventDefault();
      g_buttons &= ~key_mask;
    }
  });

  window.addEventListener("blur", () => {
    g_buttons = 0;
  });
}

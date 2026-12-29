const BTN = {
  left: 1 << 0,
  right: 1 << 1,
  up: 1 << 2,
  down: 1 << 3,
} as const;
type PCButton = keyof typeof BTN;

let g_buttons = 0;

export const KEYMAP: Record<string, number> = {
  ArrowLeft: BTN.left,
  KeyA: BTN.left,
  ArrowRight: BTN.right,
  KeyD: BTN.right,
  ArrowUp: BTN.up,
  KeyW: BTN.up,
  ArrowDown: BTN.down,
  KeyS: BTN.down,
};

export function key_pressed(b: PCButton): boolean {
  return (g_buttons & BTN[b]) !== 0;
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

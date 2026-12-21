import type { PCVec2 } from "./vec2";

type PCEngineConfig = {
  width: number;
  height: number;
  update: (dt: number) => void;
  draw: () => void;
};

type PCEntityConfig = {
  moveable?: boolean;
  start_pos?: PCVec2;
  speed?: number;
  clamp_to_bounds?: boolean;
  sprite: number[][];
};

type PCEntity = {
  id: number;
  pos: PCVec2;
  draw: () => void;
  control: (dt: number) => void;
  send: (message: string, to_ids?: number[]) => void;
  receive: (message: string, fn: (from_id: number) => void, from_ids?: number[]) => void;
};

type PCMailSlot = {
  owner_id: number;
  from_ids?: number[];
  fn: (from_id: number) => void;
};

// TODO: consider if the user should be able to provide their own palette
const PALETTE = new Uint32Array([
  0xff000000, 0xffffffff, 0xeeccaaff, 0xffeeccaa, 0xeeffaacc, 0xee55aa88,
]);
const STEP = 1 / 60;
const MAX_DT = 0.1;
const BTN = {
  left: 1 << 0,
  right: 1 << 1,
  up: 1 << 2,
  down: 1 << 3,
} as const;

type PCButton = keyof typeof BTN;

const KEYMAP: Record<string, number> = {
  ArrowLeft: BTN.left,
  KeyA: BTN.left,
  ArrowRight: BTN.right,
  KeyD: BTN.right,
  ArrowUp: BTN.up,
  KeyW: BTN.up,
  ArrowDown: BTN.down,
  KeyS: BTN.down,
};

let g_buttons = 0;
let g_width: number;
let g_height: number;
let g_canvas: HTMLCanvasElement;
let g_ctx: CanvasRenderingContext2D;
let g_image: ImageData;
let g_pixels: Uint32Array;
let g_update: (dt: number) => void;
let g_draw: () => void;
let g_last_time = performance.now();
let g_elapsed_time = 0;
let g_entity_id = 0;
const g_mailbox = new Map<string, PCMailSlot[]>();

function canvas_resize() {
  const scale = Math.max(
    1,
    Math.floor(Math.min(window.innerWidth / g_width, window.innerHeight / g_height)),
  );
  g_canvas.style.width = `${g_width * scale}px`;
  g_canvas.style.height = `${g_height * scale}px`;
}

function render(now: number) {
  const dt = Math.min((now - g_last_time) / 1000, MAX_DT);
  g_last_time = now;

  g_elapsed_time += dt;
  while (g_elapsed_time >= STEP) {
    g_update(STEP);
    g_elapsed_time -= STEP;
  }

  g_draw();
  g_ctx.putImageData(g_image, 0, 0);
  requestAnimationFrame(render);
}

// TODO: split this up into smaller pieces for readability?
export function Palmcup({ width, height, update, draw }: PCEngineConfig) {
  g_canvas = document.createElement("canvas");
  const ctx = g_canvas.getContext("2d");
  if (!ctx) throw new Error("Φ palmcup engine not initialized: No CTX Φ");
  g_ctx = ctx;
  g_width = width;
  g_height = height;
  g_canvas.width = width;
  g_canvas.height = height;
  g_canvas.style.imageRendering = "pixelated";
  g_image = g_ctx.createImageData(width, height);
  g_pixels = new Uint32Array(g_image.data.buffer);
  g_update = update;
  g_draw = draw;

  window.addEventListener("resize", canvas_resize);

  // TODO: attaching these straight to the window might not be a good idea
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

  document.body.append(g_canvas);
  canvas_resize();

  g_last_time = performance.now();
  requestAnimationFrame(render);
}

function clear_screen(color = 0) {
  g_pixels.fill(PALETTE[color]);
}

// TODO: needs a scale variable!
function sprite(pixels: number[][], x: number, y: number) {
  x = Math.floor(x);
  y = Math.floor(y);
  for (let r = 0; r < pixels.length; r++) {
    const py = y + r;
    if (py < 0 || py >= g_height) continue;
    const row = pixels[r];
    for (let c = 0; c < row.length; c++) {
      const px = x + c;
      const col = row[c];
      if (col === 0 || px < 0 || px >= g_width) continue;
      g_pixels[py * g_width + px] = PALETTE[col];
    }
  }
}

function draw_pixel(color: number, x: number, y: number) {
  x = Math.floor(x);
  y = Math.floor(y);

  if (x < 0 || x >= g_width || y < 0 || y >= g_height) return;
  g_pixels[y * g_width + x] = PALETTE[color];
}

function button(b: PCButton): boolean {
  return (g_buttons & BTN[b]) !== 0;
}

function create_entity(entity_config: PCEntityConfig): PCEntity {
  const pos: PCVec2 = {
    x: entity_config.start_pos?.x ?? 0,
    y: entity_config.start_pos?.y ?? 0,
  };
  const height = entity_config.sprite.length;
  const width = entity_config.sprite.reduce((max, row) => Math.max(max, row.length), 0);
  const id = g_entity_id++;

  return {
    id,
    pos,
    draw() {
      sprite(entity_config.sprite, pos.x, pos.y);
    },
    control(dt) {
      // TODO: it's a little awkward tying moveable and speed together like this
      // should be clear for the user that an entity needs speed to move
      // ...but doesn't need moveable for speed
      //... hmmmm
      if (!entity_config.moveable || !entity_config.speed) return;
      let dx = 0;
      let dy = 0;

      if (button("right")) dx += 1;
      if (button("left")) dx -= 1;
      if (button("down")) dy += 1;
      if (button("up")) dy -= 1;

      if (dx !== 0 && dy !== 0) {
        const inv = Math.SQRT1_2;
        dx *= inv;
        dy *= inv;
      }

      pos.x += dx * entity_config.speed * dt;
      pos.y += dy * entity_config.speed * dt;

      if (entity_config.clamp_to_bounds && g_width && g_height) {
        pos.x = Math.max(0, Math.min(Math.max(0, g_width - width), pos.x));
        pos.y = Math.max(0, Math.min(Math.max(0, g_height - height), pos.y));
      }
    },
    send(message, to_ids) {
      const slot = g_mailbox.get(message);
      if (!slot) return;
      for (let i = 0; i < slot.length; i++) {
        const entry = slot[i];
        if (to_ids && !to_ids.includes(entry.owner_id)) continue;
        if (entry.from_ids && !entry.from_ids.includes(id)) continue;
        entry.fn(id);
      }
    },
    receive(message, fn, from_ids) {
      const slot = g_mailbox.get(message) ?? [];
      slot.push({ owner_id: id, from_ids, fn });
      g_mailbox.set(message, slot);
    },
  };
}

export const PC_Entity = Object.freeze({
  create: create_entity,
});

export const PC_Screen = Object.freeze({
  clear: clear_screen,
  pixel: draw_pixel,
});

// TODO: carefully consider how and where state should live.
// function PC_State<T extends Record<string, unknown>>(initial: T): T {
//   return { ...initial };
// }

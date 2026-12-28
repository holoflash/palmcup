// ##############################################
// TYPES
// ##############################################
type PCButton = keyof typeof BTN;

type PCEngineConfig = {
  update: (dt: number) => void;
  draw: () => void;
};

type PCEntityConfig = {
  state?: object;
  sprite?: PCSpriteConfig;
};

type PCSpriteConfig = {
  template: string;
  spawn_point?: PCVec2;
  kinetic?: {
    speed: number;
    wallbound: boolean;
  };
};

type PCBaseEntity = { id: number };

type PCEntity = PCBaseEntity & {
  position: PCVec2;
  direction?: PCVec2;
  size: PCVec2;
  draw: () => void;
  move: (dt: number) => void;
};

type PCState<S> = {
  get<K extends keyof S>(key: K): S[K];
  set<K extends keyof S>(key: K, value: S[K]): void;
};

type PCMailSubscription = {
  message: string;
  on_received: (from_id: number) => void;
};

type PCSentMessage = {
  message: string;
  to_ids?: number[];
};

type PCSprite = number[][];
type PCSpriteTemplate = string;

type PCVec2 = { x: number; y: number };

type PCWorldConfig = {
  tile_size: number;
  tile_set: string[];
  map_template: string;
};

type PCWorld = {
  offset: PCVec2;
  draw: () => void;
};

// ##############################################
// GLOBALS
// ##############################################
let g_buttons = 0;
let g_initialized = false;
let g_canvas: HTMLCanvasElement;
let g_ctx: CanvasRenderingContext2D;
let g_image: ImageData;
let g_pixels: Uint32Array;
let g_update: (dt: number) => void;
let g_draw: () => void;
let g_last_time: number;
let g_elapsed_time = 0;
let g_entity_id = 0;
const g_mailbox = new Map<string, Map<number, PCMailSubscription["on_received"]>>();

// ##############################################
// CONSTANTS
// ##############################################
const WIDTH = 320;
const HEIGHT = 180;
const STEP = 1 / 60;
const MAX_DT = 0.1;
// Placeholder palette, not quite what I'm going for though.
// https://lospec.com/palette-list/commodore64
const PALETTE = Uint32Array.from(
  [
    "#000000",
    "#626262",
    "#898989",
    "#adadad",
    "#ffffff",
    "#9f4e44",
    "#cb7e75",
    "#6d5412",
    "#a1683c",
    "#c9d487",
    "#9ae29b",
    "#5cab5e",
    "#6abfc6",
    "#887ecb",
    "#50459b",
    "#a057a3",
  ],
  (hex) => hex_to_abgr(hex),
);
const TRANSPARENT = -1;

// ##############################################
// ENGINE
// ##############################################
export function PC_Init(setup: (entity: typeof create_entity) => PCEngineConfig) {
  if (g_initialized) throw new Error("Palmcup has already been initialized");
  g_initialized = true;
  g_canvas = document.createElement("canvas");
  const ctx = g_canvas.getContext("2d");
  if (!ctx) throw new Error("Φ palmcup engine not initialized: No CTX Φ");
  g_ctx = ctx;
  g_canvas.width = WIDTH;
  g_canvas.height = HEIGHT;
  g_canvas.style.imageRendering = "pixelated";
  g_image = g_ctx.createImageData(WIDTH, HEIGHT);
  g_pixels = new Uint32Array(g_image.data.buffer);
  const { update, draw } = setup(create_entity);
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

// ##############################################
// STATE
// ##############################################
function attach_state(target: PCBaseEntity, state?: object) {
  if (!state) return;
  const values: Record<string, unknown> = { ...state };

  Object.assign(target, {
    get: (key: string) => values[key],
    set: (key: string, value: unknown) => {
      values[key] = value;
    },
  });
}

// ##############################################
// ENTITY
// ##############################################

// "My eyes, the goggles do nothing!"

/* SPRITE & STATE */ function create_entity<S extends object>(config: {
  sprite: PCSpriteConfig;
  state: S;
}): PCEntity & PCState<S>;
/* SPRITE ONLY */ function create_entity(config: {
  sprite: PCSpriteConfig;
  state?: never;
}): PCEntity;
/* STATE ONLY */ function create_entity<S extends object>(config: {
  sprite?: never;
  state: S;
}): PCBaseEntity & PCState<S>;
function create_entity(config: PCEntityConfig): PCBaseEntity {
  const id = g_entity_id++;

  if (!config.sprite) {
    const base: PCBaseEntity = { id };
    attach_state(base, config.state);
    return base;
  }

  const { template, spawn_point, kinetic } = config.sprite;
  const position: PCVec2 = { x: spawn_point?.x ?? 0, y: spawn_point?.y ?? 0 };
  const pixels = template_to_sprite(template);
  const width = Math.max(...pixels.map((row) => row.length));
  const height = pixels.length;
  const sprite_dimensions = PC_Vec2.new(width, height);

  const entity: PCEntity = {
    id,
    position,
    size: sprite_dimensions,
    draw() {
      draw_sprite(pixels, position.x, position.y);
    },
    move(dt) {
      if (!kinetic) return;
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
      position.x += dx * kinetic.speed * dt;
      position.y += dy * kinetic.speed * dt;
      // TODO: maybe
      this.direction = { x: dx, y: dy };

      if (kinetic.wallbound) {
        position.x = Math.max(0, Math.min(Math.max(0, WIDTH - this.size.x), position.x));
        position.y = Math.max(0, Math.min(Math.max(0, HEIGHT - this.size.y), position.y));
      }
    },
  };
  attach_state(entity, config.state);
  return entity;
}

// ##############################################
// WORLD
// ##############################################
export function create_world(config: PCWorldConfig): PCWorld {
  const { map_template, tile_set, tile_size } = config;
  const offset = { x: 0, y: 0 };
  const map_sprite = template_to_sprite(map_template);

  return {
    offset,
    draw() {
      // bro, doing this on every frame....?
      map_sprite.forEach((row, y) => {
        row.forEach((col, x) => {
          if (col >= 0 && col < tile_set.length) {
            draw_sprite(
              template_to_sprite(tile_set[col]),
              x * tile_size + offset.x,
              y * tile_size + offset.y,
            );
          }
        });
      });
    },
  };
}

// ##############################################
// PIXELS
// ##############################################
function hex_to_abgr(hex: string): number {
  const n = Number.parseInt(hex.replace("#", ""), 16);
  return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | ((n >> 16) & 0xff)) >>> 0;
}

// exported for tests should not be exported to the user later
export function template_to_sprite(template: PCSpriteTemplate): PCSprite {
  return template
    .trim()
    .split("\n")
    .map((row) =>
      Array.from(row.replace(/\s/g, ""), (hex) => {
        const token = Number.parseInt(hex, 16);
        return Number.isNaN(token) ? TRANSPARENT : token;
      }),
    );
}

// TODO: needs a scale variable!
// TODO: there's no reason for the sprite to be a two dimensional array at this point
// should be stuffed in a one dimensional typed array and the use of draw_pixel reconsidered
function draw_sprite(sprite: PCSprite, x: number, y: number) {
  for (let row = 0; row < sprite.length; row++) {
    if (y + row < 0 || y + row >= HEIGHT) continue;
    for (let col = 0; col < sprite[row].length; col++) {
      draw_pixel(sprite[row][col], x + col, y + row);
    }
  }
}

// remember, since this one can called by user,
// we need to check for valid color
function draw_pixel(color: number, x: number, y: number) {
  if (color <= TRANSPARENT || color >= PALETTE.length) return;
  x = Math.floor(x);
  y = Math.floor(y);

  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return;
  g_pixels[y * WIDTH + x] = PALETTE[color];
}

// ##############################################
// SCREEN - This one is alright!
// ##############################################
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

function canvas_resize() {
  const scale = Math.max(
    1,
    Math.floor(Math.min(window.innerWidth / WIDTH, window.innerHeight / HEIGHT)),
  );
  g_canvas.style.width = `${WIDTH * scale}px`;
  g_canvas.style.height = `${HEIGHT * scale}px`;
}

export const PC_Screen = Object.freeze({
  clear(color: number) {
    g_pixels.fill(PALETTE[color]);
  },
  draw_pixel,
  draw_sprite,
  HEIGHT,
  WIDTH,
});

// ##############################################
// MAIL
// ##############################################
function mail_send(sender: PCBaseEntity, { message, to_ids }: PCSentMessage) {
  const subscribers = g_mailbox.get(message);
  if (!subscribers) return;
  for (const [subscriber_id, on_received] of subscribers) {
    if (to_ids && !to_ids.includes(subscriber_id)) continue;
    on_received(sender.id);
  }
}

function mail_subscribe(receiver: PCBaseEntity, { message, on_received }: PCMailSubscription) {
  let subscribers = g_mailbox.get(message);
  if (!subscribers) {
    subscribers = new Map();
    g_mailbox.set(message, subscribers);
  }
  subscribers.set(receiver.id, on_received);
}

function mail_unsubscribe(receiver: PCBaseEntity, message: string) {
  g_mailbox.get(message)?.delete(receiver.id);
}

export const PC_Mail = Object.freeze({
  send: mail_send,
  subscribe: mail_subscribe,
  unsubscribe: mail_unsubscribe,
});

// ##############################################
// BUTTONS
// ##############################################
const BTN = {
  left: 1 << 0,
  right: 1 << 1,
  up: 1 << 2,
  down: 1 << 3,
} as const;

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

// TODO: might wanna hand this one to the user instead
function button(b: PCButton): boolean {
  return (g_buttons & BTN[b]) !== 0;
}

// ##############################################
// VEC2
// ##############################################
function vec2_zero(): PCVec2 {
  return { x: 0, y: 0 };
}

function vec2_new(x: number, y: number): PCVec2 {
  return { x, y };
}

export const PC_Vec2 = Object.freeze({
  new: vec2_new,
  zero: vec2_zero,
});

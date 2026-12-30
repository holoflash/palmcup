import { attach_listeners, step_input } from "./input";

// ##############################################
// TYPES
// ##############################################
export type PCCamera = {
  sw: number;
  sh: number;
  sx: number;
  sy: number;
  follow: (target: PCEntity) => void;
};

type PCEngineConfig = {
  update: (dt: number) => void;
  draw: () => void;
  camera?: PCCamera;
};

type PCSpriteConfig = {
  template: string;
  spawn_point?: PCVec2;
  kinetic?: {
    speed: number;
    wallbound: boolean;
  };
};

type PCEntity = {
  id: number;
  pos: PCVec2;
  dir?: PCVec2;
  size: PCVec2;
  draw: () => void;
  move: (dt: number, dx?: number, dy?: number) => void;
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
  tile_size: number;
  grid_coords: (cell_row: number, cell_col: number) => PCVec2;
  draw: () => void;
};

// ##############################################
// GLOBALS
// ##############################################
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
let g_camera: PCCamera | undefined; // These two should probably live together
let g_viewport: ImageData | null = null;

// ##############################################
// CONSTANTS
// ##############################################
const WIDTH = 400; // TODO: these should not be consts but determined from user's tilemap!
const HEIGHT = 240;
const STEP = 1 / 60;
const MAX_DT = 0.1;

const PALETTE = Uint32Array.from(
  // Placeholder palette // https://lospec.com/palette-list/mia16
  [
    //TRANSPARENT -1
    "#0e0d0d", // 0
    "#4f4e4d", // 1
    "#9b9a98", // 2
    "#efeeec", // 3
    "#232934", // 4
    "#b2ccd6", // 5
    "#5d2b26", // 6
    "#e9c786", // 7
    "#9e514d", // 8
    "#db7d59", // 9
    "#00835e", // A
    "#7fba5c", // B
    "#56729d", // C
    "#66a5d2", // D
    "#42378a", // E
    "#cb66b8", // F
  ],
  (hex) => hex_to_abgr(hex),
);
const TRANSPARENT = -1;

// ##############################################
// CAMERA
// ##############################################
function crop_to_viewport({ sw, sh, sx, sy }: PCCamera) {
  const x = Math.max(0, Math.min(g_image.width - sw, Math.floor(sx)));
  const y = Math.max(0, Math.min(g_image.height - sh, Math.floor(sy)));
  if (!g_viewport || g_viewport.width !== sw || g_viewport.height !== sh) {
    g_viewport = new ImageData(sw, sh);
  }

  const row = sw * 4;
  for (let r = 0; r < sh; r++) {
    const i = ((y + r) * g_image.width + x) * 4;
    g_viewport.data.set(g_image.data.subarray(i, i + row), r * row);
  }
}

export function PC_Camera(config: { sw: number; sh: number; sx?: number; sy?: number }): PCCamera {
  const camera: PCCamera = {
    sw: config.sw,
    sh: config.sh,
    sx: config.sx ?? 0,
    sy: config.sy ?? 0,
    follow(entity) {
      const { x, y } = entity.pos;
      camera.sx = x - camera.sw / 2;
      camera.sy = y - camera.sh / 2;
    },
  };
  return camera;
}

// ##############################################
// ENGINE
// ##############################################
function canvas_resize() {
  const w = g_camera ? g_camera.sw : WIDTH;
  const h = g_camera ? g_camera.sh : HEIGHT;
  const scale = Math.min(window.innerWidth / w, window.innerHeight / h);
  g_canvas.style.width = `${w * scale}px`;
  g_canvas.style.height = `${h * scale}px`;
}

function render(now: number) {
  const dt = Math.min((now - g_last_time) / 1000, MAX_DT);
  g_last_time = now;

  g_elapsed_time += dt;
  while (g_elapsed_time >= STEP) {
    g_update(STEP);
    step_input();
    g_elapsed_time -= STEP;
  }

  g_draw();
  if (g_camera && g_viewport) {
    crop_to_viewport(g_camera);
    g_ctx.putImageData(g_viewport, 0, 0);
  } else {
    g_ctx.putImageData(g_image, 0, 0);
  }
  requestAnimationFrame(render);
}

export function PC_Init({ update, draw, camera }: PCEngineConfig) {
  if (g_initialized) throw new Error("Palmcup has already been initialized");
  g_initialized = true;

  g_camera = camera;
  g_canvas = document.createElement("canvas");
  const ctx = g_canvas.getContext("2d");
  if (!ctx) throw new Error("Φ palmcup engine not initialized: No CTX Φ");
  g_ctx = ctx;

  g_canvas.width = g_camera ? g_camera.sw : WIDTH; // I wanna let user set these
  g_canvas.height = g_camera ? g_camera.sh : HEIGHT; // if tilemap provided - use those dimensions instead!
  g_canvas.style.imageRendering = "pixelated";

  g_image = g_ctx.createImageData(WIDTH, HEIGHT);
  g_pixels = new Uint32Array(g_image.data.buffer);
  if (g_camera) {
    g_viewport = g_ctx.createImageData(g_camera.sw, g_camera.sh);
  }

  g_update = update;
  g_draw = draw;

  window.addEventListener("resize", canvas_resize);
  attach_listeners();
  document.body.append(g_canvas);
  canvas_resize();

  g_last_time = performance.now();
  requestAnimationFrame(render);
}

// ##############################################
// ENTITY
// ##############################################
export function PC_Entity(config: PCSpriteConfig): PCEntity {
  const id = g_entity_id++;

  const { template, spawn_point, kinetic } = config;
  const pos: PCVec2 = { x: spawn_point?.x ?? 0, y: spawn_point?.y ?? 0 };
  const pixels = template_to_sprite(template);
  const width = Math.max(...pixels.map((row) => row.length));
  const height = pixels.length;
  const sprite_dimensions = { x: width, y: height };

  return {
    id,
    pos,
    size: sprite_dimensions,
    draw() {
      draw_sprite(pixels, pos.x, pos.y);
    },
    move(dt, dx = 0, dy = 0) {
      if (!kinetic) return;

      const len = Math.hypot(dx, dy);
      if (len > 1) {
        dx /= len;
        dy /= len;
      }

      pos.x += (dx * kinetic.speed * dt) | 0;
      pos.y += (dy * kinetic.speed * dt) | 0;

      this.dir = { x: dx, y: dy };

      if (kinetic.wallbound) {
        const maxX = Math.max(0, WIDTH - this.size.x);
        const maxY = Math.max(0, HEIGHT - this.size.y);
        pos.x = Math.max(0, Math.min(maxX, pos.x));
        pos.y = Math.max(0, Math.min(maxY, pos.y));
      }
    },
  };
}

// ##############################################
// TILEMAP
// ##############################################
export function PC_TileMap(config: PCWorldConfig): PCWorld {
  const { map_template, tile_set, tile_size } = config;
  const map_sprite = template_to_sprite(map_template);
  const tiles = tile_set.map(template_to_sprite);

  return {
    tile_size,
    draw() {
      map_sprite.forEach((row, y) => {
        row.forEach((tile, x) => {
          const sprite = tiles[tile];
          if (sprite) {
            draw_sprite(sprite, x * tile_size, y * tile_size);
          }
        });
      });
    },
    grid_coords(cell_row, cell_col) {
      return { x: cell_col * tile_size, y: cell_row * tile_size };
    },
  };
}

// ##############################################
// DRAWING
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

function draw_pixel(color: number, x: number, y: number) {
  if (color <= TRANSPARENT || color >= PALETTE.length) return;
  x = Math.floor(x);
  y = Math.floor(y);

  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return;
  g_pixels[y * WIDTH + x] = PALETTE[color];
}

function draw_rect(x: number, y: number, w: number, h: number, color: number) {
  if (color <= TRANSPARENT || color >= PALETTE.length) return;
  x = Math.floor(x);
  y = Math.floor(y);

  if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return;
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      g_pixels[py * WIDTH + px] = PALETTE[color];
    }
  }
}

export const PC_Canvas = Object.freeze({
  clear(color: number) {
    g_pixels.fill(PALETTE[color]);
  },
  draw_pixel,
  draw_sprite,
  draw_rect,
  HEIGHT,
  WIDTH,
  PALETTE,
});

// ##############################################
// RE-EXPORTS
// ##############################################
export * as PC_Mail from "./mail";

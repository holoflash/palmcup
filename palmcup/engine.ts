import { attach_listeners, step_input } from "./input";

// ##############################################
// TYPES
// ##############################################
type PCCameraConfig = {
  sw: number;
  sh: number;
  sx: number;
  sy: number;
};

type PCCamera = {
  readonly sw: number;
  readonly sh: number;
  sx: number;
  sy: number;
  follow: (target: PCEntity, offset?: PCVec2) => void;
};

type PCEngineSetup = (
  tilemap: (world_config: PCWorldConfig) => PCWorld,
  camera: (camera_config: PCCameraConfig) => PCCamera,
) => { update: (dt: number) => void; draw: () => void };

type PCSpriteConfig = {
  template: string;
  spawn_point?: PCVec2;
  kinetic?: PCKinetic;
};

type PCKinetic = { world_bound?: boolean; rotate_to_movement?: boolean };

type PCEntity = {
  readonly id: number;
  readonly pos: PCVec2;
  readonly size: Readonly<{ w: number; h: number }>;
  rotation: number;
  draw: () => void;
};

type PCKineticEntity = PCEntity & {
  readonly velocity: PCVec2;
  readonly touching: Readonly<Record<"up" | "down" | "left" | "right", boolean>>;
  move: (dt: number) => void;
};

type PCSprite = number[][];
type PCSpriteTemplate = string;

type PCVec2 = { x: number; y: number };

type PCWorldConfig = {
  tile_size: number;
  map_template: string;
  tiles: string[];
  collidable_tiles?: Set<number>;
};

type PCWorld = {
  readonly tile_size: number;
  readonly width: number;
  readonly height: number;
  is_colliding: (x: number, y: number, w: number, h: number) => boolean;
  coords_to_grid: (position: PCVec2) => { row: number; col: number };
  grid_to_coords: (cell_row: number, cell_col: number) => PCVec2;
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
let g_camera: PCCamera | null = null;
let g_viewport: ImageData | null = null;
let g_world: PCWorld | null = null;
let g_width = 320;
let g_height = 240;

// ##############################################
// CONSTANTS
// ##############################################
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

function create_camera({ sw, sh, sx, sy }: PCCameraConfig): PCCamera {
  if (g_camera) throw new Error("PCCamera has already been initialized");
  const camera: PCCamera = {
    sw,
    sh,
    sx,
    sy,
    follow(entity, offset = { x: 0, y: 0 }) {
      const x = entity.pos.x - camera.sw / 2 + offset.x;
      const y = entity.pos.y - camera.sh / 2 + offset.y;
      const max_x = Math.max(0, g_width - camera.sw);
      const max_y = Math.max(0, g_height - camera.sh);
      camera.sx = Math.max(0, Math.min(max_x, x));
      camera.sy = Math.max(0, Math.min(max_y, y));
    },
  };
  g_camera = camera;
  return camera;
}

// ##############################################
// ENGINE
// ##############################################
export function PC_Init(setup: PCEngineSetup) {
  if (g_initialized) throw new Error("Palmcup has already been initialized");
  g_initialized = true;

  const { update, draw } = setup(create_world, create_camera);

  g_canvas = document.createElement("canvas");
  const ctx = g_canvas.getContext("2d");
  if (!ctx) throw new Error("Φ palmcup engine not initialized: No CTX Φ");
  g_ctx = ctx;

  g_canvas.width = g_camera ? g_camera.sw : g_width;
  g_canvas.height = g_camera ? g_camera.sh : g_height;
  g_canvas.style.imageRendering = "pixelated";

  g_image = g_ctx.createImageData(g_width, g_height);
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

function canvas_resize() {
  const w = g_camera ? g_camera.sw : g_width;
  const h = g_camera ? g_camera.sh : g_height;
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

// ##############################################
// ENTITY
// ##############################################
export function PC_Entity(config: PCSpriteConfig & { kinetic: PCKinetic }): PCKineticEntity;
export function PC_Entity(config: PCSpriteConfig): PCEntity;
export function PC_Entity({ template, spawn_point, kinetic }: PCSpriteConfig): PCEntity {
  const pos: PCVec2 = { x: spawn_point?.x ?? 0, y: spawn_point?.y ?? 0 };
  const pixels = template_to_sprite(template);
  const size = {
    w: Math.max(...pixels.map((row) => row.length)),
    h: pixels.length,
  };

  const entity: PCEntity = {
    id: g_entity_id++,
    pos,
    size,
    rotation: 0,
    draw() {
      const rotate =
        entity.rotation !== 0
          ? { theta: entity.rotation, center: { x: size.w / 2, y: size.h / 2 } }
          : undefined;
      draw_sprite(pixels, pos.x, pos.y, rotate);
    },
  };

  return kinetic ? attach_kinetics(entity, kinetic) : entity;
}

function attach_kinetics(
  entity: PCEntity,
  { world_bound = true, rotate_to_movement = false }: PCKinetic,
): PCKineticEntity {
  const { pos, size } = entity;
  const velocity: PCVec2 = { x: 0, y: 0 };
  const pending: PCVec2 = { x: 0, y: 0 };

  function hits_tile(dx: number, dy: number): boolean {
    return g_world?.is_colliding(pos.x + dx, pos.y + dy, size.w, size.h) ?? false;
  }

  function move_blocked(dx: number, dy: number): boolean {
    const x = pos.x + dx;
    const y = pos.y + dy;
    const outside = x < 0 || y < 0 || x > g_width - size.w || y > g_height - size.h;

    if (world_bound && outside) return true;
    return hits_tile(dx, dy);
  }

  function move_axis(axis: "x" | "y", dt: number) {
    pending[axis] += velocity[axis] * dt;
    const dir = Math.sign(pending[axis]);

    while (Math.abs(pending[axis]) >= 1) {
      if (move_blocked(axis === "x" ? dir : 0, axis === "y" ? dir : 0)) {
        velocity[axis] = 0;
        pending[axis] = 0;
        return;
      }
      pos[axis] += dir;
      pending[axis] -= dir;
    }
  }

  return {
    ...entity,
    velocity,
    touching: {
      get up() {
        return hits_tile(0, -1);
      },
      get down() {
        return hits_tile(0, 1);
      },
      get left() {
        return hits_tile(-1, 0);
      },
      get right() {
        return hits_tile(1, 0);
      },
    },
    move(dt) {
      if ((rotate_to_movement && velocity.x !== 0) || velocity.y !== 0) {
        entity.rotation = Math.atan2(velocity.y, velocity.x) + Math.PI / 2;
      }
      const steps = Math.ceil(Math.max(Math.abs(velocity.x), Math.abs(velocity.y)) * dt);

      for (let i = 0; i < steps; i++) {
        move_axis("x", dt / steps);
        move_axis("y", dt / steps);
      }
    },
  };
}

// ##############################################
// WORLD
// ##############################################
function create_world({
  map_template,
  tiles,
  tile_size,
  collidable_tiles,
}: PCWorldConfig): PCWorld {
  if (g_world) throw new Error("PCWorld has already been initialized");
  const map_sprite = template_to_sprite(map_template);
  const tile_sprites = tiles.map(template_to_sprite);
  const width = Math.max(0, ...map_sprite.map((row) => row.length)) * tile_size;
  const height = map_sprite.length * tile_size;

  g_width = width;
  g_height = height;

  const world: PCWorld = {
    tile_size,
    width,
    height,
    draw() {
      map_sprite.forEach((row, y) => {
        row.forEach((tile, x) => {
          const sprite = tile_sprites[tile];
          if (sprite) {
            draw_sprite(sprite, x * tile_size, y * tile_size);
          }
        });
      });
    },
    grid_to_coords(cell_row, cell_col) {
      return { x: cell_col * tile_size, y: cell_row * tile_size };
    },
    coords_to_grid(position) {
      // TODO: Put this on PC_Screen?
      return {
        row: Math.floor(position.y / tile_size),
        col: Math.floor(position.x / tile_size),
      };
    },
    // TODO: once collision boxes are in place, use that instead of size
    is_colliding(x, y, w, h) {
      if (!collidable_tiles) return false;
      const min_col = Math.floor(x / tile_size);
      const max_col = Math.floor((x + Math.max(0, w - 0.00001)) / tile_size);
      const min_row = Math.floor(y / tile_size);
      const max_row = Math.floor((y + Math.max(0, h - 0.00001)) / tile_size);

      for (let row = min_row; row <= max_row; row++) {
        const map_row = map_sprite[row];
        if (!map_row) continue;

        for (let col = min_col; col <= max_col; col++) {
          if (collidable_tiles.has(map_row[col])) {
            return true;
          }
        }
      }

      return false;
    },
  };

  g_world = world;
  return world;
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
function draw_sprite(
  sprite: PCSprite,
  x: number,
  y: number,
  rotate?: { theta: number; center: PCVec2 },
) {
  if (!rotate) {
    for (let row = 0; row < sprite.length; row++) {
      const py = y + row;
      if (py < 0 || py >= g_height) continue;
      for (let col = 0; col < sprite[row].length; col++) {
        draw_pixel(sprite[row][col], x + col, py);
      }
    }
    return;
  }

  // TODO: Refactor and pull out calculations elsewhere
  const COS_A = Math.cos(rotate.theta);
  const SIN_A = Math.sin(rotate.theta);
  const CX = x + rotate.center.x;
  const CY = y + rotate.center.y;

  for (let row = 0; row < sprite.length; row++) {
    if (y + row < 0 || y + row >= g_height) continue;
    for (let col = 0; col < sprite[row].length; col++) {
      const dx = x + col - CX;
      const dy = y + row - CY;
      const rx = Math.round(CX + dx * COS_A - dy * SIN_A);
      const ry = Math.round(CY + dx * SIN_A + dy * COS_A);

      draw_pixel(sprite[row][col], rx, ry);
    }
  }
}

function draw_pixel(color: number, x: number, y: number) {
  if (color <= TRANSPARENT || color >= PALETTE.length) return;
  x = Math.floor(x);
  y = Math.floor(y);

  if (x < 0 || x >= g_width || y < 0 || y >= g_height) return;
  g_pixels[y * g_width + x] = PALETTE[color];
}

export const PC_Canvas = Object.freeze({
  clear(color: number) {
    g_pixels.fill(PALETTE[color]);
  },
  draw_pixel,
  draw_sprite,
});

// ##############################################
// RE-EXPORTS
// ##############################################
export * as PC_Mail from "./mail";

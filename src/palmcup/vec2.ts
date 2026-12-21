// Don't wanna pre-optimize but worth checking later if some objects could be replaced with arrays
// .eg Vec2 = [x:number, y:number];
export type PCE_Vec2 = { x: number; y: number };

function vec2_zero(): PCE_Vec2 {
  return { x: 0, y: 0 };
}

function vec2_new(x: number, y: number): PCE_Vec2 {
  return { x, y };
}

export const PCE_Vec2 = Object.freeze({
  new: vec2_new,
  zero: vec2_zero,
});

>These are mostly for my personal use and may not be very comprehensible. /holoflash

### Things to keep an eye on
- Most user facing function parameters are passed in as objects.
- Messages should be registered during init and not freely written at call/respond sites.
  
---

### On structuring objects
// can't be kinetic without a sprite!
// therefore, kinetic should be a property of sprite
// can't spawn without a sprite
// therefore spawnpoint should also be a property of sprite
// keep this type of thinking in future additions^

I think I'll leave it to the user to handle game state how ever they want
and only give them the update/draw loops, sprite/tile/map editing and audio.

### Collision 
- Add collision detection and movement handling to entity

---

### Ideas/TODOs
- *TODO*: Decide how to handle animated sprites
- Pixel editor/Sprite editor/Map editor
- Sound editor
- A palmcup vscode extension that adds editors inline for working with the template strings^
  (or with files outlined below)
- .pcsa (palmcup sprite asset), .pcaa (audio asset), .pcta (tilemap asset) file format to avoid messing with template strings!
- *TODO*: consider how the engine should be distributed/used by the user. NPM package? A folder one adds to their project?


A way to draw a sprite rotated!
Calculations should also include the point to rotate around!
```ts
const COS_A = Math.cos(0.2);
const SIN_A = Math.sin(0.2); 

function draw_pixel(color: number, x: number, y: number) {
  const rx = Math.round(x * COS_A - dy * SIN_A);
  const ry = Math.round(y * SIN_A + dy * COS_A);
  g_pixels[ry * g_width + rx] = PALETTE[color];
}
```
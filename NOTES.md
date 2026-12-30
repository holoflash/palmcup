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
What if user declares which indices in the tilemap are collidable:
 eg: collidable: [0,4]
 Then, when the map is being processed, a second collision map is generated using all the tiles
 with indices within the provided range.
 *NOW THAT CAMERA IS IN PLACE* this is ready to go too!

---

### Ideas/TODOs
- *TODO*: Move entity and tilemap inits into PC_Init
- *TODO*: Decide how to handle animated sprites
- Pixel editor/Sprite editor/Map editor
- Sound editor
- A palmcup vscode extension that adds editors inline for working with the template strings^
  (or with files outlined below)
- .pcsa (palmcup sprite asset), .pcaa (audio asset), .pcta (tilemap asset) file format to avoid messing with template strings!
- *TODO*: consider how the engine should be distributed/used by the user. NPM package? A folder one adds to their project?
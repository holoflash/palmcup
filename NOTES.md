>These are for my personal use and may not be readable or comprehensible. /holoflash

Most user facing function parameters are now passed in objects.
This makes code much more readable but worth keeping an eye on and profiling the performance downsides of this.
...further along the line.

To enable type safety and reduce errors, messages should be registered during init
and not freely written at call/respond sites.
Same goes for the flag/count names!


// can't be kinetic without a sprite!
// therefore, kinetic should be a property of sprite
// can't spawn without a sprite
// therefore spawnpoint should also be a property of sprite
// keep this type of thinking in future additions^

I think I'll leave it to the user to handle game state how ever they want
and only give them the update/draw loops, sprite/tile/map editing and audio.

### COLLISION 

What if user declares which indices in the tilemap are collidable:
 eg: collidable: [0,4]
 Then, when the map is being processed, a second collision map is generated using all the tiles
 with indices within the provided range.
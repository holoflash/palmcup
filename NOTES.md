>These are for my personal use and may not be readable or comprehensible. /holoflash

State is an entity without a sprite and movement.
Add move function that control calls, and can be called without control.
Custom user properties on entities.

Most user facing function parameters are now passed in objects.
This makes code much more readable but worth keeping an eye on and profiling the performance downsides of this.
...further along the line.

To enable type safety and reduce errors, messages should be registered during init
and not freely written at call/respond sites.
Same goes for the flag/count names!

PC_Mail
The internal naming should be ironed out. Not sure about "message" and ReceivedMessage etc.

// can't be kinetic without a sprite!
// therefore, kinetic should be a property of sprite
// can't spawn without a sprite
// therefore spawnpoint should also be a property of sprite
// keep this type of thinking in future additions^
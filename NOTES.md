>These are for my personal use and may not be readable or comprehensible. /holoflash

State is an entity without a sprite and movement.
Add move function that control calls, and can be called without control.
Custom user properties on entities.

Most user facing function parameters are now passed in objects.
This makes code much more readable but worth keeping an eye on and profiling the performance downsides of this.
...further along the line.

Idea:
entity.state that takes a callback function to fire on_change.
Could be a smooth way to handle state (like a basic signal):

PCEntity.create({
    state: { 
        alive: { value: true, on_change: () => { console.log("died") } }, // optional on_change function  
        points: { value: 0 } // on_change function not needed maybe
        }, // type inferred from the value if needed
    ...,
})

entity.state.alive.value = false;
entity.state.points.value = -100;

entity.state.alive.value // true
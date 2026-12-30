# palmcup

> [!IMPORTANT]
> The entirety of this software and its documentation is hand-crafted, without the use of any AI tools.

---

An attempt to write an opinionated and restrictive JavaScript game engine.
Intentionally limited and basic - to aid creativity by constraints.

At the very least - an abstraction layer over the typical things I always end up rewriting when spinning up a new Canvas 2D project.

## How to use

There's no npm package for palmcup yet. To play around with it, copy over the `src/palmcup/` folder into your project and paste example code in `src/main.ts` into your program's entry point. 
I'll write a proper how-to and tutorial once I've settled on some decisions.

### what's with the name palmcup?

Inspired by [Diogenes](https://en.wikipedia.org/wiki/Diogenes) casting away his bowl after realizing that he can use his hands to hold and drink water. Used here as a symbol of minimalism and strict elimination of anything excess.
>_...why even use your hands? Just use your mouth directly!_


## Naming conventions

Spending a lot of time in C and Rust, I've come to really enjoy looking at snake_case and find it much more readable than camelCase.
This might change later on, but here are the naming conventions I'm sticking with for now for reference:

- Internal types -> `PC<PascalCase>`
- Object keys -> `<snake_case>`
- Internal globals -> `g_<name>`
- Internal functions -> `<snake_case>`
- User facing facing functions -> `PC_<NameSpace>.<snake_case>`
- Examples -> Established TS naming conventions

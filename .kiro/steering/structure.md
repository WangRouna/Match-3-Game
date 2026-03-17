# Project Structure

```
/
├── index.html        # Single HTML page — all CSS lives here (no external stylesheet)
├── game.js           # Core game logic: GameState, GameLogic, constants, detectMatches, trySwap, etc.
├── renderer.js       # DOM rendering: Renderer class, ghost SVG visuals, score/UI updates
├── animation.js      # Animation engine: AnimationEngine class, Promise-based CSS animation helpers
├── game.test.js      # All tests (unit + property-based) using Vitest + fast-check
├── vitest.config.js  # Vitest configuration
├── netlify.toml      # Netlify deployment config
└── .kiro/
    ├── specs/        # Kiro spec files (requirements, design, tasks)
    └── steering/     # These steering documents
```

## Architecture

The codebase follows a strict separation of concerns across three modules:

- `game.js` — pure logic, no DOM access. Exports `GameLogic`, `GameState`, constants.
- `renderer.js` — reads `GameState`, writes to DOM. No game logic.
- `animation.js` — wraps CSS animations in Promises. No game logic or state.

## Conventions
- All source files use ES module `import`/`export` syntax
- Ghost types are integers 0–5; `null` represents an empty cell
- Board is a 2D array `board[row][col]`, row 0 is the top
- Property-based tests use `fc.assert(fc.property(...))` with `numRuns: 100`
- Test descriptions follow the pattern: `属性 N：<description>`

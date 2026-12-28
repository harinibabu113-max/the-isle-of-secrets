# Level 7 — The Reunion

A self-contained React implementation for review.

## Contents
- `Level7.jsx` — story, interactive stage flow and puzzle logic
- `Level7.css` — scoped styles
- `assets/hospital-corridor.webp` — blurred level background image
- `assets/hospital-map-fragment.webp` — right-hand torn portion of the hospital blueprint shown in the opening scene

## Story flow
The level uses the supplied corridor image as a softly blurred, darkened background. At the opening, the protagonist sees only the right-hand torn portion of the supplied Ravenbrook floor plan (not the complete map). Liam then arrives with the matching fragment.

## Puzzle checks
No backend exists, so `validate.js` stores only hashes. This hides answers from a casual look but is not secure against someone who studies the source.

Chapter screen, animated dialogue, a draggable evidence table and a live inbox. Puzzle 2 is unchanged.

## Three interactive stages
1. **The Two Halves** — weigh registers, signed tickets and a custody note.
2. **Explore the Coded Floor Plan** — decode room plates and work out the open route.
3. **The False Invitation** — find the trustworthy message and settle the approved route.

The email domains use the reserved `.example` domain and the puzzle is designed for defensive phishing recognition.

## Integration
Copy `Level7.jsx` and `Level7.css` into `src/game/levels/level7/`.

Example:
```jsx
import Level7 from "./level7/Level7";

<Level7
  game={game}
  onComplete={(levelId) => completeLevel(game, levelId)}
  onExit={handleBackToMap}
/>
```
Adjust the import path to match your level manager. `game.hero` should be `"Ethan"` or `"Lara"`.

This is a first review build and is not yet connected to your project's save manager or level router. It calls `onComplete(7)` after all three stages. Please test the integration and review the floor-plan clues against the final hospital blueprint before merging.

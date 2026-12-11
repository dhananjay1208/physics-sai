# Sai Physics chapter app

## What this is

DK’s seven-chapter Physics app for Sai’s NEET practice. The React/Vite source in this repository serves both the web app and a standalone file. The Class XII NEET/JEE notebook in the parent directory is a separate app.

## Read first

Read `../CLAUDE.md` for the other subject apps and `C:/ClaudeCodex/AGENTS.md` for shared context. Use the installed `saimcq` skill when authoring new questions. Course MCQs, explanations and chapter pages are under `src/data` and `src/pages`.

## Key files

| File | Purpose |
|---|---|
| `src/data/clue-revision.json` | Held-back original NEET questions, their NCERT readings, and mappings from exact chapter question and option text to a diagnostic clue. |
| `src/lib/practice-revision.js` | Connects chapter choices to the revision widget. |
| `src/lib/clue-revision.js` | Shared offline revision widget. The other subject apps carry their own copy for portability. |
| `scripts/build-offline.mjs` | Creates `../Sai - Physics Chapter Practice.html` with the built app, styles and equation fonts inside it. |

## Status

2026-12-11. All seven chapters support clue revision. The bank maps 699 diagnostic choices on 345 primary questions to 37 clues. Each clue has two original reserve NEET questions. A tagged chapter answer offers a link back to the Home revision panel. Use `npm run build` for the hosted bundle or `npm run build:offline` for the shareable local file.

## Decisions and gotchas

Chapter progress remains under `sai-physics-progress-v1`. Independent revision uses `saimcq:sai-physics-chapters:revision:v1`. A first committed answer to a tracked item supplies the evidence. Ambiguous options can stay unmapped. Preserve item and reserve IDs when revising content. The standalone file uses hash navigation. The hosted app uses its usual URLs.

## Next

Sai can open the standalone app locally and start with any chapter. A hosted release is a separate action.

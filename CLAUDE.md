# Sai Physics chapter app

## What this is

DK’s eleven-chapter Physics app for Sai’s NEET practice. The React/Vite source serves [the live app](https://neetphysicsprep.netlify.app/) and a standalone file. The four Class XII chapters use the questions, experiments and fresh revision items from the original NEET/JEE notebook in the parent directory.

## Read first

Read `../CLAUDE.md` for the other subject apps and `C:/ClaudeCodex/AGENTS.md` for shared context. Use the installed `saimcq` skill when authoring new questions. Course MCQs, explanations and chapter pages are under `src/data` and `src/pages`.

## Key files

| File | Purpose |
|---|---|
| `src/data/clue-revision.json` | Held-back original NEET questions, their NCERT readings, and mappings from exact chapter question and option text to a diagnostic clue. |
| `src/lib/practice-revision.js` | Connects chapter choices to the revision widget. |
| `src/data/modern/` | Four Class XII chapter descriptions, 60 original questions, 14 interactive diagrams with two settings and a follow-up each, 102 diagnostic mappings, and 40 fresh revision questions. |
| `src/pages/ModernPhysicsChapter.jsx` and `src/components/modern/` | Chapter practice, predictions, diagram comparison, worked feedback and follow-up questions. |
| `src/lib/modern-revision.js` | Connects Class XII question, prediction and follow-up choices to the same revision widget and browser history as the earlier chapters. |
| `src/data/apma/` | The 6 December 2026 APMA paper and its 45 one-twist follow-ups, original diagrams, interactive notebook and revision banks. The canonical capture-based source for this release is `../Sai - APMA Physics Practice2.html`. |
| `src/pages/ApmaPaper.jsx` | Opens `/apma` with the paper and the shared Physics revision panel. Switching to revision preserves the current experiment. |
| `src/lib/clue-revision.js` | Shared offline revision widget. The other subject apps carry their own copy for portability. |
| `scripts/build-offline.mjs` | Creates `../Sai - Physics Chapter Practice.html` with the built app, styles and equation fonts inside it. |

## Status

2026-12-12. The APMA paper supplies 45 primary questions, 90 predictions across two settings per experiment, and 45 follow-ups. Their 180 diagnostic IDs use the form `apma.<number>.<part>`, with parts `paper`, `0`, `1` and `twist`. The paper's own answer key starts at 1. Prediction, follow-up and revision indices start at 0. The APMA banks add 98 reserved questions, bringing the shared pool to 212. There are 36 clues used by the paper, including 13 shared with chapter practice.

2026-12-11. All eleven chapters support clue revision. The first seven chapters map 699 diagnostic choices on 345 primary questions to 37 clues. AC Circuits, Atoms, Nuclei and Semiconductors add 20 clues, bringing the shared bank to 114 original revision MCQs. The routes are `/ac-circuits`, `/atoms`, `/nuclei` and `/semiconductors`. Use `npm run build` for the hosted bundle or `npm run build:offline` for the shareable local file.

## Decisions and gotchas

The APMA notebook retains answers, notes, saved questions and position in `sai_apma_physics_20261206_v1`. A checked paper answer increments overall Physics practice attempts. Experiment predictions and follow-ups contribute clue evidence only. Opening a solution records a read in the paper. Home's progress reset clears paper answers while keeping notes and bookmarks. The online app and the offline file use their respective browser storage.

Chapter progress remains under `sai-physics-progress-v1`. Independent revision uses `saimcq:sai-physics-chapters:revision:v1`. A first committed answer to a tracked item supplies the evidence. The four new chapter sessions use `sai-physics-modern-chapter-v1:<chapter>` and experiments use `sai_physics_diagram_lab_v1_<question ID>`. Preserve item and reserve IDs when revising content. The standalone file uses hash navigation. Hosted chapter URLs support direct loading.

## Next

Sai can open a chapter from Home, select a diagram, make a prediction, then try its follow-up. Missed clues feed Home’s independent revision rounds.

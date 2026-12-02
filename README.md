# Nervous System — Practice Tests

Two self-grading practice tests, switchable with the tabs at the top
(link straight to one with `#basics` or `#brain`). Built from the same
engine as the geometry practice tests.

**Nervous System Basics** (16 questions, `basics.js`): CNS vs. PNS,
somatic vs. autonomic (sympathetic/parasympathetic), the three general
functions (sensory, integrative, motor), spinal cord functions,
ascending/descending tracts, gray vs. white matter, and
sensory/motor/mixed nerves.

**Brain Anatomy & Histology** (20 questions, `brain.js`): the meninges
(dura, arachnoid, pia mater), cerebrum structures (corpus callosum,
gyrus/sulcus/fissure, brain stem), the four lobes and their functions,
Broca's & Wernicke's speech areas, neuron structure (dendrites, axon,
myelin sheath), and neuron types (multipolar, bipolar, unipolar).

No build step, no dependencies — just static HTML/CSS/JS.

## Use it locally

Open `index.html` directly in a browser, or serve the folder:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000`.

## Features

- Click **Check Answer** on any question for an immediate right/wrong
  mark, the full worked explanation, and — if it's wrong — a note aimed
  at the specific misconception (e.g. mixing up CNS/PNS, somatic vs.
  autonomic, which lobe does what, etc.).
- Running score pill + progress bar at the top.
- Number strip to jump to any question; it turns green/red once that
  question has been checked.
- **Finish & Show Summary** gives a score breakdown by topic, so it's
  easy to see which topic needs more review.
- **Print / Save as PDF** uses the browser's print dialog with a
  dedicated print stylesheet — choose "Save as PDF" as the destination.
  Print it blank to practice on paper, or print it after answering to
  keep a record with every solution.

## Deploying to GitHub Pages

1. Create a new **public** GitHub repository (e.g. `anatomy-practice-test`).
2. Push these files to the `main` branch:
   ```
   git init
   git add .
   git commit -m "Nervous system practice test"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
3. In the repo on GitHub: **Settings → Pages → Build and deployment →
   Source: Deploy from a branch → Branch: main / (root)** → Save.
4. GitHub gives you a URL like
   `https://<username>.github.io/<repo>/` within a minute or two.

## Editing / adding questions

All question content lives in `basics.js` (`BASICS_QUESTIONS`) and
`brain.js` (`BRAIN_QUESTIONS`) as plain JavaScript arrays — each entry
has a prompt, answer choices, a full worked explanation, and notes for
common wrong answers. Add a new object to either array following the
same shape to extend the test; no other file needs to change.


## Math / Geometry section (2026-11-17)
Open `#math` for 12 self-grading questions based on worksheet #61, #63,
#64, #90, #91, and #92. #119 is intentionally excluded. Includes trapezoid
proofs and diagrams, base-angle algebra, midsegments, parallelogram
fourth vertices, rectangle proofs, and square diagonals. Question numbers
match the printable 12-question practice packet; some free responses are
adapted to select-all or multiple choice for browser grading. Worked
solutions appear after Check Answer. Existing anatomy sections are retained.


### Expanded geometry bank
The Math section now has 40 questions: the original 12 plus 28 distinct
problems (Q13–Q40) with worked solutions. Added variations include proof
error analysis, included angles, supplementary-angle algebra, missing bases,
ordered/unordered parallelogram vertices, rectangle counterexamples, and
square centers/diagonals. #119 remains intentionally excluded.


## Unit 3 — Nervous System & Senses (2026-12-02)
The tab bar has a separate **Unit 3 · Nervous System & Senses** group with
five self-grading tests. The older tabs are unchanged. Deep links:

| Tab | Link | Questions |
|---|---|---|
| Test A: Divisions & Nervous Tissue | `#u3-test-a` | 20 |
| Test B: Neurons, Synapse, Action Potential & NMJ | `#u3-test-b` | 20 |
| Test C: Spinal Cord, Brain, Reflex Arc & Autonomic | `#u3-test-c` | 19 |
| Test D: Senses (Eye & Ear), Endocrine & Brain Glands | `#u3-test-d` | 20 |
| Cumulative Test (all of Unit 3) | `#u3-cumulative` | 40 |

- The questions and answer keys match the printable PDFs exactly. The
  multiple-choice letters and diagram numbers are the same on the site and on paper.
- Question types:
  - Multiple choice and true/false have one keyed answer each.
  - Matching, categorizing, sequencing and **label-the-diagram** use the
    tap-a-term, tap-its-box drag-drop.
  - Diagrams are numbered SVGs. After Check Answer the labeled answer diagram appears.
  - **Short answers**: type yours, press Check Answer to see the model answer,
    then mark yourself *got it* or *missed it*. Your mark counts toward the score.
- **PDFs**: every Unit 3 tab has *Printable test* and *Answer key* buttons.
  The files live in `unit3/pdfs/`:
  - `Test-A-Divisions-and-Nervous-Tissue.pdf` (+ `-ANSWER-KEY.pdf`)
  - `Test-B-Neurons-Synapse-Action-Potential.pdf` (+ key)
  - `Test-C-Spinal-Cord-Brain-Reflexes-Autonomic.pdf` (+ key)
  - `Test-D-Senses-Endocrine-Brain-Glands.pdf` (+ key)
  - `Cumulative-Test-Unit-3.pdf` (+ key)
- Files:
  - `unit3/unit3.js` holds the question data. It is generated from the
    accuracy-checked question bank, so regenerate it rather than hand-editing it.
  - `unit3/diagrams/*_test.svg` are the numbered diagrams and `*_key.svg` the labeled ones.
  - `app.js` adds the Unit 3 tabs, the tab group and the short-answer type.

/* app.js — rendering, grading, and progress tracking for the practice tests.
   Each section (nervous system basics, brain anatomy & histology) keeps its own
   questions, score, and progress; the tabs in the header switch between them. */

const SECTIONS = [
  {
    key: "math", hash: "math", title: "Math · Geometry",
    questions: MATH_QUESTIONS,
    intro: "40 questions covering trapezoid proofs, base angles, midsegments, parallelogram vertices, rectangle proofs, and square diagonals. New-number practice for worksheet #61, #63, #64, #90, #91, and #92. Work on paper first, then check each answer."
  },
  {
    key: "bas",
    hash: "basics",
    title: "Nervous System Basics",
    questions: BASICS_QUESTIONS,
    intro: "Covers CNS vs. PNS, somatic vs. autonomic (sympathetic/parasympathetic), the three general functions (sensory, integrative, motor), spinal cord functions, ascending/descending tracts, gray vs. white matter, and sensory/motor/mixed nerves."
  },
  {
    key: "brn",
    hash: "brain",
    title: "Brain Anatomy &amp; Histology",
    questions: BRAIN_QUESTIONS,
    intro: "Covers the meninges (dura, arachnoid, pia mater), cerebrum structures (corpus callosum, gyrus/sulcus/fissure, brain stem), the four lobes and their functions, Broca's &amp; Wernicke's areas, neuron structure (dendrites, axon, myelin sheath), and neuron types."
  },
  {
    key: "lbl",
    hash: "label",
    title: "Label the Diagrams",
    questions: LABEL_QUESTIONS,
    intro: "Drag-and-drop labeling: name the parts of the nervous system organization chart, a neuron, and the brain. Works with a mouse drag, or tap a term then tap its box on a phone/tablet."
  },
  {
    key: "crn",
    hash: "cranial",
    title: "Cranial Nerves &amp; Nerve Impulse",
    questions: CRANIAL_QUESTIONS,
    intro: "Covers nerve structure (endoneurium, perineurium, epineurium, fascicle), all 12 cranial nerves (name, sensory/motor/both, function), and how a nerve impulse travels: resting potential, depolarization, repolarization, saltatory conduction, and the synapse."
  },
  {
    key: "mem",
    hash: "memory",
    title: "Memory Tricks",
    questions: MEMORY_TRICKS,
    reference: true,
    intro: "Not graded &mdash; mnemonics, abbreviations, and homophone tricks for the stuff that's hardest to just memorize: the order of the 12 cranial nerves, sensory/motor/both, and the other commonly-confused pairs."
  }
];

/* Unit 3 — Nervous System & Senses (generated from the PDF packet's question bank; see unit3/unit3.js).
   Grouped under their own heading in the tab bar; deep links are #u3-test-a … #u3-cumulative. */
const UNIT3_GROUP = "Unit 3 &middot; Nervous System &amp; Senses";
(typeof UNIT3_TESTS !== "undefined" ? UNIT3_TESTS : []).forEach(t => {
  SECTIONS.push({
    key: t.key, hash: t.hash, group: UNIT3_GROUP,
    title: `Unit 3 ${t.short}`, tabTitle: t.short, tabSub: t.sub,
    questions: t.questions,
    intro: `<strong>${t.title}</strong> &middot; ${t.questions.length} questions. ` +
      `Short answers: write yours, then compare with the model answer and mark yourself.` +
      `<span class="u3-pdfs"><a href="${t.pdf}" download>📄 Printable test (PDF)</a><a href="${t.keyPdf}" download>🔑 Answer key (PDF)</a></span>`
  });
});

const state = {
  active: SECTIONS[0],
  // per section, per question: { correct: bool, pickedIndex / pickedSet / values }
  results: Object.fromEntries(SECTIONS.map(s => [s.key, {}]))
};

let selectedChip = null;
let draggedChip = null;

function $(sel, root = document) { return root.querySelector(sel); }
function $all(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

function qid(sec, q) { return `${sec.key}-${q.id}`; }

function tabHTML(sec) {
  return `
    <button class="section-tab" data-section="${sec.key}" id="tab-${sec.key}">
      <span class="tab-title">${sec.tabTitle || sec.title}</span>
      ${sec.tabSub ? `<span class="tab-sub">${sec.tabSub}</span>` : ""}
      <span class="tab-count">${sec.questions.length} questions</span>
    </button>`;
}

function renderTabs() {
  const groups = [];
  SECTIONS.filter(s => s.group).forEach(s => { if (!groups.includes(s.group)) groups.push(s.group); });
  $("#sectionTabs").innerHTML = SECTIONS.filter(s => !s.group).map(tabHTML).join("") +
    groups.map(g => `
      <div class="tab-group" role="group" aria-label="${g.replace(/&[a-z]+;/g, " ")}">
        <div class="tab-group-title">${g}</div>
        <div class="tab-group-row">${SECTIONS.filter(s => s.group === g).map(tabHTML).join("")}</div>
      </div>`).join("");
  $("#sectionTabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-section]");
    if (!btn) return;
    const sec = SECTIONS.find(s => s.key === btn.dataset.section);
    history.replaceState(null, "", `#${sec.hash}`);
    showSection(sec);
  });
}

function renderJumpNav() {
  const sec = state.active;
  $("#jumpNav").innerHTML = sec.questions.map(q => {
    const r = state.results[sec.key][q.id];
    const cls = r ? (r.correct ? "answered" : "wrong") : "";
    return `<button data-jump="${qid(sec, q)}" id="jumpBtn-${qid(sec, q)}" class="${cls}" title="Question ${q.id}: ${q.topic}">${q.id}</button>`;
  }).join("");
}

function fieldRowHTML(sec, q) {
  return `<div class="input-answers">
    ${q.fields.map(f => `
      <div class="input-field">
        <label for="f-${qid(sec, q)}-${f.key}">${f.label}</label>
        <input type="text" inputmode="decimal" id="f-${qid(sec, q)}-${f.key}" autocomplete="off" />
      </div>
    `).join("")}
  </div>`;
}

function choiceRowsHTML(sec, q) {
  const inputType = q.type === "multi" ? "checkbox" : "radio";
  const name = `q-${qid(sec, q)}-choice`;
  return `<div class="choices">
    ${q.choices.map((c, i) => `
      <label class="choice" data-idx="${i}">
        <input type="${inputType}" name="${name}" value="${i}" />
        <span>${c}</span>
      </label>
    `).join("")}
  </div>`;
}

function dragdropHTML(sec, q) {
  const terms = q.zones.map(z => z.correct).slice();
  // simple shuffle so the bank order doesn't just match the answer order
  for (let i = terms.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [terms[i], terms[j]] = [terms[j], terms[i]];
  }
  return `
    <p class="dragdrop-hint no-print">Drag a term onto its box &mdash; or on a phone, tap a term, then tap the box.</p>
    <div class="term-bank" id="bank-${qid(sec, q)}">
      ${terms.map(t => `<div class="term-chip" draggable="true" data-term="${t}">${t}</div>`).join("")}
    </div>
    <div class="dropzone-list">
      ${q.zones.map(z => `
        <div class="dropzone-row">
          <span class="dz-desc">${z.desc}</span>
          <div class="dropzone-slot" id="slot-${qid(sec, q)}-${z.key}" data-zone="${z.key}"></div>
        </div>
      `).join("")}
    </div>
  `;
}

function proofTableHTML(rows) {
  return `<table class="proof-table" style="width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:0.92rem;">
    <thead><tr>
      <th style="text-align:left;border-bottom:2px solid #1d3557;padding:6px 8px;">Statement</th>
      <th style="text-align:left;border-bottom:2px solid #1d3557;padding:6px 8px;">Reason</th>
    </tr></thead>
    <tbody>
      ${rows.map(r => `<tr><td style="padding:6px 8px;border-bottom:1px solid #e3ecf1;">${r[0]}</td><td style="padding:6px 8px;border-bottom:1px solid #e3ecf1;">${r[1]}</td></tr>`).join("")}
    </tbody>
  </table>`;
}

function renderQuestion(sec, q) {
  const card = document.createElement("section");
  card.className = "question-card";
  card.id = `q-${qid(sec, q)}`;

  let bodyHTML = `
    <div class="q-head">
      <span class="q-number">${q.type === "note" ? "💡" : `Q${q.id}`}</span>
      <span class="q-topic">${q.topic}</span>
    </div>
    <p class="q-prompt">${q.prompt}${q.given ? `<span class="given">${q.given}</span>` : ""}</p>
  `;

  if (q.diagram) {
    bodyHTML += `<div class="diagram-wrap">${q.diagram}</div>`;
  }
  if (q.given2table) {
    bodyHTML += proofTableHTML(q.given2table);
  }

  if (q.type === "note") {
    bodyHTML += `<ul class="mnemonic-list">${q.points.map(p => `<li>${p}</li>`).join("")}</ul>`;
    card.innerHTML = bodyHTML;
    return card;
  }

  if (q.type === "input") {
    bodyHTML += fieldRowHTML(sec, q);
  } else if (q.type === "short") {
    bodyHTML += `<label class="short-label" for="sa-${qid(sec, q)}">Your answer</label>
      <textarea class="short-answer" id="sa-${qid(sec, q)}" rows="4" placeholder="Write your answer in your own words, then press Check Answer."></textarea>`;
  } else if (q.type === "dragdrop") {
    bodyHTML += dragdropHTML(sec, q);
  } else {
    bodyHTML += choiceRowsHTML(sec, q);
  }

  bodyHTML += `
    <div class="q-actions no-print">
      <button class="btn-check" data-check="${q.id}">Check Answer</button>
      <span class="hint-text" style="font-size:0.82rem;color:#6b7a86;"></span>
    </div>
    <div class="feedback" id="feedback-${qid(sec, q)}"></div>
  `;

  card.innerHTML = bodyHTML;
  return card;
}

function getNumericValue(sec, q, key) {
  const el = document.getElementById(`f-${qid(sec, q)}-${key}`);
  if (!el) return null;
  const raw = el.value.trim().replace(/[°\s]/g, "").replace(/[−–]/g, "-");
  if (raw === "") return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

function closeEnough(a, b, tol = 0.05) {
  return Math.abs(a - b) <= tol;
}

function gradeQuestion(sec, q) {
  if (q.type === "mc") {
    const picked = $all(`input[name="q-${qid(sec, q)}-choice"]`).findIndex(i => i.checked);
    if (picked === -1) return null;
    return { correct: picked === q.correct, pickedIndex: picked };
  }
  if (q.type === "multi") {
    const pickedSet = $all(`input[name="q-${qid(sec, q)}-choice"]`)
      .map((i, idx) => (i.checked ? idx : -1))
      .filter(idx => idx !== -1);
    if (pickedSet.length === 0) return null;
    const correctSet = q.correctSet.slice().sort();
    const same = pickedSet.length === correctSet.length &&
      pickedSet.slice().sort().every((v, i) => v === correctSet[i]);
    return { correct: same, pickedSet };
  }
  if (q.type === "input") {
    const values = {};
    let allFilled = true;
    q.fields.forEach(f => {
      const v = getNumericValue(sec, q, f.key);
      values[f.key] = v;
      if (v === null) allFilled = false;
    });
    if (!allFilled) return null;
    let allCorrect = true;
    const fieldStatus = {};
    q.fields.forEach(f => {
      const ok = f.accept.some(acc => closeEnough(values[f.key], acc));
      fieldStatus[f.key] = ok;
      if (!ok) allCorrect = false;
    });
    return { correct: allCorrect, values, fieldStatus };
  }
  if (q.type === "short") {
    const el = document.getElementById(`sa-${qid(sec, q)}`);
    if (!el || !el.value.trim()) return null;
    return { selfGrade: true, text: el.value.trim() };
  }
  if (q.type === "dragdrop") {
    const values = {};
    let allFilled = true;
    q.zones.forEach(z => {
      const slot = document.getElementById(`slot-${qid(sec, q)}-${z.key}`);
      const chip = slot ? slot.querySelector(".term-chip") : null;
      values[z.key] = chip ? chip.dataset.term : null;
      if (!chip) allFilled = false;
    });
    if (!allFilled) return null;
    let allCorrect = true;
    const fieldStatus = {};
    q.zones.forEach(z => {
      const ok = values[z.key] === z.correct;
      fieldStatus[z.key] = ok;
      if (!ok) allCorrect = false;
    });
    return { correct: allCorrect, values, fieldStatus };
  }
  return null;
}

function findMistakeNote(q, key, value) {
  if (!q.mistakes) return null;
  const hit = q.mistakes.find(m => m.key === key && closeEnough(value, m.near, 1.2));
  return hit ? hit.note : null;
}

function renderShortFeedback(sec, q) {
  const box = document.getElementById(`feedback-${qid(sec, q)}`);
  box.classList.remove("correct", "incorrect");
  box.classList.add("show", "self");
  box.innerHTML = `<div class="feedback-status">📝 Compare your answer with the model answer</div>
    <div class="model-answer"><strong>Model answer:</strong> ${q.modelAnswer}</div>
    <h4>Grading note</h4><ol>${q.explanation.map(s => `<li>${s}</li>`).join("")}</ol>
    <div class="self-grade no-print" role="group" aria-label="Mark yourself">
      <span>Did you get the key ideas?</span>
      <button class="btn-self yes" data-self="1" data-q="${q.id}">✅ I got it</button>
      <button class="btn-self no" data-self="0" data-q="${q.id}">❌ I missed it</button>
    </div>`;
}

function recordSelfGrade(sec, id, correct) {
  const q = sec.questions.find(qq => qq.id === id);
  const result = { correct, self: true };
  state.results[sec.key][id] = result;
  const box = document.getElementById(`feedback-${qid(sec, q)}`);
  box.classList.remove("self", "correct", "incorrect");
  box.classList.add(correct ? "correct" : "incorrect");
  box.querySelector(".feedback-status").textContent = correct ? "✅ Marked: got it" : "❌ Marked: missed it — reread the model answer and try again tomorrow";
  box.querySelectorAll(".btn-self").forEach(b => b.classList.toggle("picked", b.dataset.self === (correct ? "1" : "0")));
  updateJumpBtn(sec, q, result);
  updateScorePill();
}

function renderFeedback(sec, q, result) {
  const box = document.getElementById(`feedback-${qid(sec, q)}`);
  const card = document.getElementById(`q-${qid(sec, q)}`);
  box.classList.remove("show", "correct", "incorrect");
  box.classList.add("show", result.correct ? "correct" : "incorrect");

  let html = `<div class="feedback-status">${result.correct ? "✅ Correct!" : "❌ Not quite"}</div>`;

  if (!result.correct) {
    if (q.type === "mc" && q.distractorNotes && q.distractorNotes[result.pickedIndex] !== undefined) {
      html += `<div class="why-wrong"><strong>Why this answer is off:</strong> ${q.distractorNotes[result.pickedIndex]}</div>`;
    }
    if (q.type === "multi") {
      const missed = q.correctSet.filter(c => !result.pickedSet.includes(c));
      const extra = result.pickedSet.filter(c => !q.correctSet.includes(c));
      let note = "";
      if (extra.length) {
        extra.forEach(idx => {
          if (q.distractorNotes && q.distractorNotes[idx]) note += q.distractorNotes[idx] + " ";
        });
      }
      if (missed.length) {
        note += ` You also missed: ${missed.map(i => `"${q.choices[i]}"`).join(", ")}.`;
      }
      if (note.trim()) html += `<div class="why-wrong"><strong>Why this wasn't fully correct:</strong> ${note}</div>`;
    }
    if (q.type === "input" && result.fieldStatus) {
      Object.keys(result.fieldStatus).forEach(key => {
        if (!result.fieldStatus[key]) {
          const note = findMistakeNote(q, key, result.values[key]);
          if (note) html += `<div class="why-wrong"><strong>About your "${key}" answer:</strong> ${note}</div>`;
        }
      });
    }
    if (q.type === "dragdrop" && result.fieldStatus) {
      const wrong = q.zones.filter(z => !result.fieldStatus[z.key]);
      if (wrong.length) {
        html += `<div class="why-wrong"><strong>Not quite right:</strong><ul>${wrong.map(z =>
          `<li>&ldquo;${z.desc}&rdquo; &mdash; you put <strong>${result.values[z.key]}</strong>, the correct term is <strong>${z.correct}</strong>.</li>`
        ).join("")}</ul></div>`;
      }
    }
  }

  html += `<h4>Full Worked Solution</h4><ol>${q.explanation.map(s => `<li>${s}</li>`).join("")}</ol>`;
  box.innerHTML = html;

  // visually mark choices / inputs
  if (q.type === "mc") {
    $all(`.choice`, card).forEach((label, i) => {
      label.classList.remove("correct-pick", "wrong-pick", "reveal-correct");
      if (i === q.correct) label.classList.add("reveal-correct");
      if (i === result.pickedIndex && i !== q.correct) label.classList.add("wrong-pick");
    });
  } else if (q.type === "multi") {
    $all(`.choice`, card).forEach((label, i) => {
      label.classList.remove("correct-pick", "wrong-pick", "reveal-correct");
      const isCorrectChoice = q.correctSet.includes(i);
      const wasPicked = result.pickedSet.includes(i);
      if (isCorrectChoice) label.classList.add("reveal-correct");
      if (wasPicked && !isCorrectChoice) label.classList.add("wrong-pick");
    });
  } else if (q.type === "input") {
    q.fields.forEach(f => {
      const el = document.getElementById(`f-${qid(sec, q)}-${f.key}`);
      el.classList.remove("correct", "incorrect");
      el.classList.add(result.fieldStatus[f.key] ? "correct" : "incorrect");
    });
  } else if (q.type === "dragdrop") {
    q.zones.forEach(z => {
      const slot = document.getElementById(`slot-${qid(sec, q)}-${z.key}`);
      slot.classList.remove("correct", "incorrect");
      slot.classList.add(result.fieldStatus[z.key] ? "correct" : "incorrect");
    });
  }
}

function updateJumpBtn(sec, q, result) {
  const btn = document.getElementById(`jumpBtn-${qid(sec, q)}`);
  btn.classList.remove("answered", "wrong");
  btn.classList.add(result.correct ? "answered" : "wrong");
}

function updateScorePill() {
  const sec = state.active;
  const results = state.results[sec.key];
  const total = sec.questions.length;
  const checked = Object.keys(results).length;
  const correct = Object.values(results).filter(r => r.correct).length;
  $("#scorePill").textContent = checked === 0
    ? "Score: not started"
    : `Score: ${correct} / ${checked} checked correct`;
  $("#progressFill").style.width = `${(checked / total) * 100}%`;
  $("#progressLabel").textContent = `${checked} / ${total} answered`;
}

function handleCheck(sec, id) {
  const q = sec.questions.find(qq => qq.id === id);
  const result = gradeQuestion(sec, q);
  if (!result) {
    const box = document.getElementById(`feedback-${qid(sec, q)}`);
    box.classList.add("show", "incorrect");
    box.classList.remove("correct");
    box.innerHTML = `<div class="feedback-status">⚠️ Please answer first</div><p>Fill in your answer, then click Check Answer.</p>`;
    return;
  }
  if (result.selfGrade) {
    renderShortFeedback(sec, q);
    return;
  }
  state.results[sec.key][id] = result;
  renderFeedback(sec, q, result);
  updateJumpBtn(sec, q, result);
  updateScorePill();
}

function renderFinalSummary() {
  const sec = state.active;
  const results = state.results[sec.key];
  const total = sec.questions.length;
  const checked = Object.keys(results).length;
  const correct = Object.values(results).filter(r => r.correct).length;

  const byTopic = {};
  sec.questions.forEach(q => {
    byTopic[q.topic] = byTopic[q.topic] || { total: 0, correct: 0, checked: 0 };
    byTopic[q.topic].total++;
    if (results[q.id]) {
      byTopic[q.topic].checked++;
      if (results[q.id].correct) byTopic[q.topic].correct++;
    }
  });

  const pct = checked ? Math.round((correct / checked) * 100) : 0;
  let gradeNote = "Keep going! Check every question to see your full score.";
  if (checked === total) {
    if (pct >= 90) gradeNote = "Outstanding work! This is test-ready. 🎉";
    else if (pct >= 80) gradeNote = "Great job &mdash; review the missed topics below before the real test.";
    else if (pct >= 70) gradeNote = "Solid effort. Revisit the lower-scoring topics below.";
    else gradeNote = "This is exactly what practice tests are for &mdash; review each \"Full Worked Solution\" above, then try again.";
  }

  const summary = $("#finalSummary");
  summary.classList.add("show");
  summary.innerHTML = `
    <div class="summary-title">${sec.title}</div>
    <div class="big-score">${correct} / ${checked || total}</div>
    <div class="grade-note">${checked < total ? `You've checked ${checked} of ${total} questions. ` : ""}${gradeNote}</div>
    <div class="topic-breakdown">
      ${Object.entries(byTopic).map(([topic, s]) => `
        <div class="topic-row"><span>${topic}</span><span>${s.correct} / ${s.checked || s.total}${s.checked < s.total ? " ⏳" : ""}</span></div>
      `).join("")}
    </div>
  `;
  summary.scrollIntoView({ behavior: "smooth", block: "start" });
}

function clearChipSelection() {
  if (selectedChip) selectedChip.classList.remove("selected");
  selectedChip = null;
}

function placeChip(chip, slot) {
  const card = slot.closest(".question-card");
  if (!card || chip.closest(".question-card") !== card) return;
  const bank = card.querySelector(".term-bank");
  const existing = slot.querySelector(".term-chip");
  if (existing && existing !== chip) bank.appendChild(existing);
  slot.appendChild(chip);
  slot.classList.remove("correct", "incorrect");
}

function returnChipToBank(chip) {
  const card = chip.closest(".question-card");
  const bank = card.querySelector(".term-bank");
  bank.appendChild(chip);
}

function setupDragDrop(container) {
  container.addEventListener("dragstart", (e) => {
    const chip = e.target.closest(".term-chip");
    if (!chip) return;
    draggedChip = chip;
    chip.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", chip.dataset.term || "");
  });

  container.addEventListener("dragend", (e) => {
    const chip = e.target.closest(".term-chip");
    if (chip) chip.classList.remove("dragging");
    draggedChip = null;
  });

  container.addEventListener("dragover", (e) => {
    const slot = e.target.closest(".dropzone-slot");
    if (!slot) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  });

  container.addEventListener("drop", (e) => {
    const slot = e.target.closest(".dropzone-slot");
    if (!slot || !draggedChip) return;
    e.preventDefault();
    placeChip(draggedChip, slot);
  });

  container.addEventListener("click", (e) => {
    const chip = e.target.closest(".term-chip");
    const slot = e.target.closest(".dropzone-slot");

    if (chip && chip.parentElement.classList.contains("term-bank")) {
      if (selectedChip === chip) {
        clearChipSelection();
        return;
      }
      clearChipSelection();
      selectedChip = chip;
      chip.classList.add("selected");
      return;
    }

    if (slot) {
      const existing = slot.querySelector(".term-chip");
      if (existing && !selectedChip) {
        returnChipToBank(existing);
        return;
      }
      if (selectedChip) {
        placeChip(selectedChip, slot);
        clearChipSelection();
      }
    }
  });
}

function showSection(sec) {
  state.active = sec;
  document.body.classList.toggle("math-active", sec.key === "math");
  SECTIONS.forEach(s => {
    $(`#set-${s.key}`).hidden = s !== sec;
    $(`#tab-${s.key}`).classList.toggle("active", s === sec);
  });
  $("#sectionIntro").innerHTML = sec.intro;
  $("#finalSummary").classList.remove("show");
  document.title = `${sec.title.replace("&amp;", "&")} Practice Test`;
  renderJumpNav();
  updateScorePill();

  const isRef = !!sec.reference;
  $all(".toolbar").forEach(el => { el.style.display = isRef ? "none" : ""; });
  $("#jumpNav").style.display = isRef ? "none" : "";
}

function init() {
  const container = $("#quizContainer");
  SECTIONS.forEach(sec => {
    const set = document.createElement("div");
    set.className = "quiz-set";
    set.id = `set-${sec.key}`;
    sec.questions.forEach(q => set.appendChild(renderQuestion(sec, q)));
    container.appendChild(set);
  });
  renderTabs();
  setupDragDrop(container);

  container.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-check]");
    if (btn) handleCheck(state.active, parseInt(btn.dataset.check, 10));
    const selfBtn = e.target.closest("button[data-self]");
    if (selfBtn) recordSelfGrade(state.active, parseInt(selfBtn.dataset.q, 10), selfBtn.dataset.self === "1");
  });

  $("#jumpNav").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-jump]");
    if (!btn) return;
    const el = document.getElementById(`q-${btn.dataset.jump}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("#finishBtn").addEventListener("click", renderFinalSummary);
  $("#printBtn").addEventListener("click", () => window.print());
  $("#resetBtn").addEventListener("click", () => {
    if (!confirm("Clear all your answers and start over?")) return;
    window.location.reload();
  });

  const fromHash = SECTIONS.find(s => `#${s.hash}` === window.location.hash);
  showSection(fromHash || SECTIONS.find(s => s.key === "bas"));
}

document.addEventListener("DOMContentLoaded", init);

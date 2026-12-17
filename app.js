import {Chess} from "./vendor/chess.js"
import {Chessboard, COLOR, INPUT_EVENT_TYPE, FEN} from "./vendor/cm-chessboard/Chessboard.js"
import {Markers, MARKER_TYPE} from "./vendor/cm-chessboard/extensions/markers/Markers.js"
import {Arrows, ARROW_TYPE} from "./vendor/cm-chessboard/extensions/arrows/Arrows.js"
import {REPERTOIRES} from "./data/repertoire.js"
import {buildTree, parseLine, toGerman} from "./data/tree.js"
import {OPENINGS, GENERIC} from "./data/openings.js"
import {initQuiz} from "./quiz/quiz.js"

const $ = id => document.getElementById(id)
const PIECE_NAME = {p: "Bauer", n: "Springer", b: "Läufer", r: "Turm", q: "Dame", k: "König"}
const SIDE_NAME = {w: "Weiß", b: "Schwarz"}

// ---------- Daten ----------
const lineById = {}
for (const rep of REPERTOIRES) {
  const {root, errors} = buildTree(rep, Chess)
  rep.root = root
  if (errors.length) console.warn(rep.name, errors)
  rep.lines.forEach(l => { lineById[l.id] = l; l.rep = rep })
}

// ---------- Fortschritt (localStorage) ----------
const PKEY = "schach-trainer-progress-v1"
const SKEY = "schach-trainer-settings-v1"
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
let progress = load(PKEY, {})
const settings = Object.assign({autoTip: false, autoArrow: false, skill: 3, freeAuto: false, freeFeedback: true, gameArrows: true}, load(SKEY, {}))
const SELKEY = "schach-trainer-selection-v1"
const selection = load(SELKEY, {})
const selected = rep => (selection[rep.id] || []).filter(id => lineById[id])

const prog = id => progress[id] || {seen: false, streak: 0, ok: 0, fail: 0}
const learned = id => prog(id).streak >= 2
function record(id, clean) {
  const p = prog(id)
  p.seen = true
  if (clean) { p.ok++; p.streak++ } else { p.fail++; p.streak = 0 }
  p.last = Date.now()
  progress[id] = p
  save(PKEY, progress)
}
function markSeen(id) {
  const p = prog(id); p.seen = true; progress[id] = p; save(PKEY, progress)
}
const repStats = rep => {
  const total = rep.lines.length
  const done = rep.lines.filter(l => learned(l.id)).length
  const seen = rep.lines.filter(l => prog(l.id).seen).length
  return {total, done, seen}
}

// Lernstand mehrerer Varianten auf einen Blick (nur lesen, ändert nichts am Speicher)
const STAGES = [
  ["done", "gelernt", "2× in Folge fehlerfrei"],
  ["work", "in Arbeit", "öfter gespielt, sitzt noch nicht"],
  ["once", "1× gespielt", "zum ersten Mal ganz durchgespielt"],
  ["seen", "angesehen", "angesehen, noch nicht selbst gespielt"],
  ["new", "neu", "noch nie angesehen"]
]
function stageOf(id) {
  const p = prog(id), played = p.ok + p.fail
  return learned(id) ? "done" : played > 1 ? "work" : played === 1 ? "once" : p.seen ? "seen" : "new"
}
function stageCounts(ids) {
  const c = {done: 0, work: 0, once: 0, seen: 0, new: 0, today: 0}
  const midnight = new Date().setHours(0, 0, 0, 0)
  for (const id of ids) { c[stageOf(id)]++; if (prog(id).last >= midnight) c.today++ }
  return c
}
function stagesHtml(ids, title) {
  const c = stageCounts(ids), n = ids.length || 1
  const played = c.done + c.work + c.once
  const bar = STAGES.map(([k]) => c[k] ? `<i class="st-${k}" style="width:${c[k] / n * 100}%"></i>` : "").join("")
  const legend = STAGES.map(([k, name, tip]) => `<span class="st-item${c[k] ? "" : " zero"}" title="${tip}"><i class="st-${k}"></i><b>${c[k]}</b> ${name}</span>`).join("")
  return `<div class="stages">
    <div class="stages-head"><b>${title}</b><span>${played} von ${ids.length} schon ganz durchgespielt${c.today ? ` · heute ${c.today} geübt` : ""}</span></div>
    <div class="stages-bar">${bar}</div>
    <div class="stages-legend">${legend}</div>
  </div>`
}

// ---------- Brett ----------
const board = new Chessboard($("board"), {
  position: FEN.start,
  assetsUrl: "./vendor/cm-chessboard-assets/",
  style: {cssClass: "green", pieces: {file: "pieces/staunty.svg"}, animationDuration: 250},
  extensions: [{class: Markers, props: {autoMarkers: null}}, {class: Arrows}]
})
// ---------- Materialanzeige über und unter dem Brett ----------
// Zeigt wie bei den großen Schachseiten, welche Figuren jede Seite geschlagen hat und wer im Plus ist.
const START_COUNT = {p: 8, n: 2, b: 2, r: 2, q: 1}
const VALUE = {p: 1, n: 3, b: 3, r: 5, q: 9}
function updateMaterial(fen = board.getPosition()) {
  const count = {w: {p: 0, n: 0, b: 0, r: 0, q: 0}, b: {p: 0, n: 0, b: 0, r: 0, q: 0}}
  for (const ch of fen.split(" ")[0]) {
    const t = ch.toLowerCase()
    if (t in VALUE) count[ch === t ? "b" : "w"][t]++
  }
  const value = c => Object.keys(VALUE).reduce((s, t) => s + count[c][t] * VALUE[t], 0)
  const diff = value("w") - value("b")
  const bar = (color) => {
    const opp = color === "w" ? "b" : "w"
    let pcs = ""
    for (const t of ["p", "n", "b", "r", "q"]) {
      const n = Math.max(0, START_COUNT[t] - count[opp][t])
      if (n) pcs += `<span class="cap-group">${`<svg viewBox="0 0 40 40" class="cap"><use href="${PIECE_SPRITE}#${opp}${t}"/></svg>`.repeat(n)}</span>`
    }
    const lead = color === "w" ? diff : -diff
    const who = S.mode === "game" ? (S.game.ai ? (color === S.game.ai ? "Computer" : "Du") : "")
      : S.rep ? (color === mySide() ? "Du" : "Computer") : ""
    return `<span class="mat-name"><i class="dot ${color}"></i>${who ? who + " · " : ""}${SIDE_NAME[color]}</span><span class="caps">${pcs}</span>${lead > 0 ? `<span class="lead">+${lead}</span>` : ""}`
  }
  const bottom = board.getOrientation() === COLOR.white ? "w" : "b"
  $("matBottom").innerHTML = bar(bottom)
  $("matTop").innerHTML = bar(bottom === "w" ? "b" : "w")
}
{
  // Jede Stellungs- oder Drehungsänderung aktualisiert die Anzeige
  const setPos = board.setPosition.bind(board), setOri = board.setOrientation.bind(board)
  board.setPosition = (fen, animated) => { const p = setPos(fen, animated); updateMaterial(fen); return p }
  board.setOrientation = (color, animated) => { const p = setOri(color, animated); updateMaterial(); return p }
}

// Eigene Markierungen, gestaltet in app.css
const MK = {
  last: {class: "mk-last", slice: "markerSquare"},
  select: {class: "mk-select", slice: "markerSquare"},
  wrong: {class: "mk-wrong", slice: "markerSquare"},
  tip: {class: "mk-tip", slice: "markerCircle"},
  premove: {class: "mk-premove", slice: "markerSquare"}
}
function showLastMove(from, to) {
  board.removeMarkers(MK.last)
  if (from) { board.addMarker(MK.last, from); board.addMarker(MK.last, to) }
}
function clearHelpers() {
  board.removeArrows()
  board.removeMarkers(MK.tip)
  board.removeMarkers(MK.wrong)
}
function clearSelection() {
  board.removeMarkers(MK.select)
  board.removeLegalMovesMarkers()
}

// ---------- Spielzustand ----------
const S = {
  rep: null, mode: null, chess: new Chess(), node: null,
  cands: new Set(), queue: null, mistakes: 0, wrong: 0, shown: false, busy: false,
  demoLine: null, demoIdx: 0, demoTimer: null, history: [], engine: null, line: null, token: 0, sb: null
}

const myTurn = () => S.chess.turn() === S.rep.side
const liveChildren = node => node.children.filter(c => c.lines.some(id => S.cands.has(id)))
const de = toGerman

function moveListHtml(sans, cur = sans.length, future = [], altFrom = Infinity) {
  const all = sans.concat(future)
  let h = ""
  all.forEach((san, i) => {
    if (i % 2 === 0) h += `<span class="num">${i / 2 + 1}.</span>&nbsp;`
    const cls = (i === cur - 1 ? "cur " : "") + (i >= sans.length ? "future" : i >= altFrom ? "alt" : "")
    h += `<span class="mv ${cls}" data-ply="${i + 1}">${de(san)}</span> `
  })
  return h || `<span class="num">Noch keine Züge</span>`
}

function setStatus(text, kind = "") {
  const el = $("status")
  el.className = "status " + kind
  el.innerHTML = text
}
function setNote(html) { $("note").innerHTML = html || "" }
// Ein Eintrag im Erklärungsbereich: Zug, wer gezogen hat, und die Erklärung
function noteItem(label, who, text) {
  return `<div class="ni ${who === "Du" ? "mine" : ""}"><div class="ni-head"><b>${label}</b><span>${who}</span></div>${text ? `<div class="ni-text">${text}</div>` : ""}</div>`
}
function setHint(html) {
  $("hint").innerHTML = html || ""
  $("hint").classList.toggle("hidden", !html)
}
function moveLabel(node) {
  const n = Math.ceil(node.ply / 2)
  return node.color === "w" ? `${n}.${de(node.san)}` : `${n}…${de(node.san)}`
}

// ---------- Mini-Brett (statisches SVG für Vorschauen) ----------
const PIECE_SPRITE = "vendor/cm-chessboard-assets/pieces/staunty.svg"
function miniBoard(fen, {flip = false, from, to, cls = ""} = {}) {
  const rows = fen.split(" ")[0].split("/")
  let squares = "", pieces = ""
  rows.forEach((row, r) => {
    let f = 0
    for (const ch of row) {
      if (/\d/.test(ch)) { f += +ch; continue }
      const x = flip ? 7 - f : f, y = flip ? 7 - r : r
      const id = (ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase()
      pieces += `<use href="${PIECE_SPRITE}#${id}" transform="translate(${x * 40} ${y * 40})"/>`
      f++
    }
  })
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const sq = String.fromCharCode(97 + (flip ? 7 - f : f)) + (flip ? r + 1 : 8 - r)
    const light = (r + f) % 2 === 0
    squares += `<rect x="${f * 40}" y="${r * 40}" width="40" height="40" fill="${light ? "var(--sq-light)" : "var(--sq-dark)"}"/>`
    if (sq === from || sq === to) squares += `<rect x="${f * 40}" y="${r * 40}" width="40" height="40" fill="#ffff33" opacity=".5"/>`
  }
  return `<svg class="mini ${cls}" viewBox="0 0 320 320" role="img">${squares}${pieces}</svg>`
}
const keyNode = rep => rep.lines[0].nodes[rep.keyPly - 1]
const keyLabel = rep => rep.lines[0].nodes.slice(0, rep.keyPly).map(moveLabel).join(" ").replace(/ (\d+)…/g, " ")
// ---------- Große Vorschau beim Darüberfahren: Variante Zug für Zug durchblättern ----------
const THUMB_PLY = 8 // Vorschaubild zeigt die Stellung nach dem 4. Zug
const peek = document.createElement("div")
peek.className = "peek hidden"
peek.innerHTML = `<div class="peek-name"></div>
  <div class="peek-board"><div class="peek-svg"></div>
    <button class="peek-arrow left" aria-label="Zug zurück">‹</button>
    <button class="peek-arrow right" aria-label="Zug vor">›</button></div>
  <div class="peek-caption"></div><div class="peek-moves"></div>`
document.body.appendChild(peek)
const P = {line: null, idx: 0, closeTimer: null, wheel: 0}
function openPeek(line, anchor) {
  clearTimeout(P.closeTimer)
  // Beim Öffnen beginnt die Galerie immer mit dem ersten Zug
  if (P.line !== line || peek.classList.contains("hidden")) { P.line = line; P.idx = 1 }
  peek.classList.remove("hidden")
  renderPeek()
  // Rechts neben das Bild, sonst links; vertikal im Fenster halten
  const r = anchor.getBoundingClientRect(), w = peek.offsetWidth, h = peek.offsetHeight
  const left = r.right + 14 + w < innerWidth ? r.right + 14 : Math.max(8, r.left - w - 14)
  const top = Math.min(innerHeight - h - 8, Math.max(8, r.top + r.height / 2 - h / 2))
  peek.style.left = left + "px"; peek.style.top = top + "px"
}
function renderPeek() {
  const line = P.line, n = line.nodes.length, node = P.idx > 0 ? line.nodes[P.idx - 1] : line.rep.root
  peek.querySelector(".peek-name").textContent = line.name
  peek.querySelector(".peek-svg").innerHTML = miniBoard(node.fen, {flip: line.rep.side === "b", from: node.from, to: node.to})
  peek.querySelector(".peek-caption").innerHTML = P.idx === 0 ? "Startstellung" : `<b>${moveLabel(node)}</b> · Zug ${P.idx} von ${n}`
  peek.querySelector(".peek-moves").innerHTML = moveListHtml(line.nodes.slice(0, P.idx).map(x => x.san), P.idx, line.nodes.slice(P.idx).map(x => x.san))
  peek.querySelector(".left").disabled = P.idx === 0
  peek.querySelector(".right").disabled = P.idx >= n
}
function peekStep(d) {
  if (!P.line) return
  P.idx = Math.max(0, Math.min(P.line.nodes.length, P.idx + d))
  renderPeek()
}
function schedulePeekClose() {
  clearTimeout(P.closeTimer)
  P.closeTimer = setTimeout(() => peek.classList.add("hidden"), 180)
}
peek.onmouseenter = () => clearTimeout(P.closeTimer)
peek.onmouseleave = schedulePeekClose
peek.querySelector(".left").onclick = () => peekStep(-1)
peek.querySelector(".right").onclick = () => peekStep(1)
// Wischen auf dem Trackpad (oder Mausrad) blättert ebenfalls
peek.addEventListener("wheel", e => {
  e.preventDefault()
  P.wheel += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  if (Math.abs(P.wheel) > 40) { peekStep(P.wheel > 0 ? 1 : -1); P.wheel = 0 }
}, {passive: false})
document.addEventListener("keydown", e => {
  if (peek.classList.contains("hidden")) return
  if (e.key === "ArrowRight") { e.preventDefault(); peekStep(1) }
  if (e.key === "ArrowLeft") { e.preventDefault(); peekStep(-1) }
})

// Die Stellung, an der sich eine Variante von den anderen trennt
const signatureNode = line => line.nodes.find(n => n.lines.length === 1) || line.end

function statsHtml(id) {
  const p = prog(id), played = p.ok + p.fail
  if (learned(id)) return `<span class="tag done">✓ gelernt</span><span>${played}× geübt · ${p.ok}× fehlerfrei</span>`
  if (!played) return p.seen ? `<span class="tag seen">angesehen</span><span>noch nicht geübt</span>` : `<span class="tag new">neu</span>`
  const tag = p.streak ? `<span class="tag seen">1× in Folge fehlerfrei</span>`
    : p.ok ? `<span class="tag warn">zuletzt mit Fehler</span>` : `<span class="tag warn">noch nie fehlerfrei</span>`
  return `${tag}<span>${played}× geübt · ${p.ok}× fehlerfrei</span>`
}

// ---------- Ansicht wechseln ----------
function show(view) {
  peek.classList.add("hidden")
  for (const v of ["viewHome", "viewRep", "viewPlay", "viewQuiz"]) $(v).classList.toggle("hidden", v !== view)
  document.body.classList.toggle("im-spiel", view === "viewPlay")
  document.body.classList.toggle("im-quiz", view === "viewQuiz")
  moreToggle(false)
  window.scrollTo(0, 0)
}

// ---------- Handy: Brett randlos, Einstellungen hinter ⋯ (oben rechts) ----------
// Auf schmalen Bildschirmen wandern die Einstellungen der Spielansicht in ein Menü, das ⋯ in der
// Kopfzeile öffnet. Es sind dieselben Elemente (nur umgehängt), alle Funktionen bleiben gleich.
// Sichtbar ist im Menü nur, was am alten Platz gerade auch sichtbar wäre.
const HANDY = matchMedia("(max-width: 600px)")
const MORE_ITEMS = [
  ["gOppWrap", "freeControls"], ["skillWrap", "freeControls"], ["gFlip", "freeControls"],
  ["gEdit", "freeControls"], ["gPhoto", "freeControls"],
  ...[...document.querySelectorAll("#trainControls > .toggle, #freeHelp > .toggle, #gameBox > .toggle")]
    .map(el => [el, el.parentElement.id]),
].map(([el, home]) => {
  el = typeof el === "string" ? $(el) : el
  return {el, home: $(home), mark: el.parentElement.insertBefore(document.createComment("⋯"), el)}
})
function moreLayout() {
  for (const it of MORE_ITEMS) {
    if (HANDY.matches) $("moreBody").appendChild(it.el)
    else it.mark.parentNode.insertBefore(it.el, it.mark.nextSibling)
  }
  if (!HANDY.matches) moreToggle(false)
}
function moreToggle(open = !document.body.classList.contains("mehr-offen")) {
  if (open) {
    let any = false
    for (const it of MORE_ITEMS) {
      const shown = !it.home.closest(".hidden") && !it.el.classList.contains("hidden")
      it.el.classList.toggle("more-off", !shown)
      any = any || shown
    }
    $("moreEmpty").classList.toggle("hidden", any)
  }
  document.body.classList.toggle("mehr-offen", open)
}
HANDY.addEventListener("change", moreLayout)
moreLayout()
$("moreBtn").onclick = e => { e.stopPropagation(); moreToggle() }
$("moreShade").onclick = () => moreToggle(false)
$("moreClose").onclick = () => moreToggle(false)
// Ein Knopf im Menü (Brett drehen, Foto …) schließt es danach wieder
$("moreBody").addEventListener("click", e => { if (e.target.closest("button")) setTimeout(() => moreToggle(false), 0) })
function crumbs(parts) {
  $("crumbs").innerHTML = parts.map(([t, h]) => h ? `<a href="${h}">${t}</a>` : t).join(" › ")
}

function renderHome() {
  stopAll()
  crumbs([])
  $("repCards").innerHTML = REPERTOIRES.map(rep => {
    const s = repStats(rep)
    const kn = keyNode(rep)
    return `<div class="card" data-rep="${rep.id}">
      <div class="card-board">${miniBoard(kn.fen, {flip: rep.side === "b", from: kn.from, to: kn.to})}
        <div class="card-caption">${keyLabel(rep)}</div></div>
      <div class="side-badge ${rep.side}">${SIDE_NAME[rep.side]}</div>
      <h3>${rep.name}</h3>
      <div class="short">${rep.short}</div>
      <div class="sum">${rep.summary}</div>
      <div class="bar"><div style="width:${(s.done / s.total) * 100}%"></div></div>
      <div class="bar-label">${s.done} von ${s.total} Varianten gelernt · ${s.seen} angesehen</div>
    </div>`
  }).join("")
  document.querySelectorAll(".card").forEach(c => c.onclick = () => location.hash = "rep/" + c.dataset.rep)
  show("viewHome")
}

// Namen der schwarzen Antworten auf 1.e4, für verständliche Überschriften
const REPLY_NAME = {e5: "Italienisch", c5: "Sizilianisch", e6: "Französisch", c6: "Caro-Kann", d5: "Skandinavisch",
  d6: "Pirc", g6: "Moderne Verteidigung", Nf6: "Aljechin", Nc6: "Nimzowitsch"}
function groupLabel(rep, line) {
  if (rep.generated || rep.side !== "w") return groupKey(rep, line)
  const mv = line.nodes[1]
  const what = mv.piece === "p" ? `Bauer ${mv.from}–${mv.to}` : `${PIECE_NAME[mv.piece]} ${mv.from}–${mv.to}`
  return `Gegen 1…${de(mv.san)} · ${REPLY_NAME[mv.san] || ""} <small>(${what})</small>`
}
function groupKey(rep, line) {
  if (rep.generated) return line.name.split(" – ")[0]
  // Weiß: nach dem ersten schwarzen Zug gruppieren, Schwarz: nach dem zweiten weißen Zug
  const p = line.parsed
  if (rep.side === "w") return `Gegen 1…${de(p[1].san)}`
  return `1.${de(p[0].san)} ${de(p[1].san)} 2.${de(p[2].san)}`
}

function renderRep(rep) {
  stopAll()
  S.rep = rep
  const hl = S.highlight || new Set()
  S.highlight = null
  crumbs(rep.generated ? [["Übersicht", "#"], ["Freies Spiel", "#spiel"], [rep.name]] : [["Übersicht", "#"], [rep.name]])
  $("repFlip").classList.toggle("hidden", !rep.generated)
  if (rep.generated) {
    const other = rep.side === "w" ? "b" : "w"
    $("repFlip").textContent = `Lieber als ${SIDE_NAME[other]} lernen`
    $("repFlip").onclick = () => {
      S.highlight = new Set(hl.size ? linesThroughGame(openingRep(rep.family, other)) : [])
      location.hash = "rep/" + openingRep(rep.family, other).id
    }
  }
  $("repSide").className = "side-badge " + rep.side
  $("repSide").textContent = "Du spielst " + SIDE_NAME[rep.side]
  $("repName").textContent = rep.name
  $("repSummary").textContent = rep.summary
  $("repIdeas").innerHTML = rep.ideas.map(i => `<li>${i}</li>`).join("")
  const kn = keyNode(rep)
  $("repBoard").innerHTML = miniBoard(kn.fen, {flip: rep.side === "b", from: kn.from, to: kn.to}) + `<div class="card-caption">${keyLabel(rep)}</div>`
  const s = repStats(rep)
  $("repRing").style.setProperty("--p", Math.round((s.done / s.total) * 100))
  $("repRing").innerHTML = `<span>${s.done}/${s.total}<small>gelernt</small></span>`
  $("btnReview").disabled = s.seen === 0
  $("btnLearnNew").disabled = !nextNewLine(rep)
  $("btnLearnNew").textContent = nextNewLine(rep) ? "▶ Neue Variante lernen" : "✓ Alle Varianten angesehen"

  const groups = new Map()
  rep.lines.forEach(l => {
    const k = groupKey(rep, l)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k).push(l)
  })
  let h = ""
  for (const [k, lines] of groups) {
    h += `<div class="group-title" id="grp-${groups.size > 0 ? [...groups.keys()].indexOf(k) : 0}">${groupLabel(rep, lines[0])}</div>`
    for (const l of lines) {
      const sig = l.nodes[Math.min(THUMB_PLY, l.nodes.length) - 1]
      h += `<div class="line-row ${hl.has(l.id) ? "hl" : ""}">
        <label class="pick" title="Für eigene Auswahl markieren"><input type="checkbox" data-pick="${l.id}" ${selected(rep).includes(l.id) ? "checked" : ""}></label>
        <div class="thumb" data-peek="${l.id}">${miniBoard(sig.fen, {flip: rep.side === "b", from: sig.from, to: sig.to})}<span>nach ${moveLabel(sig)}</span></div>
        <div>
          <div class="line-name">${l.name}</div>
          <div class="line-meta">
            <span class="dots" title="Wie häufig">${"●".repeat(l.freq)}${"○".repeat(3 - l.freq)}</span>
            ${hl.has(l.id) ? `<span class="tag fit">passt zu deiner Partie</span>` : ""}
            ${l.trap ? `<span class="tag trap">Falle</span>` : ""}
            ${statsHtml(l.id)}
          </div>
        </div>
        <button class="btn small" data-demo="${l.id}">Ansehen</button>
        <button class="btn small primary" data-train="${l.id}">Üben</button>
      </div>`
    }
  }
  // Sprungmarken zu den Gruppen
  const chips = [...groups.entries()].map(([k, lines], i) => {
    const mv = lines[0].nodes[rep.side === "w" ? 1 : 2]
    const name = rep.generated ? k : rep.side === "w" ? `1…${de(mv.san)} ${REPLY_NAME[mv.san] || ""}` : k
    return `<button class="chip" data-jump="grp-${i}">${name} <span>${lines.length}</span></button>`
  }).join("")
  h = `<div class="chips">${chips}</div>` + h
  $("lineList").innerHTML = h
  $("lineList").querySelectorAll("[data-jump]").forEach(c => c.onclick = () =>
    document.getElementById(c.dataset.jump).scrollIntoView({behavior: "smooth", block: "start"}))
  $("lineList").querySelectorAll("[data-demo]").forEach(b => b.onclick = () => startDemo(lineById[b.dataset.demo]))
  $("lineList").querySelectorAll("[data-train]").forEach(b => b.onclick = () => startTrain(rep, [b.dataset.train], "line"))
  // Mit gedrückter Shift-Taste wird wie im Finder alles zwischen dem letzten und diesem Haken mit umgeschaltet
  const picks = [...$("lineList").querySelectorAll("[data-pick]")]
  let lastPick = null
  picks.forEach(c => c.onclick = e => {
    const ids = new Set(selected(rep))
    const i = picks.indexOf(c), j = e.shiftKey && lastPick !== null ? lastPick : i
    for (const box of picks.slice(Math.min(i, j), Math.max(i, j) + 1)) {
      box.checked = c.checked
      c.checked ? ids.add(box.dataset.pick) : ids.delete(box.dataset.pick)
    }
    lastPick = i
    selection[rep.id] = rep.lines.map(l => l.id).filter(id => ids.has(id))
    save(SELKEY, selection)
    renderPickBar(rep)
  })
  // Shift-Klick soll keinen Text markieren
  $("lineList").querySelectorAll(".pick").forEach(p => p.onmousedown = e => { if (e.shiftKey) e.preventDefault() })
  renderPickBar(rep)
  $("lineList").querySelectorAll("[data-peek]").forEach(t => {
    t.onmouseenter = () => openPeek(lineById[t.dataset.peek], t)
    t.onmouseleave = schedulePeekClose
  })
  show("viewRep")
  const first = $("lineList").querySelector(".line-row.hl")
  if (first) first.scrollIntoView({block: "center"})
}

function renderRepStages(rep) {
  const sel = selected(rep)
  $("repStages").innerHTML = stagesHtml(rep.lines.map(l => l.id), `Alle ${rep.lines.length} Varianten`) +
    (sel.length ? stagesHtml(sel, `Deine Auswahl (${sel.length})`) : "")
}
function renderPickBar(rep) {
  renderRepStages(rep)
  const n = selected(rep).length
  $("pickBar").classList.toggle("active", n > 0)
  $("pickInfo").textContent = n ? `${n} Variante${n > 1 ? "n" : ""} ausgewählt – der Computer spielt zufällig eine davon.` : "Hake Varianten an, um eine eigene Auswahl zu üben. Mit ⇧ Shift-Klick wählst du alle dazwischen mit aus."
  $("pickTrain").disabled = !n
  $("pickClear").disabled = !n
}

function nextNewLine(rep) {
  return rep.lines.filter(l => !prog(l.id).seen).sort((a, b) => b.freq - a.freq)[0]
}

// ---------- Gemeinsames für das Brett ----------
function stopAll() {
  clearInterval(S.demoTimer); S.demoTimer = null
  clearTimeout(S.replyTimer)
  clearTimeout(S.sbTimer)
  stopRefuteAuto()
  $("sbControls").classList.add("hidden")
  S.token++
  board.disableMoveInput()
  if (S.engine) S.engine.stop()
}

async function preparePlay(rep, mode) {
  stopAll()
  S.rep = rep
  S.mode = mode
  S.chess = new Chess()
  S.history = []
  S.mistakes = 0; S.wrong = 0; S.shown = false; S.busy = false; S.lastMine = ""
  clearPremove()
  show("viewPlay")
  crumbs([["Übersicht", "#"], ...(rep.generated ? [["Freies Spiel", "#spiel"]] : []), [rep.name, "#rep/" + rep.id], [mode === "demo" ? "Ansehen" : mode === "free" ? "Weiterspielen" : "Training"]])
  setGameUi(false)
  const orient = rep.side === "w" ? COLOR.white : COLOR.black
  // Nicht auf Animationen warten: die Warteschlange des Bretts hält die Reihenfolge ein
  if (board.getOrientation() !== orient) board.setOrientation(orient)
  board.setPosition(FEN.start, false)
  clearHelpers(); showLastMove()
  $("youPlay").textContent = "Du: " + SIDE_NAME[rep.side]
  $("demoControls").classList.toggle("hidden", mode !== "demo")
  $("freeControls").classList.toggle("hidden", mode !== "free")
  $("freeHelp").classList.toggle("hidden", mode !== "free")
  $("trainControls").classList.toggle("hidden", mode !== "train")
  S.view = null
  histUi()
  S.askWhy = false; clearTimeout(S.whyTimer); S.whyPreview = null
  $("whyBox").classList.add("hidden")
  $("finish").classList.add("hidden")
  $("wrongBox").classList.add("hidden")
  $("sandbox").classList.add("hidden")
  $("round").classList.add("hidden")
  setHint(""); setNote(""); $("cands").textContent = ""
}

// ---------- Ansehen (Demo) ----------
async function startDemo(line) {
  await preparePlay(line.rep, "demo")
  S.demoLine = line
  S.demoIdx = 0
  markSeen(line.id)
  $("modeLabel").textContent = "Variante ansehen"
  $("lineTitle").textContent = line.name
  $("cands").textContent = line.trap ? "Enthält eine Falle" : ""
  renderDemo(false)
}

function renderDemo(animate = true) {
  const line = S.demoLine, i = S.demoIdx
  const nodes = line.nodes
  const node = i > 0 ? nodes[i - 1] : line.rep.root
  board.setPosition(node.fen, animate)
  clearHelpers()
  showLastMove(node.from, node.to)
  const next = nodes[i]
  if (next) board.addArrow(next.color === line.rep.side ? ARROW_TYPE.default : ARROW_TYPE.info, next.from, next.to)
  $("moves").innerHTML = moveListHtml(nodes.slice(0, i).map(n => n.san), i, nodes.slice(i).map(n => n.san))

  if (i === 0) {
    setStatus("Klick auf ▶ (oder Pfeiltaste →), um Zug für Zug durchzugehen – oder auf „♟ Selbst spielen“, dann ziehst du gleich selbst.")
    setNote(`<p>${line.rep.summary}</p>`)
  } else {
    const mine = node.color === line.rep.side
    setStatus(`${mine ? "Dein Zug" : "Gegner"}: <b>${moveLabel(node)}</b>`, mine ? "good" : "")
    setNote(node.note ? `<p>${node.note}</p>` : "")
  }
  if (next && next.color === line.rep.side) {
    setHint(`<b>Als Nächstes (${moveLabel(next)}):</b> ${next.hint || "Repertoire-Zug"}`)
  } else setHint("")

  const atEnd = i >= nodes.length
  $("dNext").disabled = atEnd
  $("dPrev").disabled = i === 0
  if (atEnd) {
    stopDemoAuto()
    $("finish").classList.remove("hidden", "imperfect")
    $("finishTitle").textContent = "Ende der Variante"
    $("finishText").textContent = "Jetzt spielst du sie selbst – der Computer spielt die Gegenzüge."
    $("btnNext").textContent = "Jetzt selbst spielen"
    $("btnNext").onclick = () => startTrain(line.rep, [line.id], "line")
    $("btnAgain").textContent = "Nochmal ansehen"
    $("btnAgain").onclick = () => startDemo(line)
    $("btnFree").onclick = () => startFree(line.end.fen, line)
  } else $("finish").classList.add("hidden")
}
function demoStep(d) {
  const n = S.demoLine.nodes.length
  S.demoIdx = Math.max(0, Math.min(n, S.demoIdx + d))
  renderDemo(true)
}
function stopDemoAuto() {
  clearInterval(S.demoTimer); S.demoTimer = null
  $("dAuto").textContent = "Automatisch abspielen"
}
$("dNext").onclick = () => { stopDemoAuto(); demoStep(1) }
$("dPrev").onclick = () => { stopDemoAuto(); demoStep(-1) }
$("dPlay").onclick = () => { stopDemoAuto(); startTrain(S.demoLine.rep, [S.demoLine.id], "line") }
$("dFirst").onclick = () => { stopDemoAuto(); S.demoIdx = 0; renderDemo(false) }
$("dLast").onclick = () => { stopDemoAuto(); S.demoIdx = S.demoLine.nodes.length; renderDemo(false) }
$("dAuto").onclick = () => {
  if (S.demoTimer) return stopDemoAuto()
  $("dAuto").textContent = "Anhalten"
  demoStep(1)
  S.demoTimer = setInterval(() => demoStep(1), 2600)
}
document.addEventListener("keydown", e => {
  if (S.mode !== "demo" || $("viewPlay").classList.contains("hidden")) return
  if (e.key === "ArrowRight") { stopDemoAuto(); demoStep(1) }
  if (e.key === "ArrowLeft") { stopDemoAuto(); demoStep(-1) }
})

// ---------- Züge nachsehen (Training und Weiterspielen) ----------
// Mit ⏮ ◀ ▶ ⏭ oder einem Klick in die Zugliste siehst du frühere Stellungen an, z. B. wer was geschlagen hat.
// Solange du zurückblätterst, ist das Brett gesperrt; ⏭ bringt dich zur aktuellen Stellung.
const histOn = () => S.mode === "train" || S.mode === "free"
function histMoves() {
  const c = new Chess(), out = []
  for (const san of S.history || []) { try { out.push(c.move(san)) } catch { break } }
  return out
}
function histUi() {
  const on = histOn()
  $("histControls").classList.toggle("hidden", !on)
  $("moves").classList.toggle("clickable", on)
  if (!on) return
  const n = (S.history || []).length, v = S.view
  $("histControls").classList.toggle("viewing", v !== null)
  $("hFirst").disabled = $("hPrev").disabled = (v === null ? n : v) === 0
  $("hNext").disabled = $("hLast").disabled = v === null
  if (v === null) $("histInfo").textContent = n ? "Züge nachsehen – oder auf einen Zug in der Liste klicken" : ""
}
// Ein neuer Zug ist gefallen: Ansicht wieder auf die aktuelle Stellung
function histLive() {
  if (S.view !== null) { S.view = null; if (S.histSaved) $("status").className = S.histSaved.cls, $("status").innerHTML = S.histSaved.html; S.histSaved = null }
  histUi()
}
function captureText(mv) {
  const who = mv.color === S.rep.side ? "Du schlägst" : `${SIDE_NAME[mv.color]} schlägt`
  const what = mv.color === S.rep.side ? THEIR[mv.captured] : OWN[mv.captured]
  return `${who} mit ${WITH[mv.piece]} ${what}${mv.flags.includes("e") ? " en passant" : ""} auf ${mv.to}.`
}
function histGo(ply) {
  if (!histOn()) return
  const moves = histMoves(), n = moves.length
  ply = Math.max(0, Math.min(n, ply))
  if (ply === n) return histBack()
  if (S.view === null) {
    S.histSaved = {html: $("status").innerHTML, cls: $("status").className}
    clearTimeout(S.replyTimer) // der Gegner wartet, bis du zurück bist
    S.histPaused = S.mode === "train" && !S.finished && !myTurn()
  }
  S.view = ply
  board.disableMoveInput()
  clearHelpers()
  const mv = moves[ply - 1]
  board.setPosition(mv ? mv.after : FEN.start, true)
  if (mv) showLastMove(mv.from, mv.to); else showLastMove()
  $("moves").innerHTML = moveListHtml(S.history, ply)
  $("moves").querySelectorAll(".mv.cur").forEach(e => e.classList.add("viewing"))
  const label = mv ? moveLabelFrom(mv) : "Grundstellung"
  $("histInfo").textContent = `Du siehst: ${label} (Zug ${ply} von ${n})`
  setStatus(mv ? `<b>${label}</b>${mv.captured ? " – " + captureText(mv) : ""}<br><small>⏭ bringt dich zurück zur aktuellen Stellung.</small>`
    : "Grundstellung.<br><small>⏭ bringt dich zurück zur aktuellen Stellung.</small>")
  histUi()
}
function histBack() {
  if (S.view === null) return
  S.view = null
  const live = cur().fen()
  board.setPosition(live, true)
  const last = histMoves().slice(-1)[0]
  if (last) showLastMove(last.from, last.to); else showLastMove()
  $("moves").innerHTML = moveListHtml(S.history)
  if (S.histSaved) { $("status").className = S.histSaved.cls; $("status").innerHTML = S.histSaved.html; S.histSaved = null }
  histUi()
  if (S.mode === "train") {
    if (S.histPaused) { S.histPaused = false; S.replyTimer = setTimeout(opponentMove, 300); return }
    if (!S.finished && myTurn()) { enableInput(); if (settings.autoTip) showTip(false); if (settings.autoArrow) showMove(false) }
  } else if (S.mode === "free" && myTurn() && !S.chess.isGameOver()) {
    enableInput()
    if (S.analysis && settings.freeAuto) freeShow()
  } else if (S.mode === "free") enableInput()
}
$("hFirst").onclick = () => histGo(0)
$("hPrev").onclick = () => histGo((S.view === null ? (S.history || []).length : S.view) - 1)
$("hNext").onclick = () => S.view !== null && histGo(S.view + 1)
$("hLast").onclick = () => histBack()
$("moves").addEventListener("click", e => {
  const el = e.target.closest(".mv[data-ply]")
  if (!el || !histOn() || el.classList.contains("future")) return
  histGo(+el.dataset.ply)
})
// Tasten: im Weiterspielen ← →, im Training ⇧← ⇧→ (← allein nimmt dort den Gegnerzug zurück); beim Nachsehen auch ← →
document.addEventListener("keydown", e => {
  if (!histOn() || $("viewPlay").classList.contains("hidden") || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.target.closest && e.target.closest("textarea, input, select")) return
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
  if (S.mode === "train" && !e.shiftKey && S.view === null) return
  e.preventDefault()
  if (e.key === "ArrowLeft") $("hPrev").onclick()
  else $("hNext").onclick()
})

// ---------- Training ----------
// kind: "line" (eine Variante), "review" (gesehene), "all"
// target: welche Variante als Nächstes kommt – mehrere Varianten laufen der Reihe nach
// Mehrere Varianten: so ordnen, dass direkt nacheinander möglichst verschiedene Varianten kommen.
// Ähnlich = lange gemeinsame Zugfolge. Die Reihenfolge hängt nur von der Auswahl ab, nicht von der Eingabe.
const commonPlies = (a, b) => { let i = 0; while (i < a.nodes.length && i < b.nodes.length && a.nodes[i] === b.nodes[i]) i++; return i }
function spreadOrder(rep, ids) {
  const set = new Set(ids)
  const left = rep.lines.filter(l => set.has(l.id))
  if (left.length < 3) return left.map(l => l.id)
  const out = [left.shift()]
  while (left.length) {
    const a = out[out.length - 1], b = out[out.length - 2]
    let best = 0, bestScore = Infinity
    left.forEach((l, i) => {
      const score = commonPlies(a, l) * 100 + (b ? commonPlies(b, l) : 0)
      if (score < bestScore) { bestScore = score; best = i }
    })
    out.push(left.splice(best, 1)[0])
  }
  return out.map(l => l.id)
}

async function startTrain(rep, lineIds, kind, target) {
  if (kind !== "line") lineIds = spreadOrder(rep, lineIds)
  if (!target || !lineIds.includes(target)) target = lineIds[0]
  await preparePlay(rep, "train")
  S.kind = kind
  S.cands = new Set(lineIds)
  S.allowed = [...lineIds]
  S.target = target
  S.node = rep.root
  S.finished = false
  // Übungsrunde über mehrere Varianten: was schon geschafft ist, bleibt bis zur nächsten neuen Auswahl stehen
  const key = kind + ":" + lineIds.join(",")
  if (kind === "line") S.round = null
  else if (!S.round || S.round.key !== key) S.round = {key, total: lineIds.length, done: new Set(), clean: new Set(), laps: 0}
  renderRound()
  $("btnWhatIf").disabled = true
  $("modeLabel").textContent = {line: "Variante üben", review: "Wiederholen", all: "Prüfung: alle Varianten", custom: "Eigene Auswahl"}[kind]
  $("lineTitle").textContent = kind === "line" ? lineById[lineIds[0]].name : kind === "custom" ? `${lineIds.length} ausgewählte Varianten` : rep.name
  $("autoTip").checked = settings.autoTip
  $("autoArrow").checked = settings.autoArrow
  updateCands()
  $("moves").innerHTML = moveListHtml([])
  if (myTurn()) yourTurn()
  else { setStatus("Der Computer beginnt …"); S.replyTimer = setTimeout(opponentMove, 600) }
}

function renderRound() {
  const r = S.round
  $("round").classList.toggle("hidden", !r)
  if (!r) return
  const n = r.done.size, left = r.total - n
  $("roundText").innerHTML = (r.laps ? `Runde ${r.laps + 1} · ` : "") +
    `Geschafft: <b>${n} von ${r.total}</b> · ${left ? `noch ${left} vor dir` : "alle durch!"}` +
    (n ? ` · ${r.clean.size} fehlerfrei` : "")
  $("roundBar").style.width = (n / r.total * 100) + "%"
  const c = stageCounts(S.allowed)
  $("roundStages").innerHTML = STAGES.filter(([k]) => c[k]).map(([k, name, tip]) =>
    `<span class="st-item" title="${tip}"><i class="st-${k}"></i><b>${c[k]}</b> ${name}</span>`).join("")
}

function updateCands() {
  if (S.kind === "line") { $("cands").textContent = ""; return }
  const n = S.cands.size
  // Sobald feststeht, welche Variante läuft, steht ihr Name oben
  $("cands").textContent = n > 1 ? `Noch ${n} mögliche Varianten` : ""
  if (n === 1) $("lineTitle").textContent = lineById[[...S.cands][0]].name
}

function lineWeight(id) {
  const l = lineById[id], p = prog(id)
  let w = [0, 1, 2, 3][l.freq] || 1
  if (!learned(id)) w *= 4
  if (p.fail > p.ok) w *= 2
  if (p.last) w *= Math.min(3, 1 + (Date.now() - p.last) / 864e5) // länger nicht geübt → öfter
  if (id === S.lastLineId && S.allowed.length > 1) w *= 0.2 // nicht zweimal dieselbe hintereinander
  return w
}

function pickChild(children) {
  // Der Computer steuert die vorgesehene Variante an; die anderen bleiben bis zur Abzweigung möglich
  const toTarget = children.find(c => c.lines.includes(S.target))
  if (toTarget) return toTarget
  const weights = children.map(c => c.lines.filter(id => S.cands.has(id)).reduce((s, id) => s + lineWeight(id), 0))
  let r = Math.random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < children.length; i++) { r -= weights[i]; if (r <= 0) return children[i] }
  return children[children.length - 1]
}

function applyNode(child) {
  S.chess.move(child.san)
  S.history.push(child.san)
  S.node = child
  S.cands = new Set(child.lines.filter(id => S.cands.has(id)))
  updateCands()
  $("moves").innerHTML = moveListHtml(S.history)
  histLive()
}

function opponentMove() {
  const kids = liveChildren(S.node)
  if (!kids.length) return finishLine()
  const child = pickChild(kids)
  applyNode(child)
  board.setPosition(child.fen, true)
  clearHelpers()
  showLastMove(child.from, child.to)
  const reveal = settings.autoTip || S.kind === "line"
  setNote((S.lastMine || "") + noteItem(moveLabel(child), SIDE_NAME[child.color], reveal ? child.note : ""))
  S.pendingOpp = !reveal && child.note ? noteItem(moveLabel(child), SIDE_NAME[child.color], child.note) : ""
  S.lastMine = ""
  if (!liveChildren(S.node).length) return finishLine()
  yourTurn()
}

function yourTurn(keepWrong = false) {
  if (!keepWrong) S.wrong = 0
  S.busy = false
  $("wrongBox").classList.add("hidden")
  const next = liveChildren(S.node)[0]
  if (!next) return finishLine()
  setStatus("Du bist am Zug.")
  setHint("")
  clearHelpers()
  if (settings.autoTip) showTip(false)
  if (settings.autoArrow) showMove(false)
  updateWhatIf()
  enableInput()
  runPremove()
}

function expected() {
  const kids = liveChildren(S.node)
  return kids.find(c => c.lines.includes(S.target)) || kids[0]
}

function showTip(user = true) {
  const next = expected(); if (!next) return
  const piece = next.san.startsWith("O-O") ? "Rochade" : PIECE_NAME[next.piece]
  board.removeMarkers(MK.tip)
  board.addMarker(MK.tip, next.from)
  setHint(`<b>Tipp:</b> ${next.hint || "Denk an Entwicklung, Zentrum und Königssicherheit."}<br><small>Figur: ${piece} (markiert)</small>`)
}
function showMove(user = true) {
  const next = expected(); if (!next) return
  if (user) S.shown = true
  board.removeArrows()
  board.addArrow(ARROW_TYPE.default, next.from, next.to)
  if (user) setHint(`<b>Empfohlener Zug: ${moveLabel(next)}</b><br>${next.hint || ""}`)
}
// Gibt es keinen Repertoire-Zug mehr (Ende der Variante), sucht Stockfish den besten Zug
$("btnTip").onclick = () => S.mode === "train" && myTurn() && (expected() ? showTip(true) : engineBest(S.chess))
$("btnShow").onclick = () => S.mode === "train" && myTurn() && (expected() ? showMove(true) : engineBest(S.chess))
$("autoTip").onchange = e => { settings.autoTip = e.target.checked; save(SKEY, settings); if (S.mode === "train" && myTurn()) settings.autoTip ? showTip(false) : setHint("") }
$("autoArrow").onchange = e => { settings.autoArrow = e.target.checked; save(SKEY, settings); if (S.mode === "train" && myTurn()) settings.autoArrow ? showMove(false) : board.removeArrows() }

function onInput(ev) {
  if (ev.type === INPUT_EVENT_TYPE.moveInputStarted) {
    clearSelection()
    if (S.busy) return false
    if (S.mode === "sandbox") stopRefuteAuto() // eingreifen hält das Abspielen an
    if (cur().turn() !== mySide()) {
      const piece = cur().get(ev.squareFrom)
      if (!piece || piece.color !== mySide()) return false
      board.addMarker(MK.select, ev.squareFrom)
      return true
    }
    const moves = cur().moves({square: ev.squareFrom, verbose: true})
    if (!moves.length) return false
    board.addMarker(MK.select, ev.squareFrom)
    board.addLegalMovesMarkers(moves)
    return true
  }
  if (ev.type === INPUT_EVENT_TYPE.moveInputCanceled) clearSelection()
  if (ev.type === INPUT_EVENT_TYPE.validateMoveInput) {
    // Ohne eigene Animation steht der Zug sofort – sonst verschluckt das Brett schnelle Folgeklicks
    ev.animate = false
    clearSelection()
    if (cur().turn() !== mySide()) { setPremove(ev.squareFrom, ev.squareTo); return false }
    const options = cur().moves({square: ev.squareFrom, verbose: true}).filter(m => m.to === ev.squareTo)
    if (!options.length) return false
    const san = (options.find(m => m.promotion === "q") || options[0]).san
    haptik()
    return submitMove(san, ev.squareTo)
  }
  if (ev.type === INPUT_EVENT_TYPE.moveInputFinished && ev.legalMove) {
    // Rochade, en passant, Umwandlung korrekt darstellen
    board.setPosition(cur().fen(), false)
  }
}
const cur = () => S.mode === "sandbox" ? S.sb.chess : S.chess

// Kurze Vibration beim Ziehen (Wunsch HP, 11.12.2026), nur in der iPhone-Web-App.
// Android kann navigator.vibrate. Safari auf dem iPhone kann das nicht, quittiert aber ab iOS 18 das Umschalten
// eines Schalters (<input switch>) mit einem Tick. Das klappt nur beim Loslassen des Fingers (touchend), nicht beim
// Aufsetzen. Das Brett führt Tipp-Tipp-Züge aber schon beim Aufsetzen aus, darum wird der Tick dann aufs
// Loslassen verschoben.
let haptikSchalter = null
function haptikJetzt() {
  if (!haptikSchalter) {
    haptikSchalter = document.createElement("label")
    haptikSchalter.ariaHidden = "true"
    haptikSchalter.style.cssText = "position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none"
    const i = document.createElement("input")
    i.type = "checkbox"
    i.setAttribute("switch", "")
    i.tabIndex = -1
    haptikSchalter.appendChild(i)
    haptikSchalter.addEventListener("click", e => e.stopPropagation())
    document.body.appendChild(haptikSchalter)
  }
  // Safari kennt nur einen leichten Tick und keine Stärke. Zwei Ticks kurz hintereinander fühlen sich deutlicher an
  // (HP, 11.12.2026: „zu schwach“).
  haptikSchalter.click()
  setTimeout(() => haptikSchalter.click(), 70)
}
function haptik() {
  if (!WEB) return
  if (navigator.vibrate) { navigator.vibrate(25); return }
  const ev = window.event && window.event.type
  if (ev === "touchstart" || ev === "pointerdown" || ev === "mousedown") {
    document.addEventListener("touchend", haptikJetzt, {once: true, capture: true})
  } else haptikJetzt()
}
// Für den Knopf „Vibration testen“: iOS-Version aus der Kennung des Browsers
const iosVersion = () => { const m = navigator.userAgent.match(/OS (\d+)_\d+.* like Mac OS X/); return m ? +m[1] : null }

function submitMove(san, to) {
  if (S.mode === "sandbox") return sandboxUserMove(san)
  if (S.mode === "game") return gameUserMove(san)
  return S.mode === "free" ? freeUserMove(san) : trainUserMove(san, to)
}

// ---------- Vorauszüge: schon ziehen, während der Gegner noch dran ist ----------
function setPremove(from, to) {
  clearPremove()
  if (from === to) return
  S.premove = {from, to}
  board.addMarker(MK.premove, from)
  board.addMarker(MK.premove, to)
}
function clearPremove() {
  S.premove = null
  board.removeMarkers(MK.premove)
}
// Nach dem Gegnerzug aufrufen: führt den gemerkten Zug aus, wenn er jetzt legal ist
function runPremove() {
  const pm = S.premove
  clearPremove()
  if (!pm || cur().turn() !== mySide()) return
  const options = cur().moves({square: pm.from, verbose: true}).filter(m => m.to === pm.to)
  if (!options.length) return
  const san = (options.find(m => m.promotion === "q") || options[0]).san
  const ok = submitMove(san, pm.to)
  if (ok) board.setPosition(cur().fen(), true)
}
// Zugeingabe für deine Farbe einschalten (das Brett verträgt kein doppeltes Einschalten)
function enableInput() {
  board.disableMoveInput()
  // Ziehst du für beide Seiten, ist jede Farbe freigegeben
  if (S.mode === "game" && !S.game.ai) return board.enableMoveInput(onInput)
  board.enableMoveInput(onInput, mySide() === "w" ? COLOR.white : COLOR.black)
}

function trainUserMove(san, to) {
  // Bibliotheks-Eröffnungen haben mehrere eigene Fortsetzungen: jede noch mögliche zählt
  const next = liveChildren(S.node).find(c => c.san === san) || expected()
  if (next && next.san === san) {
    applyNode(next)
    clearHelpers()
    showLastMove(next.from, next.to)
    setStatus(`Richtig: ${moveLabel(next)}`, "good")
    setHint("")
    $("wrongBox").classList.add("hidden")
    S.lastMine = (S.pendingOpp || "") + noteItem(moveLabel(next), "Du", next.note)
    S.pendingOpp = ""
    setNote(S.lastMine)
    S.replyTimer = setTimeout(() => {
      if (!liveChildren(S.node).length) return finishLine()
      opponentMove()
    }, 450)
    return true
  }
  // Falscher Zug
  S.mistakes++; S.wrong++
  board.removeMarkers(MK.wrong)
  board.addMarker(MK.wrong, to)
  $("board").classList.remove("shake"); void $("board").offsetWidth; $("board").classList.add("shake")
  const tried = moveLabelFrom(new Chess(S.chess.fen()).move(san))
  if (S.wrong >= 3) {
    setStatus(`${tried} ist wieder nicht der Zug. Hier ist der richtige:`, "bad")
    showTip(false); showMove(false)
    S.shown = true
  } else if (S.wrong === 2) {
    setStatus(`${tried} ist es auch nicht. Ein kleiner Tipp:`, "bad")
    showTip(false)
  } else {
    setStatus(`${tried} ist nicht dein Repertoire-Zug. Überleg noch mal.`, "bad")
  }
  S.wrongMove = {san, fenBefore: S.chess.fen()}
  rateWrongMove(san, next)
  return false
}

function finishLine() {
  board.disableMoveInput()
  S.finished = true
  S.busy = false
  clearPremove()
  updateWhatIf()
  const id = [...S.cands].find(id => lineById[id].end === S.node) || [...S.cands][0]
  const line = lineById[id]
  S.line = line
  const clean = S.mistakes === 0 && !S.shown
  record(id, clean)
  if (S.round) {
    S.round.done.add(id)
    clean ? S.round.clean.add(id) : S.round.clean.delete(id)
    renderRound()
  }
  const p = prog(id)
  S.lastLineId = id
  $("lineTitle").textContent = line.name
  $("cands").textContent = ""
  setStatus(clean ? "Variante fehlerfrei gespielt!" : "Variante beendet.", clean ? "good" : "")
  setHint("")
  const fin = $("finish")
  fin.classList.remove("hidden")
  fin.classList.toggle("imperfect", !clean)
  $("finishTitle").textContent = clean ? (learned(id) ? "✓ Gelernt!" : "Stark – noch einmal fehlerfrei, dann sitzt sie.") : `${S.mistakes} Fehler${S.shown ? ", Zug wurde gezeigt" : ""}`
  $("finishText").textContent = learned(id)
    ? "Diese Variante kommt jetzt seltener dran."
    : clean ? `Fehlerfrei in Folge: ${p.streak} von 2.` : "Diese Variante kommt bald wieder dran."
  $("btnNext").textContent = S.kind !== "line" ? "Nächste Variante" : nextNewLine(S.rep) ? "Nächste neue Variante" : "Nächste Variante üben"
  $("btnNext").onclick = () => nextAfter()
  $("btnAgain").textContent = "Nochmal"
  $("btnAgain").onclick = () => S.kind === "line" ? startTrain(S.rep, [id], "line") : startTrain(S.rep, S.allowed, S.kind, id)
  $("btnFree").onclick = () => startFree(S.chess.fen(), line)
}

function nextAfter() {
  const rep = S.rep
  if (S.kind === "line") {
    // Eine neue Variante wird erst gezeigt; gibt es keine mehr, kommt die am wenigsten sichere andere dran
    const nl = nextNewLine(rep)
    if (nl) return startDemo(nl)
    const open = rep.lines.filter(l => l.id !== S.line.id && !learned(l.id)).sort((a, b) => lineWeight(b.id) - lineWeight(a.id))[0]
    return open ? startTrain(rep, [open.id], "line") : startTrain(rep, seenIds(rep), "review")
  }
  startTrain(rep, S.allowed, S.kind, nextInOrder())
}
// Die nächste Variante in der Reihenfolge der Auswahl
// Noch nicht geschaffte Varianten kommen zuerst; sind alle durch, beginnt eine neue Runde
function nextInOrder() {
  const i = S.allowed.indexOf(S.target), n = S.allowed.length
  const r = S.round
  if (r) {
    for (let k = 1; k <= n; k++) {
      const id = S.allowed[(i + k) % n]
      if (!r.done.has(id)) return id
    }
    r.done = new Set(); r.clean = new Set(); r.laps++
  }
  return S.allowed[(i + 1) % n]
}
const seenIds = rep => rep.lines.filter(l => prog(l.id).seen).map(l => l.id)

// ---------- Freies Spiel gegen Stockfish ----------
class Engine {
  constructor() {
    this.worker = new Worker("vendor/stockfish/stockfish-18-lite-single.js")
    this.handler = null
    this.job = Promise.resolve()
    this.worker.onmessage = e => this.handler && typeof e.data === "string" && this.handler(e.data)
    this.worker.postMessage("uci")
  }
  // Ergebnis: {best, score (Centipawns aus Sicht der Seite am Zug), mate, pv}
  // onInfo meldet Zwischenstände, skip überspringt einen Auftrag, der in der Warteschlange veraltet ist
  // multipv > 1: zusätzlich r.lines = [{score, mate, pv}, …] für die besten Züge
  run(fen, {depth, movetime, skill = 20, onInfo, skip, multipv = 1}) {
    const job = this.job.then(() => new Promise(res => {
      const r = {best: null, score: 0, mate: null, pv: [], lines: []}
      if (skip && skip()) return res(r)
      this.handler = line => {
        if (line.startsWith("info") && line.includes(" pv ")) {
          const k = +(line.match(/ multipv (\d+)/) || [0, 1])[1]
          const m = line.match(/score (cp|mate) (-?\d+)/)
          if (m) r.lines[k - 1] = {mate: m[1] === "mate" ? +m[2] : null, score: m[1] === "cp" ? +m[2] : Math.sign(+m[2]) * 100000, pv: line.split(" pv ")[1].trim().split(" ")}
          if (k !== 1) return
          if (m) { r.mate = m[1] === "mate" ? +m[2] : null; r.score = m[1] === "cp" ? +m[2] : Math.sign(+m[2]) * 100000 }
          r.pv = line.split(" pv ")[1].trim().split(" ")
          if (onInfo) onInfo(r, +(line.match(/ depth (\d+)/) || [])[1])
        } else if (line.startsWith("bestmove")) {
          this.handler = null
          r.best = line.split(" ")[1]
          res(r)
        }
      }
      this.worker.postMessage("setoption name Skill Level value " + skill)
      this.worker.postMessage("setoption name MultiPV value " + multipv)
      this.worker.postMessage("position fen " + fen)
      this.worker.postMessage(depth ? "go depth " + depth : "go movetime " + movetime)
    }))
    this.job = job.catch(() => {})
    return job
  }
  stop() { this.worker.postMessage("stop") }
}
const engine = () => S.engine || (S.engine = new Engine())
const uciMove = (chess, uci) => chess.move({from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q"})

async function startFree(fen, line) {
  const hist = [...S.history]
  await preparePlay(line.rep, "free")
  S.chess = new Chess(fen)
  S.history = hist.length ? hist : line.nodes.map(n => n.san)
  S.startLen = S.history.length
  S.line = line
  board.setPosition(fen, false)
  $("modeLabel").textContent = "Weiterspielen"
  $("lineTitle").textContent = line.name
  $("skill").value = settings.skill
  $("skillVal").textContent = settings.skill
  $("fAuto").checked = settings.freeAuto
  $("fFeedback").checked = settings.freeFeedback
  S.analysis = null; S.want = null
  setNote(`<p>Die Eröffnung ist vorbei. Spiel die Stellung weiter. Der Computer spielt in der eingestellten Stärke (0 = sehr schwach, 20 = Großmeister).</p>`)
  $("moves").innerHTML = moveListHtml(S.history)
  freeNext()
}
function freeNext() {
  $("moves").innerHTML = moveListHtml(S.history)
  histLive()
  whyReset()
  if (S.chess.isGameOver()) {
    board.disableMoveInput()
    const msg = S.chess.isCheckmate()
      ? (S.chess.turn() === S.rep.side ? "Schachmatt – du hast verloren." : "Schachmatt – du hast gewonnen!")
      : "Remis."
    return setStatus(msg, S.chess.isCheckmate() && S.chess.turn() !== S.rep.side ? "good" : "")
  }
  if (myTurn()) {
    setStatus(S.chess.inCheck() ? "Du stehst im Schach!" : "Du bist am Zug.")
    clearHelpers(); setHint("")
    enableInput()
    analyzeForUser()
    runPremove()
  } else {
    enableInput()
    setStatus("Computer denkt …")
    const token = S.token
    engine().run(S.chess.fen(), {movetime: 300 + settings.skill * 60, skill: settings.skill}).then(({best: uci}) => {
      if (token !== S.token || !uci || uci === "(none)") return
      const mv = uciMove(S.chess, uci)
      S.history.push(mv.san)
      board.setPosition(S.chess.fen(), true)
      showLastMove(mv.from, mv.to)
      freeNext()
    })
  }
}
function freeUserMove(san) {
  if (S.askWhy) { whyNot(san); return false }
  const before = S.analysis && S.analysis.fen === S.chess.fen() ? S.analysis : null
  const mv = S.chess.move(san)
  S.history.push(mv.san)
  S.analysis = null; S.want = null
  clearHelpers(); setHint("")
  showLastMove(mv.from, mv.to)
  if (settings.freeFeedback) rateFreeMove(mv, before)
  setTimeout(freeNext, 200)
  return true
}

// ---------- Hilfe beim Weiterspielen: Stockfish rechnet in deinem Zug mit ----------
async function analyzeForUser() {
  const fen = S.chess.fen(), token = S.token
  S.analysis = null
  const r = await engine().run(fen, {depth: 13})
  if (token !== S.token || S.mode !== "free" || S.chess.fen() !== fen || !r.best || r.best === "(none)") return
  let mv
  try { mv = uciMove(new Chess(fen), r.best) } catch { return }
  S.analysis = {fen, r, mv}
  if (S.want === "tip") freeTip()
  if (S.want === "show" || settings.freeAuto) freeShow()
  S.want = null
}
function freeTip() {
  const a = S.analysis
  if (!a) { S.want = S.want || "tip"; return setHint("Der Computer rechnet …") }
  const mv = a.mv
  board.removeMarkers(MK.tip)
  board.addMarker(MK.tip, mv.from)
  const extra = mv.san.includes("#") ? " – da geht sogar Matt!" : mv.captured ? " – es gibt etwas zu schlagen." : mv.san.includes("+") ? " – mit Schach." : "."
  setHint(`<b>Tipp:</b> Zieh mit ${WITH[mv.piece]} (markiert)${extra}`)
}
function freeShow() {
  const a = S.analysis
  if (!a) { S.want = "show"; return setHint("Der Computer rechnet …") }
  board.removeArrows()
  board.addArrow(ARROW_TYPE.default, a.mv.from, a.mv.to)
  setHint(`<b>Bester Zug: ${moveLabelFrom(a.mv)}</b><br>Danach: ${fmtEval(a.r, a.mv.color)}
    <div class="btn-row wrap why-btns"><button class="btn small" data-why="best">❓ Warum dieser Zug?</button><button class="btn small" data-why="mine">🤔 Warum nicht mein Zug?</button></div>`)
}
$("hint").addEventListener("click", e => {
  const b = e.target.closest("[data-why]")
  if (!b || S.mode !== "free" || !myTurn()) return
  b.dataset.why === "best" ? whyBest() : whyAsk()
})

// ---------- „Warum ist das der beste Zug?“ (Weiterspielen) ----------
// Stockfish rechnet die drei besten Züge, zeigt die Folge nach dem besten Zug, was der Gegner sonst vorhat,
// und auf Wunsch, was gegen deinen eigenen Zug spricht. Die Folgen kannst du dir auf dem Brett ansehen.
const W2 = {}
function whyReset() {
  S.askWhy = false
  $("whyBox").classList.add("hidden")
  $("whyBox").innerHTML = ""
  if (S.whyPreview) whyPreviewEnd(false)
}
// UCI-Folge in Züge umrechnen
function pvMoves(fen, pv, max = 8) {
  const c = new Chess(fen), out = []
  for (const uci of pv.slice(0, max)) { try { out.push(uciMove(c, uci)) } catch { break } }
  return out
}
const lineText = mvs => mvs.map(moveLabelFrom).join(" ").replace(/ (\d+)…/g, " ")
// Kurzer Satz, was der erste Zug der Folge tut
function moveIdea(mv, next) {
  const bits = []
  if (mv.san.includes("#")) return "setzt Matt."
  if (mv.captured) bits.push(`schlägt ${THEIR[mv.captured]} auf ${mv.to}`)
  if (mv.san.includes("+")) bits.push("gibt Schach")
  if (mv.san.startsWith("O-O")) bits.push("bringt den König in Sicherheit (Rochade)")
  if (mv.promotion) bits.push("macht aus dem Bauern eine Dame")
  if (next && next.captured && next.to === mv.to) bits.push(`danach wird auf ${mv.to} zurückgeschlagen`)
  const FIG = {n: "den Springer", b: "den Läufer", r: "den Turm", q: "die Dame", k: "den König"}
  if (!bits.length) bits.push(mv.piece === "p" ? `schiebt den Bauern vor (${mv.from}→${mv.to})` : `stellt ${FIG[mv.piece]} besser auf (${mv.from}→${mv.to})`)
  return bits.join(", ") + "."
}
// Unterschied zum besten Zug in Worten
function lossWords(loss) {
  if (loss <= 20) return ["ebenso gut", "good"]
  if (loss <= 50) return ["fast genauso gut", "good"]
  if (loss <= 120) return [`etwas schwächer (−${pawns(loss)})`, ""]
  if (loss < 50000) return [`deutlich schlechter (−${pawns(loss)})`, "bad"]
  return ["verliert die Partie", "bad"]
}
function whyLineHtml(label, mvs, extra = "", cls = "") {
  const key = "p" + (W2.n = (W2.n || 0) + 1)
  W2[key] = mvs
  return `<div class="why-line ${cls}"><div class="why-head"><b>${label}</b>${extra}</div>
    <div class="why-pv">${lineText(mvs)}</div>
    <button class="btn small ghost" data-pv="${key}">▶ Auf dem Brett ansehen</button></div>`
}
async function whyBest() {
  const fen = S.chess.fen(), token = S.token, side = S.chess.turn()
  const box = $("whyBox")
  box.classList.remove("hidden")
  box.innerHTML = `<div class="why-title">Warum dieser Zug?</div><div class="muted">Der Computer vergleicht die besten Züge …</div>`
  const r = await engine().run(fen, {depth: 14, multipv: 3})
  if (token !== S.token || S.chess.fen() !== fen) return
  const lines = r.lines.filter(Boolean)
  if (!lines.length) return box.innerHTML = ""
  const best = lines[0], vBest = userValue(best, side)
  const bestMvs = pvMoves(fen, best.pv)
  let h = `<div class="why-title">Warum ${moveLabelFrom(bestMvs[0])}?</div>`
  h += `<p><b>${moveLabelFrom(bestMvs[0])}</b> ${moveIdea(bestMvs[0], bestMvs[1])} Wenn beide gut weiterspielen: <b>${fmtEval(best, side)}</b>.</p>`
  h += whyLineHtml("So geht es weiter", bestMvs)
  // Was der Gegner vorhätte, wenn du jetzt nichts tun dürftest (nur ohne Schach sinnvoll)
  if (!S.chess.inCheck()) {
    const parts = fen.split(" ")
    parts[1] = side === "w" ? "b" : "w"; parts[3] = "-"
    const nullFen = parts.join(" ")
    let threat = null
    try { new Chess(nullFen); threat = await engine().run(nullFen, {depth: 10}) } catch {}
    if (token !== S.token || S.chess.fen() !== fen) return
    if (threat && threat.best && threat.best !== "(none)") {
      const tMvs = pvMoves(nullFen, threat.pv, 4)
      const tLoss = vBest - userValue(threat, parts[1])
      if (tMvs.length && tLoss > 80) {
        const t = tMvs[0]
        h += `<p class="why-threat">⚠️ <b>Das droht:</b> Wärst du nicht am Zug, spielte ${SIDE_NAME[t.color]} ${de(t.san)} – ${moveIdea(t, tMvs[1])} Der beste Zug kümmert sich darum.</p>`
      }
    }
  }
  if (lines.length > 1) {
    h += `<div class="why-sub">Andere Züge im Vergleich</div>`
    for (const l of lines.slice(1)) {
      const mvs = pvMoves(fen, l.pv)
      if (!mvs.length) continue
      const [words, cls] = lossWords(vBest - userValue(l, side))
      h += whyLineHtml(moveLabelFrom(mvs[0]), mvs, ` <span class="tag ${cls === "good" ? "done" : cls === "bad" ? "warn" : "seen"}">${words}</span>`)
    }
  }
  h += `<div class="btn-row wrap"><button class="btn small" data-why="mine">🤔 Warum nicht mein Zug?</button></div>`
  box.innerHTML = h
}
function whyAsk() {
  S.askWhy = true
  const box = $("whyBox")
  box.classList.remove("hidden")
  box.innerHTML = `<div class="why-title">Warum nicht mein Zug?</div>
    <p>Zieh jetzt den Zug, den du gern spielen würdest. Er wird <b>nicht</b> ausgeführt – der Computer erklärt nur, was dafür oder dagegen spricht.</p>
    <div class="btn-row"><button class="btn small ghost" id="whyCancel">Abbrechen</button></div>`
  $("whyCancel").onclick = () => whyReset()
  setStatus("Zieh deinen Wunschzug – er wird nur geprüft.", "")
}
async function whyNot(san) {
  S.askWhy = false
  const fen = S.chess.fen(), token = S.token, side = S.chess.turn()
  board.setPosition(fen, false) // Zug nicht stehen lassen
  const box = $("whyBox")
  const mine = new Chess(fen).move(san)
  const label = moveLabelFrom(mine)
  box.innerHTML = `<div class="why-title">Warum nicht ${label}?</div><div class="muted">Der Computer rechnet …</div>`
  const rBest = S.analysis && S.analysis.fen === fen ? S.analysis.r : await engine().run(fen, {depth: 13})
  const rMine = await engine().run(mine.after, {depth: 13})
  if (token !== S.token || S.chess.fen() !== fen) return
  setStatus("Du bist am Zug.")
  const opp = side === "w" ? "b" : "w"
  const vBest = userValue(rBest, side), vMine = userValue(rMine, opp)
  const loss = vBest - vMine
  const bestMvs = pvMoves(fen, rBest.pv)
  const replyMvs = [mine, ...pvMoves(mine.after, rMine.pv, 7)]
  const [words, cls] = lossWords(loss)
  let h = `<div class="why-title">Warum nicht ${label}?</div>`
  if (bestMvs[0] && bestMvs[0].san === mine.san) h += `<p class="feedback good">✓ ${label} ist der beste Zug!</p>`
  else if (loss <= 50) h += `<p class="feedback good">✓ ${label} ist ${words} – das kannst du auch spielen.</p>`
  else {
    const reply = replyMvs[1]
    h += `<p class="feedback ${cls}">${label} ist ${words}.</p>`
    if (reply) h += `<p>Die Antwort des Gegners: <b>${moveLabelFrom(reply)}</b> – ${moveIdea(reply, replyMvs[2])}</p>`
  }
  h += whyLineHtml(`Nach ${label}`, replyMvs, ` <span class="muted">${fmtEval(rMine, opp)}</span>`, cls)
  if (bestMvs.length && bestMvs[0].san !== mine.san) h += whyLineHtml(`Zum Vergleich der beste Zug ${moveLabelFrom(bestMvs[0])}`, bestMvs, ` <span class="muted">${fmtEval(rBest, side)}</span>`)
  h += `<div class="btn-row wrap"><button class="btn small" data-why="mine">🤔 Noch einen Zug prüfen</button><button class="btn small ghost" id="whyClose">Schließen</button></div>`
  box.innerHTML = h
  $("whyClose").onclick = () => whyReset()
  enableInput()
}
// Folge auf dem Brett zeigen, Schritt für Schritt; danach zurück zur echten Stellung
function whyPreview(mvs) {
  if (!mvs || !mvs.length) return
  clearTimeout(S.whyTimer)
  S.whyPreview = {mvs, i: 0, fen: S.chess.fen()}
  board.disableMoveInput()
  board.removeArrows()
  const step = () => {
    const p = S.whyPreview
    if (!p) return
    if (p.i >= p.mvs.length) { S.whyTimer = setTimeout(() => whyPreviewEnd(true), 1600); return }
    const mv = p.mvs[p.i++]
    board.setPosition(mv.after, true)
    showLastMove(mv.from, mv.to)
    setStatus(`Vorschau: <b>${moveLabelFrom(mv)}</b> (${p.i} von ${p.mvs.length}) <button class="btn small ghost" id="whyStop">Zurück zur Stellung</button>`)
    $("whyStop").onclick = () => whyPreviewEnd(true)
    S.whyTimer = setTimeout(step, 1100)
  }
  step()
}
function whyPreviewEnd(restore) {
  clearTimeout(S.whyTimer)
  const p = S.whyPreview
  S.whyPreview = null
  if (!p || !restore || S.mode !== "free") return
  board.setPosition(p.fen, true)
  const last = histMoves().slice(-1)[0]
  if (last) showLastMove(last.from, last.to); else showLastMove()
  setStatus(S.askWhy ? "Zieh deinen Wunschzug – er wird nur geprüft." : "Du bist am Zug.")
  if (myTurn()) { enableInput(); if (S.analysis && settings.freeAuto) freeShow() }
}
$("whyBox").addEventListener("click", e => {
  const pv = e.target.closest("[data-pv]")
  if (pv) return whyPreview(W2[pv.dataset.pv])
  const b = e.target.closest("[data-why]")
  if (b && S.mode === "free" && myTurn()) b.dataset.why === "best" ? whyBest() : whyAsk()
})
// Bewertet deinen Zug im Vergleich zum besten Zug laut Stockfish
async function rateFreeMove(mv, before) {
  if (!before) return
  const label = moveLabelFrom(mv), bestLabel = moveLabelFrom(before.mv)
  if (mv.san.includes("#")) return showFeedback(`✓ <b>${label}</b> – Schachmatt!`, "good")
  if (mv.san === before.mv.san) return showFeedback(`✓ <b>${label}</b> – der beste Zug!`, "good")
  const token = S.token
  const r = await engine().run(mv.after, {depth: 12})
  if (token !== S.token) return
  const loss = userValue(before.r, mv.color) - userValue(r, mv.color === "w" ? "b" : "w")
  const cost = loss < 50000 ? `kostet etwa ${pawns(loss)} Bauern` : "verschenkt die Partie"
  if (loss <= 30) showFeedback(`✓ <b>${label}</b> – guter Zug. (Am besten wäre ${bestLabel} gewesen.)`, "good")
  else if (loss <= 100) showFeedback(`<b>${label}</b> ist ungenau. Besser war <b>${bestLabel}</b>.`, "")
  else if (loss <= 250) showFeedback(`<b>${label}</b> ist ein Fehler – ${cost}. Besser war <b>${bestLabel}</b>.`, "bad")
  else showFeedback(`<b>${label}</b> ist ein grober Fehler – ${cost}. Besser war <b>${bestLabel}</b>.`, "bad")
}
function showFeedback(html, kind) {
  setNote(`<p class="feedback ${kind}">${html}</p>`)
}
$("fTip").onclick = () => S.mode === "free" && myTurn() && freeTip()
$("fShow").onclick = () => S.mode === "free" && myTurn() && freeShow()
$("fAuto").onchange = e => {
  settings.freeAuto = e.target.checked; save(SKEY, settings)
  if (S.mode === "free" && myTurn()) settings.freeAuto ? freeShow() : (board.removeArrows(), setHint(""))
}
$("fFeedback").onchange = e => { settings.freeFeedback = e.target.checked; save(SKEY, settings) }
$("skill").oninput = e => { settings.skill = +e.target.value; $("skillVal").textContent = e.target.value; save(SKEY, settings) }
$("fUndo").onclick = () => {
  if (S.mode === "game") return gameUndo()
  if (S.mode !== "free") return
  stopAll()
  // eigenen und gegnerischen Zug zurücknehmen, aber nicht in die Eröffnung hinein
  let n = myTurn() ? 2 : 1
  while (n-- > 0 && S.history.length > S.startLen) { S.chess.undo(); S.history.pop() }
  board.setPosition(S.chess.fen(), true)
  showLastMove()
  freeNext()
}

// ---------- Falsche Züge: Bewertung und Sandkasten ----------
// Bewertung aus deiner Sicht, z. B. "+1,3 (du stehst besser)"
// Die Seite, die du gerade steuerst (im Sandkasten kannst du die Farbe tauschen)
const mySide = () => {
  if (S.mode === "game") return S.game.ai ? (S.game.ai === "w" ? "b" : "w") : S.chess.turn()
  return (S.mode === "sandbox" && S.sb && S.sb.side) || S.rep.side
}
function fmtEval(r, sideToMove) {
  const sign = sideToMove === mySide() ? 1 : -1
  if (r.mate !== null) {
    const mine = Math.sign(r.mate) * sign > 0
    return mine ? `du setzt in ${Math.abs(r.mate)} Zügen Matt` : `dir droht Matt in ${Math.abs(r.mate)} Zügen`
  }
  const v = r.score * sign
  return `${evalWords(v).toLowerCase()} (${evalNum(v)})`
}
const userValue = (r, sideToMove) => (sideToMove === mySide() ? 1 : -1) * (r.mate !== null ? Math.sign(r.mate) * 100000 : r.score)
// Neutrale Bewertung, z. B. "+2,4 für Weiß"
function fmtAbs(r, sideToMove) {
  const white = sideToMove === "w" ? 1 : -1
  if (r.mate !== null) return `Matt in ${Math.abs(r.mate)} für ${SIDE_NAME[Math.sign(r.mate) * white > 0 ? "w" : "b"]}`
  const v = r.score * white
  if (Math.abs(v) < 50) return "ausgeglichen"
  return `${SIDE_NAME[v > 0 ? "w" : "b"]} steht ${Math.abs(v) >= 150 ? "klar" : "etwas"} besser (${pawns(Math.abs(v))} Bauern)`
}
const pawns = cp => (cp / 100).toFixed(1).replace(".", ",")
function setSbButtons(list) {
  $("sbButtons").innerHTML = ""
  for (const [label, fn, primary] of list) {
    const b = document.createElement("button")
    b.className = "btn" + (primary ? " primary" : "")
    b.textContent = label
    b.onclick = fn
    $("sbButtons").appendChild(b)
  }
}
function orient(side) {
  const o = side === "w" ? COLOR.white : COLOR.black
  if (board.getOrientation() !== o) board.setOrientation(o)
}

// Bewertung in Worten aus deiner Sicht
function evalWords(v) {
  if (Math.abs(v) >= 50000) return v > 0 ? "Du gewinnst (Matt in Sicht)" : "Du verlierst (Matt droht)"
  return v >= 150 ? "Du stehst klar besser" : v >= 50 ? "Du stehst etwas besser"
    : v > -50 ? "Ausgeglichen" : v > -150 ? "Du stehst etwas schlechter" : "Du stehst klar schlechter"
}
function evalNum(v) {
  if (Math.abs(v) >= 50000) return v > 0 ? "Matt" : "−Matt"
  return (v > 0 ? "+" : v < 0 ? "−" : "") + pawns(Math.abs(v))
}
// Kleiner Balken: Mitte = ausgeglichen, nach rechts gut für dich, nach links schlecht
function gauge(v) {
  const x = Math.max(-500, Math.min(500, v)) / 500 * 50
  const cls = v >= 50 ? "good" : v <= -50 ? "bad" : "even"
  return `<span class="gauge ${cls}"><i style="left:${x < 0 ? 50 + x : 50}%;width:${Math.abs(x)}%"></i></span>`
}
function evalRow(label, v) {
  return `<div class="wb-row"><span class="wb-label">${label}</span>${gauge(v)}<span class="wb-num">${evalNum(v)}</span></div>
    <div class="wb-words">${evalWords(v)}</div>`
}

async function rateWrongMove(san, bookNode) {
  const token = S.token, id = S.rateId = (S.rateId || 0) + 1
  $("wrongBox").classList.remove("hidden")
  $("wrongEval").textContent = "Der Computer rechnet …"
  $("wbVerdict").textContent = ""
  $("btnWhy").textContent = "▶ Zeig mir, was dann passiert"
  S.wrongLoss = null
  const after = new Chess(S.chess.fen())
  const label = moveLabelFrom(after.move(san))
  const opp = after.turn()
  const rWrong = await engine().run(after.fen(), {depth: 13})
  const rBook = bookNode ? await engine().run(bookNode.fen, {depth: 13}) : null
  if (token !== S.token || id !== S.rateId || S.mode !== "train") return
  const vWrong = userValue(rWrong, opp)
  let rows = evalRow(`Dein Zug ${label}`, vWrong), verdict = ""
  if (rBook) {
    const vBook = userValue(rBook, opp)
    const loss = S.wrongLoss = vBook - vWrong
    rows += evalRow("Repertoire-Zug", vBook)
    if (loss <= 30) verdict = "Dein Zug ist genauso gut – übe trotzdem den Repertoire-Zug, damit du die Variante kennst."
    else if (loss < 50000) verdict = `Dein Zug kostet dich etwa <b>${pawns(loss)} Bauern</b>.`
    else verdict = "Dein Zug verliert die Partie."
    $("btnWhy").textContent = loss > 100 ? "▶ Zeig mir, warum" : "▶ Zeig mir, was dann passiert"
  }
  $("wrongEval").innerHTML = rows
  $("wbVerdict").innerHTML = verdict
}

function enterSandbox(kind) {
  if (!S.wrongMove) return
  histBack()
  clearTimeout(S.replyTimer); clearTimeout(S.sbTimer)
  S.token++
  if (S.engine) S.engine.stop()
  const chess = new Chess(S.wrongMove.fenBefore)
  const mv = chess.move(S.wrongMove.san)
  leaveReplay()
  S.sb = {chess, hist: [...S.history, mv.san], base: S.history.length, tried: de(mv.san), side: S.rep.side, kind: "wrong"}
  S.mode = "sandbox"
  S.view = null; histUi()
  setSbButtons([["Selbst übernehmen", takeOver], ["↶ Zug zurück", sbTakeBack], ["Nochmal abspielen", () => enterSandbox("why")], ["💡 Besten Zug zeigen", sbBest], ["Zurück zur Variante", exitSandbox, true]])
  board.setPosition(chess.fen(), true)
  clearHelpers(); setHint("")
  showLastMove(mv.from, mv.to)
  $("wrongBox").classList.add("hidden")
  $("trainControls").classList.add("hidden")
  $("sandbox").classList.remove("hidden")
  sbMoves()
  if (kind === "why") replayRefutation()
  else {
    $("sbTitle").textContent = `Du spielst ${S.sb.tried} – der Computer antwortet`
    $("sbEval").textContent = ""
    sbNext()
  }
}
const sbMine = () => S.sb.chess.turn() === S.sb.side
function sbMoves() { $("moves").innerHTML = moveListHtml(S.sb.hist, S.sb.hist.length, [], S.sb.base) }

async function replayRefutation(title) {
  const token = S.token
  board.disableMoveInput()
  $("sbTitle").textContent = title || (S.wrongLoss > 100 ? `Warum ${S.sb.tried} schlecht ist` : `Wie es nach ${S.sb.tried} weitergeht`)
  $("sbEval").textContent = "Der Computer rechnet …"
  setStatus("Der Computer sucht die beste Fortsetzung …")
  const r = await engine().run(S.sb.chess.fen(), {depth: 15})
  if (token !== S.token) return
  // Hauptvariante in Züge umrechnen, ab der Stellung nach deinem Zug
  const c = new Chess(S.sb.chess.fen()), pv = []
  for (const uci of r.pv.slice(0, 10)) {
    try { pv.push(uciMove(c, uci)) } catch { break }
  }
  Object.assign(S.sb, {pv, idx: 0, baseFen: S.sb.chess.fen(), baseHist: [...S.sb.hist], replay: true})
  $("sbEval").innerHTML = `Wenn beide Seiten gut spielen: <b>${fmtEval(r, S.sb.chess.turn())}</b>`
  $("sbControls").classList.remove("hidden")
  renderRefute(false)
}

// Satz zu einem Zug, z. B. "Schwarz schlägt mit dem Springer deinen Läufer auf a6 (2…Sxa6)."
const WITH = {p: "dem Bauern", n: "dem Springer", b: "dem Läufer", r: "dem Turm", q: "der Dame", k: "dem König"}
const OWN = {p: "deinen Bauern", n: "deinen Springer", b: "deinen Läufer", r: "deinen Turm", q: "deine Dame"}
const THEIR = {p: "einen Bauern", n: "den Springer", b: "den Läufer", r: "den Turm", q: "die Dame"}
function describeMove(mv) {
  const mine = mv.color === mySide()
  const label = moveLabelFrom(mv)
  let t
  if (mv.captured) {
    t = mine ? `Du schlägst mit ${WITH[mv.piece]} ${THEIR[mv.captured]} auf ${mv.to}`
      : `${SIDE_NAME[mv.color]} schlägt mit ${WITH[mv.piece]} ${OWN[mv.captured]} auf ${mv.to}`
    t += ` (${label})`
  } else {
    t = `${mine ? "Deine beste Antwort:" : SIDE_NAME[mv.color] + " spielt"} ${label}${mv.san.startsWith("O-O") ? " (Rochade)" : ""}`
  }
  if (mv.promotion) t += ", der Bauer wird zur Dame"
  if (mv.san.includes("#")) t += " – Schachmatt!"
  else if (mv.san.includes("+")) t += " mit Schach"
  return t + "."
}
const moveLabelFrom = mv => {
  const n = +mv.before.split(" ")[5]
  return mv.color === "w" ? `${n}.${de(mv.san)}` : `${n}…${de(mv.san)}`
}

function renderRefute(animate = true) {
  const sb = S.sb
  const c = new Chess(sb.baseFen)
  sb.pv.slice(0, sb.idx).forEach(m => c.move(m.san))
  sb.chess = c
  sb.hist = sb.baseHist.concat(sb.pv.slice(0, sb.idx).map(m => m.san))
  board.setPosition(c.fen(), animate)
  board.removeArrows()
  const last = sb.idx > 0 ? sb.pv[sb.idx - 1] : null
  if (last) showLastMove(last.from, last.to)
  const next = sb.pv[sb.idx]
  if (next) board.addArrow(next.color === mySide() ? ARROW_TYPE.default : ARROW_TYPE.info, next.from, next.to)
  $("moves").innerHTML = moveListHtml(sb.hist, sb.hist.length, sb.pv.slice(sb.idx).map(m => m.san), sb.base)
  const atEnd = sb.idx >= sb.pv.length
  $("rNext").disabled = atEnd
  $("rPrev").disabled = sb.idx === 0
  if (sb.idx === 0) setStatus(`Klick auf ▶, um die Fortsetzung Zug für Zug anzusehen.${next ? " Als Erstes: " + describeMove(next) : ""}`)
  else setStatus(atEnd ? describeMove(last).replace(/\.$/, "") + " – Ende der berechneten Variante. Übernimm selbst oder geh zurück." : describeMove(last))
  if (atEnd) stopRefuteAuto()
  // Ist deine Seite am Zug, kannst du hier selbst eingreifen
  if (sbMine() && !c.isGameOver()) enableInput(); else board.disableMoveInput()
}
function refuteStep(d) {
  if (!S.sb || !S.sb.replay) return
  S.sb.idx = Math.max(0, Math.min(S.sb.pv.length, S.sb.idx + d))
  renderRefute(true)
}
function stopRefuteAuto() {
  clearInterval(S.refuteTimer); S.refuteTimer = null
  $("rAuto").textContent = "Automatisch abspielen"
}
$("rNext").onclick = () => { stopRefuteAuto(); refuteStep(1) }
$("rPrev").onclick = () => { stopRefuteAuto(); refuteStep(-1) }
$("rFirst").onclick = () => { stopRefuteAuto(); S.sb.idx = 0; renderRefute(false) }
$("rLast").onclick = () => { stopRefuteAuto(); S.sb.idx = S.sb.pv.length; renderRefute(false) }
$("rAuto").onclick = () => {
  if (S.refuteTimer) return stopRefuteAuto()
  if (S.sb.idx >= S.sb.pv.length) S.sb.idx = 0
  $("rAuto").textContent = "Anhalten"
  refuteStep(1)
  S.refuteTimer = setInterval(() => refuteStep(1), 2800)
}
document.addEventListener("keydown", e => {
  if (S.mode !== "sandbox" || !S.sb || !S.sb.replay) return
  if (e.key === "ArrowRight") { stopRefuteAuto(); refuteStep(1) }
  if (e.key === "ArrowLeft") { stopRefuteAuto(); refuteStep(-1) }
})
// Abspielen beenden, wenn du übernimmst oder zurückgehst
function leaveReplay() {
  stopRefuteAuto()
  clearPremove()
  if (S.sb) S.sb.replay = false
  $("sbControls").classList.add("hidden")
}

// Nächster Schritt im Sandkasten: du ziehst, oder Stockfish antwortet mit voller Stärke
async function sbNext(quiet = false) {
  const c = S.sb.chess
  sbMoves()
  if (c.isGameOver()) {
    board.disableMoveInput()
    return setStatus(c.isCheckmate() ? (sbMine() ? "Schachmatt – so schnell kann es gehen." : "Schachmatt – du hast gewonnen!") : "Remis.")
  }
  if (sbMine()) {
    if (!quiet) setStatus(c.inCheck() ? "Du stehst im Schach!" : "Du bist am Zug. Der Computer spielt mit voller Stärke.")
    enableInput()
    runPremove()
    return
  }
  if (S.sb.phase === "pick") board.disableMoveInput(); else enableInput()
  setStatus("Der Computer denkt …")
  const token = S.token
  const r = await engine().run(c.fen(), {movetime: 900})
  if (token !== S.token || !r.best || r.best === "(none)") return
  const side = c.turn()
  const mv = uciMove(c, r.best)
  S.sb.hist.push(mv.san)
  board.setPosition(c.fen(), true)
  board.removeArrows()
  showLastMove(mv.from, mv.to)
  $("sbEval").innerHTML = `Der Computer spielt ${moveLabelFrom(mv)}. Stand: <b>${fmtEval(r, side)}</b>`
  sbNext()
}

function sandboxUserMove(san) {
  if (S.sb.phase === "pick") return whatIfChosen(san), true
  if (S.sb.both) return sbBothMove(san)
  leaveReplay()
  clearTimeout(S.sbTimer)
  S.token++ // laufendes Abspielen abbrechen
  board.removeArrows()
  const mv = S.sb.chess.move(san)
  S.sb.hist.push(mv.san)
  showLastMove(mv.from, mv.to)
  $("sbTitle").textContent = "Du hast übernommen – der Computer antwortet"
  setTimeout(() => sbNext(), 250)
  return true
}

function exitSandbox() {
  leaveReplay()
  clearTimeout(S.sbTimer)
  S.token++
  if (S.engine) S.engine.stop()
  const kind = S.sb && S.sb.kind
  S.mode = "train"
  S.view = null; histUi()
  orient(S.rep.side)
  $("sandbox").classList.add("hidden")
  $("trainControls").classList.remove("hidden")
  board.setPosition(S.chess.fen(), true)
  clearHelpers()
  showLastMove(S.node.from, S.node.to)
  $("moves").innerHTML = moveListHtml(S.history)
  if (S.finished) {
    $("finish").classList.remove("hidden")
    return setStatus("Zurück am Ende der Variante.")
  }
  yourTurn(true)
  setStatus(kind === "wrong" ? "Zurück in der Variante – finde den besseren Zug." : "Zurück in der Variante – du bist am Zug.")
}

$("btnWhy").onclick = () => enterSandbox("why")
$("btnTry").onclick = () => enterSandbox("try")
function takeOver() {
  if (S.mode !== "sandbox") return
  leaveReplay()
  clearTimeout(S.sbTimer)
  S.token++
  if (S.engine) S.engine.stop()
  board.removeArrows()
  $("sbTitle").textContent = "Du hast übernommen – der Computer antwortet"
  sbNext()
}

// ---------- Was wäre, wenn der Gegner anders zieht? ----------
// Du nimmst den letzten Computerzug zurück und spielst selbst einen anderen.
function updateWhatIf() {
  $("btnWhatIf").disabled = !(S.node && S.node.parent && S.node.color !== S.rep.side)
}
function startWhatIf() {
  histBack()
  const book = S.node
  if (!book || !book.parent || book.color === S.rep.side) return
  clearTimeout(S.replyTimer); clearTimeout(S.sbTimer)
  S.token++
  if (S.engine) S.engine.stop()
  leaveReplay()
  const opp = book.color
  S.sb = {chess: new Chess(book.parent.fen), hist: S.history.slice(0, -1), base: S.history.length - 1,
    side: opp, phase: "pick", book, kind: "whatif"}
  S.mode = "sandbox"
  S.view = null; histUi()
  orient(S.rep.side)
  board.setPosition(book.parent.fen, true)
  clearHelpers(); setHint("")
  showLastMove(book.parent.from, book.parent.to)
  $("wrongBox").classList.add("hidden")
  $("finish").classList.add("hidden")
  $("trainControls").classList.add("hidden")
  $("sandbox").classList.remove("hidden")
  $("sbTitle").textContent = `Was wäre, wenn ${SIDE_NAME[opp]} anders zieht?`
  $("sbEval").innerHTML = `Der Computer hat <b>${moveLabel(book)}</b> gespielt. Zieh jetzt selbst eine ${opp === "w" ? "weiße" : "schwarze"} Figur – danach vergleichen wir deinen Zug mit seinem.`
  setStatus(`Du ziehst jetzt für ${SIDE_NAME[opp]}.`)
  setSbButtons([["Zurück zur Variante", exitSandbox, true]])
  sbMoves()
  enableInput()
}

async function whatIfChosen(san) {
  const sb = S.sb
  const mv = sb.chess.move(san)
  sb.hist.push(mv.san)
  Object.assign(sb, {phase: "chosen", tried: de(mv.san), altMove: mv, altFen: sb.chess.fen(), altHist: [...sb.hist]})
  board.disableMoveInput()
  showLastMove(mv.from, mv.to)
  sbMoves()
  const opp = mv.color, toMove = sb.chess.turn(), same = mv.san === sb.book.san
  const altLabel = moveLabelFrom(mv), bookLabel = moveLabel(sb.book)
  $("sbTitle").textContent = same ? `${altLabel} – genau der Zug des Computers` : `${altLabel} statt ${bookLabel}`
  $("sbEval").textContent = "Der Computer vergleicht die beiden Züge …"
  setStatus("Wie soll es weitergehen? Wähle unten aus.")
  setSbButtons([
    ["▶ Beste Fortsetzung zeigen", whatIfReplay, true],
    [`Ich spiele ${SIDE_NAME[opp]} weiter`, () => whatIfPlay(opp)],
    [`Ich spiele ${SIDE_NAME[S.rep.side]} weiter`, () => whatIfPlay(S.rep.side)],
    ["Ich ziehe für beide Seiten", whatIfBoth],
    ["↶ Zug zurück", sbTakeBack],
    ["💡 Besten Zug zeigen", sbBest],
    ["Anderen Zug probieren", startWhatIf],
    ["Zurück zur Variante", exitSandbox]
  ])
  const token = S.token
  const rAlt = await engine().run(sb.altFen, {depth: 14})
  const rBook = same ? rAlt : await engine().run(sb.book.fen, {depth: 14})
  if (token !== S.token) return
  // Wert aus Sicht des Gegners (beide Stellungen: dieselbe Seite am Zug)
  const val = r => (toMove === opp ? 1 : -1) * (r.mate !== null ? Math.sign(r.mate) * 100000 : r.score)
  const diff = val(rAlt) - val(rBook)
  let txt = `Nach ${altLabel}: <b>${fmtAbs(rAlt, toMove)}</b>`
  if (!same) {
    txt += `<br>Nach dem Computerzug ${bookLabel}: <b>${fmtAbs(rBook, toMove)}</b><br><br>`
    const big = Math.abs(diff) >= 50000
    if (diff < -50) txt += `Für ${SIDE_NAME[opp]} ist ${bookLabel} ${big ? "deutlich" : "etwa " + pawns(-diff) + " Bauern"} besser – deshalb spielt der Computer ihn.`
    else if (diff <= 50) txt += `Beide Züge sind ungefähr gleich gut. Der Computer folgt der Repertoire-Variante.`
    else txt += `Guter Riecher: ${altLabel} ist für ${SIDE_NAME[opp]} sogar ${big ? "deutlich" : "etwa " + pawns(diff) + " Bauern"} besser. Der Computer spielt in dieser Variante bewusst ${bookLabel}, weil das ein typischer Zug von Anfängern ist.`
  }
  if (sb.book.note && !same) txt += `<br><span class="muted">Zum Computerzug: ${sb.book.note}</span>`
  $("sbEval").innerHTML = txt
}

// Zurück zur Stellung direkt nach deinem Gegnerzug
function resetToAlt() {
  const sb = S.sb
  clearTimeout(S.sbTimer)
  S.token++
  if (S.engine) S.engine.stop()
  leaveReplay()
  sb.chess = new Chess(sb.altFen)
  sb.hist = [...sb.altHist]
  board.setPosition(sb.altFen, true)
  board.removeArrows()
  showLastMove(sb.altMove.from, sb.altMove.to)
}
function whatIfReplay() {
  resetToAlt()
  S.sb.side = S.rep.side
  orient(S.rep.side)
  replayRefutation(`Beste Fortsetzung nach ${S.sb.tried}`)
}
function whatIfPlay(side) {
  resetToAlt()
  S.sb.both = false
  S.sb.side = side // Brett bleibt wie gewohnt ausgerichtet
  const other = side === "w" ? "b" : "w"
  $("sbTitle").textContent = `Du spielst ${SIDE_NAME[side]}, der Computer ${SIDE_NAME[other]}`
  sbNext()
}
$("btnWhatIf").onclick = () => S.mode === "train" && myTurn() && startWhatIf()
// Taste ← im Training: einen Schritt zurück, also den letzten Gegnerzug zurücknehmen und selbst ziehen
document.addEventListener("keydown", e => {
  if (e.key !== "ArrowLeft" || S.mode !== "train" || $("viewPlay").classList.contains("hidden")) return
  if (e.target.closest && e.target.closest("textarea, input, select")) return
  if (e.shiftKey || S.view !== null) return // Züge nachsehen (siehe histGo)
  if (!$("btnWhatIf").disabled && myTurn()) { e.preventDefault(); startWhatIf() }
})

// Du ziehst für Weiß und Schwarz, der Computer bewertet nur die Stellung
function whatIfBoth() {
  resetToAlt()
  Object.assign(S.sb, {both: true, side: S.sb.chess.turn()})
  $("sbTitle").textContent = "Du ziehst für beide Seiten"
  setSbButtons([["↶ Zug zurück", sbTakeBack], ["💡 Besten Zug zeigen", sbBest], ["Anderen Zug probieren", startWhatIf], ["Zurück zur Variante", exitSandbox, true]])
  sbBothTurn()
}
function sbBothMove(san) {
  S.token++
  if (S.engine) S.engine.stop()
  const mv = S.sb.chess.move(san)
  S.sb.hist.push(mv.san)
  showLastMove(mv.from, mv.to)
  setHint("")
  setTimeout(sbBothTurn, 0)
  return true
}
function sbBothUndo() {
  const sb = S.sb
  if (!sb || !sb.both || sb.hist.length <= sb.base) return
  S.token++
  if (S.engine) S.engine.stop()
  // Der erste eigene Zug liegt nicht in der Zugliste des Bretts: dann zur Stellung vor dem Gegnerzug
  const back = sb.chess.undo() || (sb.book && sb.hist.length - 1 === sb.base && (sb.chess = new Chess(sb.book.parent.fen), {}))
  if (!back) return
  sb.hist.pop()
  board.setPosition(sb.chess.fen(), true)
  const last = sb.chess.history({verbose: true}).slice(-1)[0] || (sb.book && sb.hist.length === sb.base ? sb.book.parent : null)
  if (last && last.from) showLastMove(last.from, last.to); else clearHelpers()
  setHint("")
  sbBothTurn()
}
async function sbBothTurn() {
  const sb = S.sb, c = sb.chess
  sb.side = c.turn() // die Seite am Zug darf ziehen
  sbMoves()
  board.removeArrows()
  if (c.isGameOver()) {
    board.disableMoveInput()
    return setStatus(c.isCheckmate() ? `Schachmatt – ${SIDE_NAME[c.turn() === "w" ? "b" : "w"]} gewinnt.` : "Remis.")
  }
  setStatus(`${SIDE_NAME[c.turn()]} ist am Zug – zieh selbst.${c.inCheck() ? " Schach!" : ""}`)
  enableInput()
  const token = S.token, fen = c.fen()
  $("sbEval").textContent = "Der Computer bewertet die Stellung …"
  const r = await engine().run(fen, {depth: 13})
  if (token !== S.token || S.sb !== sb || c.fen() !== fen) return
  $("sbEval").innerHTML = `Stand: <b>${fmtAbs(r, c.turn())}</b><br><span class="muted">Mit „↶ Zug zurück“ nimmst du Züge zurück, mit „💡 Besten Zug zeigen“ siehst du, was der Computer spielen würde.</span>`
}

// Im Sandkasten einen Schritt zurück: der Computer zieht dann nicht mehr, du ziehst für beide Seiten
function sbTakeBack() {
  const sb = S.sb
  if (S.mode !== "sandbox" || !sb || sb.phase === "pick") return
  leaveReplay()
  clearTimeout(S.sbTimer)
  if (!sb.both) {
    sb.both = true
    $("sbTitle").textContent = "Du ziehst für beide Seiten"
    setSbButtons([["↶ Zug zurück", sbTakeBack], ["💡 Besten Zug zeigen", sbBest],
      [`Gegen den Computer weiter (du: ${SIDE_NAME[S.rep.side]})`, sbVsComputer], ["Zurück zur Variante", exitSandbox, true]])
  }
  sbBothUndo()
}
function sbVsComputer() {
  const sb = S.sb
  S.token++
  if (S.engine) S.engine.stop()
  sb.both = false
  sb.side = S.rep.side
  $("sbTitle").textContent = `Du spielst ${SIDE_NAME[sb.side]}, der Computer ${SIDE_NAME[sb.side === "w" ? "b" : "w"]}`
  setSbButtons([["↶ Zug zurück", sbTakeBack], ["💡 Besten Zug zeigen", sbBest], ["Zurück zur Variante", exitSandbox, true]])
  sbNext()
}
document.addEventListener("keydown", e => {
  if (e.key !== "ArrowLeft" || S.mode !== "sandbox" || !S.sb || S.sb.replay || S.sb.phase === "pick") return
  if (e.target.closest && e.target.closest("textarea, input, select")) return
  e.preventDefault(); sbTakeBack()
})

// Bester Zug laut Stockfish für die Seite am Zug, als Pfeil auf dem Brett
async function engineBest(chess) {
  const fen = chess.fen(), token = S.token
  if (chess.isGameOver()) return
  setHint("Der Computer sucht den besten Zug …")
  const r = await engine().run(fen, {depth: 15})
  if (token !== S.token || cur().fen() !== fen || !r.best || r.best === "(none)") return
  let mv
  try { mv = uciMove(new Chess(fen), r.best) } catch { return }
  board.removeArrows()
  board.addArrow(ARROW_TYPE.default, mv.from, mv.to)
  setHint(`<b>Bester Zug für ${SIDE_NAME[mv.color]}: ${moveLabelFrom(mv)}</b><br>Danach: ${fmtAbs(r, mv.color)}`)
}
const sbBest = () => S.sb && engineBest(S.sb.chess)

// ---------- Eröffnungs-Bibliothek ----------
const epdOf = fen => fen.split(" ").slice(0, 4).join(" ") // ohne Zugzähler, damit Zugumstellungen gefunden werden
let BOOK = null
// Stellung → {name, fam, next}. Wird beim ersten freien Spiel einmal aufgebaut.
function book() {
  if (BOOK) return BOOK
  BOOK = new Map()
  const entry = fen => {
    const k = epdOf(fen)
    if (!BOOK.has(k)) BOOK.set(k, {name: null, fam: null, next: new Map()})
    return BOOK.get(k)
  }
  for (const fam of OPENINGS) for (const line of fam.lines) {
    const c = new Chess()
    let e = entry(c.fen())
    for (const m of parseLine(line.moves)) {
      const mv = c.move(m.san)
      const n = entry(c.fen())
      if (!e.next.has(mv.san)) e.next.set(mv.san, n)
      if (m.label !== undefined && !n.name) {
        n.name = m.label ? `${fam.name} – ${m.label}` : fam.name
        n.fam = fam
      } else if (!n.fam && e.fam) n.fam = e.fam
      e = n
    }
  }
  for (const [moves, name] of GENERIC) {
    const c = new Chess()
    moves.split(" ").forEach(san => c.move(san))
    const e = entry(c.fen())
    if (!e.name) e.name = name
  }
  return BOOK
}

// Erkennt die Eröffnung einer Zugfolge über die Stellungen, nicht über die Zugreihenfolge
function detectOpening(history) {
  const c = new Chess()
  let e = book().get(epdOf(c.fen()))
  let name = null, fam = null, ply = 0
  history.forEach((san, i) => {
    c.move(san)
    e = book().get(epdOf(c.fen())) || null
    if (!e) return
    ply = i + 1
    if (e.name) { name = e.name; fam = e.fam }
    else if (e.fam) { if (e.fam !== fam) name = e.fam.name; fam = e.fam } // über Zugumstellung erreicht
  })
  return {name, fam, ply, inBook: !!e, next: e ? [...e.next] : []}
}

// Alle Stellungen eines Repertoires, damit Zugumstellungen ebenfalls passen
function repIndex(rep) {
  if (rep.index) return rep.index
  rep.index = new Map()
  const walk = n => { rep.index.set(epdOf(n.fen), n); n.children.forEach(walk) }
  walk(rep.root)
  return rep.index
}
// Die tiefste Stellung der Partie, die im Repertoire vorkommt
function deepestNode(rep, history = S.game && S.game.moves || []) {
  if (S.game && S.game.start && history === S.game.moves) return null // eigene Stellung: kein Repertoire-Bezug
  const idx = repIndex(rep), c = new Chess()
  let node = null
  for (const san of history) {
    c.move(san)
    node = idx.get(epdOf(c.fen())) || node
  }
  return node
}
const linesThroughGame = rep => (deepestNode(rep) || {lines: []}).lines

// Macht aus einer Bibliotheks-Eröffnung ein normales Repertoire: Ansehen, Üben und Statistik laufen darüber
const opReps = {}
function openingRep(fam, side) {
  const id = `op_${fam.id}_${side}`
  if (opReps[id]) return opReps[id]
  const lines = fam.lines.map(l => ({freq: 2, ...l}))
  const rep = {id, generated: true, family: fam, name: fam.name, side, summary: fam.summary, ideas: fam.ideas, lines,
    short: "Aus der Eröffnungs-Bibliothek"}
  const {root} = buildTree(rep, Chess)
  rep.root = root
  lines.forEach(l => { lineById[l.id] = l; l.rep = rep })
  rep.keyPly = lines[0].parsed.findIndex(m => m.label !== undefined) + 1
  return (opReps[id] = rep)
}
function findRep(id) {
  const rep = REPERTOIRES.find(r => r.id === id)
  if (rep) return rep
  const m = id.match(/^op_(\w+)_([wb])$/)
  const fam = m && OPENINGS.find(f => f.id === m[1])
  return fam ? openingRep(fam, m[2]) : null
}

// ---------- Freies Spiel: du ziehst, der Trainer erkennt die Eröffnung und rechnet mit ----------
const GKEY = "schach-trainer-game-v1"
// Bereich „Stellung analysieren“ (#stellung): Foto oder selbst aufgebaute Stellung, eigener Speicher,
// damit „Neue Partie“ im freien Spiel die Foto-Stellung nicht löscht (Wunsch HP, 28.11.2026)
const STKEY = "schach-trainer-stellung-v1"
const inStellung = () => S.mode === "game" && !!S.game && S.game.bereich === "stellung"
function saveGame() {
  const d = {moves: S.history, ai: S.game.ai, flip: board.getOrientation() === COLOR.black}
  if (S.game.bereich === "stellung") Object.assign(d, {start: S.game.start || null, quelle: S.game.quelle || null, foto: S.game.foto || null})
  save(S.game.bereich === "stellung" ? STKEY : GKEY, d)
}
// Bis 28.11.2026 lag die Foto-Stellung im Speicher des freien Spiels: einmalig umziehen
function migrateGame() {
  const g = load(GKEY, {})
  if (!g.start) return
  if (!load(STKEY, {}).start) save(STKEY, {moves: g.moves || [], ai: g.ai || "", flip: !!g.flip, start: g.start, quelle: g.quelle || null})
  save(GKEY, {ai: g.ai || ""})
}
function setGameUi(on) {
  leaveEditor()
  $("gameBox").classList.toggle("hidden", !on)
  $("gOppWrap").classList.toggle("hidden", !on)
  $("gFlip").classList.toggle("hidden", !on)
  $("gEdit").classList.toggle("hidden", !on || !inStellung())
  $("gPhoto").classList.toggle("hidden", !on || !inStellung())
  $("btnSkip").classList.toggle("hidden", on)
  $("skillWrap").classList.remove("hidden")
  $("btnRestart").textContent = !on ? "Neu starten" : inStellung() ? "📷 Neues Foto" : "Neue Partie"
}
function startGame(bereich = "spiel") {
  stopAll()
  migrateGame()
  const stellung = bereich === "stellung"
  const saved = load(stellung ? STKEY : GKEY, {})
  S.mode = "game"
  S.view = null; histUi()
  whyReset()
  S.rep = null
  // Freies Spiel: immer Grundstellung. Stellung analysieren: Foto- oder Editor-Stellung
  let start = stellung && saved.start || null
  try { S.chess = new Chess(start || undefined) } catch { S.chess = new Chess(); start = null }
  S.history = []
  S.game = {bereich, ai: saved.ai || "", moves: S.history, start, quelle: start ? saved.quelle : null, foto: start && saved.foto || null}
  S.busy = false
  for (const san of saved.moves || []) {
    try { S.history.push(S.chess.move(san).san) } catch { break }
  }
  clearPremove()
  show("viewPlay")
  const titel = stellung ? "Stellung analysieren" : "Freies Spiel"
  crumbs([["Übersicht", "#"], [titel]])
  setGameUi(true)
  $("modeLabel").textContent = titel
  $("youPlay").textContent = ""
  $("lineTitle").textContent = ""
  $("cands").textContent = ""
  for (const id of ["demoControls", "freeHelp", "trainControls", "finish", "wrongBox", "sandbox"]) $(id).classList.add("hidden")
  $("freeControls").classList.remove("hidden")
  setHint(""); setNote("")
  $("gOpp").value = S.game.ai
  $("gArrows").checked = settings.gameArrows
  $("skill").value = settings.skill
  $("skillVal").textContent = settings.skill
  const side = S.game.ai ? (S.game.ai === "w" ? COLOR.black : COLOR.white) : saved.flip ? COLOR.black : COLOR.white
  if (board.getOrientation() !== side) board.setOrientation(side)
  board.setPosition(S.chess.fen(), false)
  clearHelpers()
  gameShowLast()
  gameNext()
}
function newGame() {
  if (inStellung()) return $("gPhotoInput").click() // dort heißt der Knopf „Neues Foto“
  stopAll()
  save(GKEY, {ai: S.game.ai})
  startGame()
}
// Stellung analysieren: alle Züge zurücknehmen, die Stellung vom Foto bleibt
function resetToStart() {
  if (!S.game.start) return
  stopAll(); stopAnalysis(); clearPremove()
  S.chess = new Chess(S.game.start)
  S.history = []
  S.game.moves = S.history
  board.setPosition(S.game.start, true)
  clearHelpers(); showLastMove()
  gameNext()
}
function gameShowLast() {
  const last = S.chess.history({verbose: true}).at(-1)
  last ? showLastMove(last.from, last.to) : showLastMove()
}
function gameUserMove(san) {
  stopAnalysis()
  const mv = S.chess.move(san)
  S.history.push(mv.san)
  clearHelpers(); setHint("")
  showLastMove(mv.from, mv.to)
  S.replyTimer = setTimeout(gameNext, 30)
  return true
}
function gameNext() {
  saveGame()
  $("moves").innerHTML = gameMovesHtml()
  $("fUndo").disabled = !S.history.length
  $("skillWrap").classList.toggle("hidden", !S.game.ai)
  renderOpening()
  if (inStellung() && !S.game.start) {
    board.disableMoveInput()
    $("bestBox").innerHTML = `<div class="muted">Sobald eine Stellung da ist, stehen hier die besten Züge.</div>`
    return setStatus("📷 Foto einlesen oder ✏️ Stellung aufbauen")
  }
  if (S.chess.isGameOver()) {
    board.disableMoveInput()
    $("bestBox").innerHTML = `<div class="muted">Die Partie ist beendet.</div>`
    return setStatus(gameEndText(), "good")
  }
  if (!board.isMoveInputEnabled()) enableInput()
  if (S.game.ai === S.chess.turn()) return gameAiMove()
  const check = S.chess.inCheck() ? " Schach!" : ""
  setStatus(S.game.ai ? `Du bist am Zug.${check}` : `${SIDE_NAME[S.chess.turn()]} ist am Zug.${check}`)
  gameAnalyze()
  runPremove()
}
function gameEndText() {
  if (!S.chess.isCheckmate()) return S.chess.isStalemate() ? "Patt – Remis." : "Remis."
  return `Schachmatt – ${SIDE_NAME[S.chess.turn() === "w" ? "b" : "w"]} gewinnt.`
}
function gameAiMove() {
  setStatus("Computer denkt …")
  $("bestBox").innerHTML = `<div class="muted">Nach dem Computerzug geht es hier weiter.</div>`
  const token = S.token
  engine().run(S.chess.fen(), {movetime: 300 + settings.skill * 60, skill: settings.skill}).then(({best: uci}) => {
    if (token !== S.token || !uci || uci === "(none)") return
    const mv = uciMove(S.chess, uci)
    S.history.push(mv.san)
    board.setPosition(S.chess.fen(), true)
    clearHelpers()
    showLastMove(mv.from, mv.to)
    gameNext()
  })
}
function gameUndo() {
  if (!S.history.length) return
  stopAll()
  // Gegen den Computer zurück bis zu deinem letzten Zug
  let n = S.game.ai && S.game.ai !== S.chess.turn() ? 2 : 1
  while (n-- > 0 && S.history.length) { S.chess.undo(); S.history.pop() }
  board.setPosition(S.chess.fen(), true)
  clearHelpers()
  gameShowLast()
  clearPremove()
  gameNext()
}

// Bester Zug der Seite am Zug und die beste Antwort der Gegenseite
function stopAnalysis() {
  S.anaId = (S.anaId || 0) + 1
  if (S.anaBusy) engine().stop()
  S.anaBusy = false
}
function gameAnalyze() {
  stopAnalysis()
  const fen = S.chess.fen(), id = S.anaId, token = S.token
  const live = () => id === S.anaId && token === S.token && S.mode === "game"
  $("bestBox").innerHTML = `<div class="muted">Der Computer rechnet …</div>`
  S.anaKey = ""
  S.anaBusy = true
  engine().run(fen, {depth: 16, skip: () => !live(), onInfo: (r, depth) => { if (live() && depth >= 8) renderBest(fen, r) }}).then(r => {
    if (!live()) return
    S.anaBusy = false
    renderBest(fen, r)
  })
}
function renderBest(fen, r) {
  const c = new Chess(fen), turn = c.turn()
  if (!r.pv.length) return
  let first, reply = null
  try {
    first = uciMove(c, r.pv[0])
    if (r.pv[1]) reply = uciMove(c, r.pv[1])
  } catch { return }
  const row = (side, mv, tag) => `<div class="bm-row"><i class="bm-dot ${side === turn ? "first" : "second"}"></i>
    <span class="bm-side">${SIDE_NAME[side]}</span><b>${mv ? moveLabelFrom(mv) : "–"}</b><span class="bm-tag">${tag}</span></div>`
  const other = turn === "w" ? "b" : "w"
  const rows = {[turn]: row(turn, first, "am Zug"), [other]: row(other, reply, reply ? "beste Antwort" : "keine Antwort")}
  const white = (turn === "w" ? 1 : -1) * (r.mate !== null ? Math.sign(r.mate) * 100000 : r.score)
  $("bestBox").innerHTML = `${rows.w}${rows.b}<div class="bm-eval">${gauge(white)}<span>${fmtAbs(r, turn)}</span></div>`
  // Pfeile nur neu zeichnen, wenn sich die Züge ändern: Das Brett bleibt sonst ruhig
  const key = first.san + (reply ? reply.san : "") + settings.gameArrows
  if (key === S.anaKey) return
  S.anaKey = key
  board.removeArrows()
  if (!settings.gameArrows) return
  board.addArrow(ARROW_TYPE.default, first.from, first.to)
  if (reply) board.addArrow(ARROW_TYPE.info, reply.from, reply.to)
}

// Die Eröffnungs-Anzeige neben dem Brett
function renderOpening() {
  if (inStellung() && !S.game.start) {
    $("opBox").innerHTML = `<div class="op-name">Noch keine Stellung</div>
      <div class="op-sub">Fotografiere ein echtes Brett oder einen Bildschirm, oder stell die Figuren selbst auf. Ein Bild kannst du auch mit ⌘V einfügen.</div>
      <div class="btn-row wrap"><button class="btn small primary" data-photo="1">📷 Foto einlesen</button><button class="btn small" data-edit="1">✏️ Stellung aufbauen</button></div>`
    return
  }
  if (S.game.start) {
    // Solange noch kein Zug gemacht ist, lässt sich direkt hier umstellen, wer am Zug ist
    // (ein Foto zeigt das nicht, siehe openEditor)
    const t = S.chess.turn()
    const turnRow = S.history.length ? "" : `<div class="edit-row op-turn"><span>Am Zug:</span><span class="seg">` +
      ["w", "b"].map(s => `<button data-turn="${s}" class="${s === t ? "on" : ""}">${SIDE_NAME[s]}</button>`).join("") + `</span></div>`
    const foto = S.game.foto ? `<img class="op-foto" src="${S.game.foto}" alt="Dein Foto" title="Klick: größer/kleiner">` : ""
    const vonFoto = S.game.quelle === "foto"
    const back = S.history.length ? `<button class="btn small primary" data-back="1">↺ Zurück zur ${vonFoto ? "Foto-Stellung" : "Ausgangsstellung"}</button>` : ""
    $("opBox").innerHTML = `<div class="op-name">${vonFoto ? "Stellung vom Foto" : "Eigene Stellung"}</div>${foto}
      <div class="op-sub">${vonFoto ? "Vom Foto übernommen" : "Selbst aufgebaut"}. Die Eröffnungserkennung ist dafür aus.</div>
      ${turnRow}
      <div class="btn-row wrap">${back}<button class="btn small" data-edit="1">✏️ Stellung ändern</button></div>`
    return
  }
  const d = detectOpening(S.history)
  let h
  if (!S.history.length) h = `<div class="op-name">Grundstellung</div><div class="op-sub">Mach den ersten Zug, dann erkenne ich die Eröffnung.</div>`
  else if (!d.name) h = `<div class="op-name">Keine bekannte Eröffnung</div>`
  else {
    const title = d.fam ? `<button class="op-name link" data-learn="1" title="Diese Eröffnung lernen">${d.name}</button>` : `<div class="op-name">${d.name}</div>`
    h = title
    if (!d.inBook) h += `<div class="op-sub">Theorie verlassen nach ${plyLabel(d.ply)}</div>`
    if (d.fam) h += `<div class="op-sub">${d.fam.summary}</div><button class="btn small primary" data-learn="1">📖 Diese Eröffnung lernen</button>`
  }
  // Nur zeigen, was noch zur Partie passt: nicht Caro-Kann, weil 1.e4 auch dort vorkommt
  const here = S.chess.fen()
  const hits = REPERTOIRES.map(rep => ({rep, node: deepestNode(rep)}))
    .filter(({rep, node}) => node && (node.ply >= 6 || repIndex(rep).has(epdOf(here))))
  if (hits.length) {
    h += `<div class="op-rep"><span>Dein Repertoire:</span>` + hits.map(({rep, node}) =>
      `<button class="chip" data-rep="${rep.id}">${rep.name} · ${SIDE_NAME[rep.side]} <span>${node.lines.length}</span></button>`).join("") + `</div>`
  }
  if (d.next.length) {
    const n = S.history.length + 1, num = n % 2 ? `${(n + 1) / 2}.` : `${n / 2}…`
    h += `<div class="op-next"><span>Theorie von hier:</span>` + d.next.slice(0, 8).map(([san, e]) => {
      const short = e.name && e.name !== d.name ? `<span>${e.name.split(" – ").pop()}</span>` : ""
      return `<button class="chip" data-san="${san}" title="Zug ausführen">${num}${de(san)} ${short}</button>`
    }).join("") + `</div>`
  }
  $("opBox").innerHTML = h
}
function plyLabel(ply) {
  const san = S.history[ply - 1], n = Math.ceil(ply / 2)
  return ply % 2 ? `${n}.${de(san)}` : `${n}…${de(san)}`
}
$("opBox").onclick = e => {
  if (e.target.classList.contains("op-foto")) return e.target.classList.toggle("big")
  const el = e.target.closest("button")
  if (!el) return
  if (el.dataset.edit) return editStartPosition()
  if (el.dataset.photo) return $("gPhotoInput").click()
  if (el.dataset.back) return resetToStart()
  if (el.dataset.turn) return setStartTurn(el.dataset.turn)
  if (el.dataset.reset) return newGame()
  if (el.dataset.learn) {
    const fam = detectOpening(S.history).fam
    if (!fam) return
    const rep = openingRep(fam, S.game.ai ? mySide() : fam.side)
    S.highlight = new Set(linesThroughGame(rep))
    location.hash = "rep/" + rep.id
  } else if (el.dataset.rep) {
    const rep = findRep(el.dataset.rep)
    S.highlight = new Set(linesThroughGame(rep))
    location.hash = "rep/" + rep.id
  } else if (el.dataset.san) {
    if (S.chess.isGameOver() || S.game.ai === S.chess.turn()) return
    gameUserMove(el.dataset.san)
    board.setPosition(S.chess.fen(), true)
  }
}
$("gOpp").onchange = e => {
  stopAll()
  S.game.ai = e.target.value
  clearPremove(); clearHelpers()
  if (S.game.ai) {
    const side = S.game.ai === "w" ? COLOR.black : COLOR.white
    if (board.getOrientation() !== side) board.setOrientation(side)
  }
  updateMaterial(S.chess.fen())
  gameNext()
}
$("gFlip").onclick = () => {
  board.setOrientation(board.getOrientation() === COLOR.white ? COLOR.black : COLOR.white)
  saveGame()
}
$("gArrows").onchange = e => {
  settings.gameArrows = e.target.checked
  save(SKEY, settings)
  if (S.mode !== "game" || S.chess.isGameOver() || S.game.ai === S.chess.turn()) return
  board.removeArrows()
  gameAnalyze()
}

// ---------- Buttons & Routing ----------
$("btnLearnNew").onclick = () => { const l = nextNewLine(S.rep); if (l) startDemo(l) }
$("btnReview").onclick = () => (S.round = null, startTrain(S.rep, seenIds(S.rep), "review"))
$("btnAll").onclick = () => (S.round = null, startTrain(S.rep, S.rep.lines.map(l => l.id), "all"))
$("pickTrain").onclick = () => { S.round = null; if (selected(S.rep).length) startTrain(S.rep, selected(S.rep), "custom") }
$("pickClear").onclick = () => { selection[S.rep.id] = []; save(SELKEY, selection); renderRep(S.rep) }
$("btnRestart").onclick = () => {
  if (S.mode === "game") newGame()
  else if (S.mode === "demo") startDemo(S.demoLine)
  else if (S.mode === "free") startFree(S.line.end.fen, S.line)
  else startTrain(S.rep, S.allowed, S.kind, S.target)
}
$("btnBack").onclick = () => { location.hash = S.mode === "game" ? "" : "rep/" + S.rep.id }
// Nächste Variante: bei einzelner Variante die folgende in der Liste, sonst eine neue aus der Auswahl
$("btnSkip").onclick = () => {
  const rep = S.rep
  const cur = S.mode === "demo" ? S.demoLine : S.mode === "free" ? S.line : S.kind === "line" ? lineById[S.allowed[0]] : null
  if (cur) {
    const next = rep.lines[(rep.lines.indexOf(cur) + 1) % rep.lines.length]
    return S.mode === "demo" ? startDemo(next) : startTrain(rep, [next.id], "line")
  }
  startTrain(rep, S.allowed, S.kind, nextInOrder())
}
$("resetAll").onclick = () => {
  if (confirm("Wirklich den gesamten Lernfortschritt löschen?")) { progress = {}; save(PKEY, progress); renderHome() }
}

// Quiz (quiz/quiz.js): Aufgaben erst beim ersten Öffnen laden (data/quiz.js, gut 400 KB)
let QZ = null
async function startQuiz() {
  show("viewQuiz")
  crumbs([["Übersicht", "#"], ["Quiz"]])
  if (!QZ) {
    $("qStatus").textContent = "Aufgaben werden geladen …"
    const {QUIZ} = await import("./data/quiz.js")
    appStand().then(s => { $("qStand").textContent = "Stand der App: " + s })
    QZ = initQuiz({$, Chess, Chessboard, COLOR, INPUT_EVENT_TYPE, Markers, Arrows, ARROW_TYPE, engine, de, load, save, MK, QUIZ, haptik, haptikJetzt, iosVersion, PIECE_SPRITE})
  }
  QZ.open()
}

function route() {
  const h = location.hash.replace(/^#/, "")
  if (h === "spiel") return startGame()
  if (h === "quiz") return startQuiz()
  if (h === "stellung") return startGame("stellung")
  const m = h.match(/^rep\/(\w+)/)
  const rep = m && findRep(m[1])
  if (rep) renderRep(rep)
  else renderHome()
}
window.addEventListener("hashchange", route)
route()

// Test-Haken: http://localhost:8765/?debug → window.__app.play() spielt den erwarteten Zug
if (location.search.includes("debug")) {
  window.__quiz = () => QZ && QZ.debug()
  window.__app = {S, board, expected, play: () => { const n = expected(); if (n && trainUserMove(n.san, n.to)) board.setPosition(S.chess.fen()) },
    wrong: san => trainUserMove(san, "a1"), sb: san => sandboxUserMove(san),
    free: san => { if (freeUserMove(san)) board.setPosition(S.chess.fen()) }}
}

// ---------- Wunschliste: Verbesserungen sammeln, Claude setzt sie beim nächsten Update um ----------
// Gespeichert vom Server in notizen/wuensche.json, damit Claude sie lesen kann.
const W = {list: [], open: false}
// Was gerade auf dem Bildschirm ist, damit der Wunsch auch später noch verständlich ist
function wishContext() {
  const ctx = {seite: location.hash || "#", ansicht: $("crumbs").innerText.trim() || "Übersicht"}
  if (!$("viewPlay").classList.contains("hidden")) {
    const c = cur()
    ctx.modus = S.mode
    if ($("lineTitle").textContent) ctx.variante = $("lineTitle").textContent
    const moves = S.mode === "sandbox" && S.sb ? S.sb.hist : S.history
    if (moves && moves.length) ctx.zuege = moves.map((san, i) => (i % 2 ? "" : `${i / 2 + 1}.`) + de(san)).join(" ")
    ctx.fen = c.fen()
  }
  return ctx
}
const ctxLabel = ctx => [ctx.ansicht, ctx.variante, ctx.zuege && ctx.zuege.split(" ").slice(-6).join(" ")].filter(Boolean).join(" · ")
const esc = t => String(t).replace(/[&<>"]/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[ch]))

// ---------- Mac oder iPhone ----------
// Auf dem Mac (localhost:8765) antwortet tools/serve.py. Als Web-App auf dem iPhone gibt es keinen Server:
// Wünsche gehen dann an das private n8n (tools/abgleich.py gleicht sie mit dem Mac ab), Fotos direkt an
// die Foto-Erkennung in n8n. Den Zugang dafür kopiert man einmal auf dem Mac („📱 iPhone verbinden“).
const WEB = !(["localhost", "127.0.0.1"].includes(location.hostname) && location.port === "8765")
const ZUGANG = "iphoneZugang"
const zugang = () => load(ZUGANG, null)
const ohneZugang = msg => Object.assign(new Error(msg), {ohneZugang: true})
async function n8n(art, body, timeoutMs = 20000) {
  const z = (zugang() || {})[art]
  if (!z) throw ohneZugang("Das iPhone ist noch nicht mit dem Mac verbunden.")
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeoutMs)
  try {
    const zeit = new Date().toLocaleString("sv-SE").slice(0, 16) // Ortszeit wie auf dem Mac (JJJJ-MM-TT HH:MM)
    const r = await fetch(z.url, {method: "POST", headers: {"Content-Type": "application/json", [z.header]: z.token}, body: JSON.stringify({zeit, ...body}), signal: ctl.signal})
    if (r.status === 401 || r.status === 403) throw ohneZugang("Der Zugang stimmt nicht mehr. Bitte den Code vom Mac neu einfügen.")
    return await r.json().catch(() => ({ok: false, fehler: "Unerwartete Antwort."}))
  } catch (e) {
    if (e.ohneZugang) throw e
    throw new Error(e.name === "AbortError" ? "Keine Antwort (Zeit abgelaufen)." : "Keine Verbindung zum Internet.")
  } finally { clearTimeout(t) }
}
const n8nOk = d => { if (!d.ok) throw new Error(d.fehler || "Fehler"); return d }
const WISH_API = WEB ? {
  async list() { const d = n8nOk(await n8n("wunsch", {aktion: "liste"})); return {list: d.wuensche, run: d.lauf} },
  async create(text, kontext, freigeben) { return n8nOk(await n8n("wunsch", {aktion: "neu", text, kontext, von: wishName(), status: freigeben ? "freigegeben" : "offen"})).wunsch },
  async patch(id, body) { n8nOk(await n8n("wunsch", {aktion: "aendern", id, von: wishName(), ...body})) },
  async del(id) { n8nOk(await n8n("wunsch", {aktion: "loeschen", id})) },
  async push() { return n8nOk(await n8n("wunsch", {aktion: "alle_freigeben"})).freigegeben },
} : {
  async list() {
    const r = await fetch("api/wuensche")
    if (!r.ok) throw new Error()
    let run = null
    try { const r2 = await fetch("notizen/letzter-lauf.json"); run = r2.ok ? await r2.json() : null } catch {}
    return {list: await r.json(), run}
  },
  async create(text, kontext, freigeben) {
    const r = await fetch("api/wuensche", {method: "POST", body: JSON.stringify({text, kontext, von: wishName()})})
    if (!r.ok) throw new Error()
    const w = await r.json()
    if (freigeben) {
      const r2 = await fetch("api/wuensche/" + w.id, {method: "POST", body: JSON.stringify({status: "freigegeben"})}).catch(() => null)
      if (!r2 || !r2.ok) throw Object.assign(new Error(), {gespeichert: true})
    }
    return w
  },
  async patch(id, body) { await fetch("api/wuensche/" + id, {method: "POST", body: JSON.stringify({von: wishName(), ...body})}) },
  async del(id) { await fetch("api/wuensche/" + id, {method: "DELETE"}) },
  async push() { const r = await fetch("api/wuensche/push", {method: "POST"}); return (await r.json()).freigegeben },
}
// Wer den Wunsch notiert (HP entwickelt mit Freunden, seit 17.12.2026). Einmal eintippen, bleibt auf dem Gerät.
const WISH_NAME = "schach-wunsch-name"
const wishName = () => (localStorage.getItem(WISH_NAME) || "").trim().slice(0, 30)
const KEIN_SERVER = WEB ? "keine Verbindung zur Wunschliste" : "der Server antwortet nicht"

async function wishLoad() {
  try {
    const d = await WISH_API.list()
    Object.assign(W, {list: d.list || [], run: d.run, offline: false, fehler: "", ohneZugang: false})
  } catch (e) {
    Object.assign(W, {offline: true, fehler: e.message || "", ohneZugang: !!e.ohneZugang})
    if (e.ohneZugang && zugang()) { W.pairOpen = true; $("pairMsg").textContent = e.message }
  }
  wishRender()
}
// Status einer Notiz, wie er in der App heißt
const WISH_STATUS = {
  offen: ["Entwurf", ""], freigegeben: ["Übergeben – kommt beim nächsten Lauf dran", "sent"],
  in_arbeit: ["Claude arbeitet daran", "sent"], rueckfrage: ["Rückfrage von Claude", "ask"], erledigt: ["Umgesetzt", "done"],
  rueckgaengig: ["Wird zurückgenommen – beim nächsten Lauf", "ask"], zurueckgenommen: ["Zurückgenommen", ""]
}
const UMGESETZT = ["erledigt", "zurueckgenommen"]
function wishRender() {
  const active = W.list.filter(w => !UMGESETZT.includes(w.status))
  const drafts = W.list.filter(w => w.status === "offen")
  const asks = W.list.filter(w => w.status === "rueckfrage")
  const done = W.list.filter(w => UMGESETZT.includes(w.status)).slice(-8).reverse()
  $("wishCount").textContent = active.length
  $("wishCount").classList.toggle("hidden", !active.length)
  $("wishCount").classList.toggle("ask", asks.length > 0)
  $("wishPush").textContent = drafts.length ? `🚀 An Claude übergeben (${drafts.length})` : "🚀 Nichts zu übergeben"
  $("wishPush").disabled = !drafts.length
  pairRender()
  if (W.offline) {
    $("wishList").innerHTML = W.ohneZugang ? "" : `<div class="wish-msg bad">${WEB ? esc(W.fehler || "Keine Verbindung.") + " Neue Wünsche gehen erst wieder, wenn das iPhone online ist." : "Der Server antwortet nicht – bitte die App neu öffnen."}</div>`
    return
  }
  const item = w => {
    const [label, cls] = WISH_STATUS[w.status] || [w.status, ""]
    const meta = [w.von && "von " + w.von, w.erstellt, w.kontext && w.kontext.ansicht && ctxLabel(w.kontext)].filter(Boolean).map(esc).join(" · ")
    return `<div class="wish-item ${w.status}">
      <span class="wish-status ${cls}">${label}</span>
      <div class="wish-text">${esc(w.text)}</div>
      <div class="wish-meta">${meta}</div>
      ${w.antwort ? `<div class="wish-answer ${cls}">${UMGESETZT.includes(w.status) ? "✓ " : "❓ "}${esc(w.antwort)}</div>` : ""}
      ${w.status === "rueckfrage" ? `<button class="btn small primary" data-reply="${w.id}">Antworten</button>` : ""}
      ${w.status === "freigegeben" ? `<button class="btn small ghost" data-back="${w.id}">Zurückholen</button>` : ""}
      ${w.status === "erledigt" ? `<button class="btn small ghost" data-undo="${w.id}">Rückgängig machen</button>` : ""}
      ${w.status === "rueckgaengig" ? `<button class="btn small ghost" data-keep="${w.id}">Doch behalten</button>` : ""}
      ${!UMGESETZT.includes(w.status) && w.status !== "in_arbeit" && w.status !== "rueckgaengig" ? `<button class="btn ghost small wish-del" data-del="${w.id}" title="Wunsch löschen">🗑</button>` : ""}
    </div>`
  }
  const order = {rueckfrage: 0, offen: 1, freigegeben: 2, rueckgaengig: 3, in_arbeit: 4}
  $("wishList").innerHTML =
    (active.length ? `<div class="gb-title">Aktuell (${active.length})</div>` + [...active].sort((a, b) => order[a.status] - order[b.status]).map(item).join("")
      : `<div class="muted">Noch keine Wünsche.</div>`) +
    (done.length ? `<div class="gb-title">Zuletzt umgesetzt</div>` + done.map(item).join("") : "")
  $("wishRun").innerHTML = W.run ? `Letzter Lauf ${esc(W.run.zeit)}: ${esc(W.run.ergebnis)}` : ""
}
async function wishPatch(id, body) {
  await WISH_API.patch(id, body).catch(() => {})
  wishLoad()
}
function wishToggle(show = !W.open) {
  W.open = show
  $("wishPanel").classList.toggle("hidden", !show)
  document.body.classList.toggle("wish-offen", show) // Handy: Fenster füllt den Bildschirm, Seite dahinter steht still
  if (!show) return
  $("wishCtxLabel").textContent = ctxLabel(wishContext())
  $("wishVon").value = wishName()
  $("wishMsg").textContent = ""
  wishLoad()
  $("wishPanel").scrollTop = 0
  // Auf dem Handy nicht gleich die Tastatur öffnen: sie schob das Fenster weg (HP, 17.12.2026)
  if (!matchMedia("(hover: none)").matches) setTimeout(() => $("wishText").focus(), 0)
}
// send: den neuen Wunsch gleich an Claude übergeben (nur diesen, andere Entwürfe bleiben Entwürfe)
async function wishSave(send = false) {
  const text = $("wishText").value.trim()
  if (!text) return $("wishText").focus()
  $("wishSave").disabled = $("wishSend").disabled = true
  try {
    let sent = send
    try { await WISH_API.create(text, $("wishCtx").checked ? wishContext() : {}, send) }
    catch (e) { if (!e.gespeichert) throw e; sent = false }
    $("wishText").value = ""
    $("wishMsg").className = "wish-msg good"
    $("wishMsg").textContent = !send ? "Gespeichert. Danke!"
      : sent ? "Gespeichert und an Claude übergeben. Claude setzt ihn beim nächsten täglichen Lauf um (gegen 6 Uhr)."
      : "Gespeichert, aber das Übergeben hat nicht geklappt – bitte unten „An Claude übergeben“ drücken."
    await wishLoad()
  } catch (e) {
    $("wishMsg").className = "wish-msg bad"
    $("wishMsg").textContent = e.ohneZugang ? e.message + " Dein Text bleibt im Feld." : `Konnte nicht speichern – ${KEIN_SERVER}. Dein Text bleibt im Feld.`
    if (e.ohneZugang) pairRender(true)
  }
  $("wishSave").disabled = $("wishSend").disabled = false
}
$("wishVon").addEventListener("input", () => localStorage.setItem(WISH_NAME, $("wishVon").value.trim().slice(0, 30)))
$("wishBtn").onclick = () => wishToggle()
$("wishClose").onclick = () => wishToggle(false)
$("wishSave").onclick = () => wishSave(false)
$("wishSend").onclick = () => wishSave(true)
$("wishText").addEventListener("keydown", e => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); wishSave(e.shiftKey) } })
$("wishList").onclick = async e => {
  const b = e.target.closest("button")
  if (!b) return
  if (b.dataset.del) {
    if (!confirm("Diesen Wunsch löschen?")) return
    await WISH_API.del(b.dataset.del).catch(() => {})
    return wishLoad()
  }
  if (b.dataset.back) return wishPatch(b.dataset.back, {status: "offen"})
  if (b.dataset.undo) {
    if (!confirm("Diese Änderung zurücknehmen? Claude baut sie beim nächsten Lauf (gegen 6 Uhr) wieder aus, alles andere bleibt.")) return
    return wishPatch(b.dataset.undo, {status: "rueckgaengig"})
  }
  if (b.dataset.keep) return wishPatch(b.dataset.keep, {status: "erledigt"})
  if (b.dataset.reply) {
    const w = W.list.find(x => x.id === b.dataset.reply)
    const answer = prompt(`Claude fragt: ${w.antwort}\n\nDeine Antwort:`)
    if (!answer || !answer.trim()) return
    // Die Antwort wird an den Wunsch angehängt und geht direkt wieder an Claude
    wishPatch(w.id, {text: `${w.text}\n\nRückfrage: ${w.antwort}\nAntwort: ${answer.trim()}`, status: "freigegeben"})
  }
}
$("wishPush").onclick = async () => {
  $("wishPush").disabled = true
  try {
    const n = await WISH_API.push()
    $("wishMsg").className = "wish-msg good"
    $("wishMsg").textContent = `${n} ${n === 1 ? "Wunsch" : "Wünsche"} übergeben. Claude setzt sie beim nächsten täglichen Lauf um (gegen 6 Uhr).`
  } catch {
    $("wishMsg").className = "wish-msg bad"
    $("wishMsg").textContent = `Übergeben hat nicht geklappt – ${KEIN_SERVER}.`
  }
  wishLoad()
}
// Tippen im Notizfeld darf das Brett nicht steuern (Pfeiltasten blättern sonst in Varianten)
$("wishPanel").addEventListener("keydown", e => {
  if (e.key === "Escape") wishToggle(false)
  e.stopPropagation()
})
// Taste W öffnet die Wunschliste, Escape schließt sie
document.addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest("textarea, input, select")) return
  if (e.key === "Escape" && W.open) wishToggle(false)
  if ((e.key === "w" || e.key === "W") && !e.metaKey && !e.ctrlKey && !e.altKey && !W.open) { e.preventDefault(); wishToggle(true) }
})

// iPhone mit dem Mac verbinden: Auf dem Mac den Zugang kopieren, auf dem iPhone einfügen (geteilte Zwischenablage)
function pairRender(force) {
  if (force) W.pairOpen = true
  const show = WEB && (W.pairOpen || !zugang())
  $("pairBox").classList.toggle("hidden", !show)
  $("pairAgain").classList.toggle("hidden", !WEB || show)
  $("pairCopy").classList.toggle("hidden", WEB)
}
// Code aus einer weitergeleiteten Nachricht holen: Text davor und danach, Zeilenumbrüche mitten im Code (HP, 17.12.2026).
// Hinter dem Code stehende Wörter hängen sich ohne Leerzeichen an, darum vom längsten möglichen Stück abwärts probieren.
function codeLesen(text) {
  const t = String(text)
  const i = t.indexOf("SCHACH1:")
  const roh = (i >= 0 ? t.slice(i + 8) : t).replace(/\s+/g, "").match(/^[A-Za-z0-9+/=]*/)[0]
  for (let n = roh.length - roh.length % 4; n >= Math.max(4, roh.length - 80); n -= 4) {
    try { const d = JSON.parse(atob(roh.slice(0, n))); if (d && (d.foto || d.wunsch)) return d } catch {}
  }
  throw new Error()
}
async function pairApply(code) {
  let d
  try {
    d = codeLesen(code)
    if (!d.foto && !d.wunsch) throw new Error()
  } catch { $("pairMsg").textContent = "Das ist kein gültiger Code. Bitte auf dem Mac neu kopieren."; return }
  const vorher = zugang()
  save(ZUGANG, {foto: d.foto || null, wunsch: d.wunsch || null})
  $("pairMsg").textContent = ""
  $("wishMsg").textContent = ""
  // Gleich ausprobieren, ob n8n den Zugang annimmt
  try { if (d.wunsch) await WISH_API.list() }
  catch (e) {
    if (e.ohneZugang) {
      save(ZUGANG, vorher)
      $("pairMsg").textContent = "Der Code wurde abgelehnt. Bitte auf dem Mac neu kopieren."
      return
    }
    $("wishMsg").className = "wish-msg bad"
    $("wishMsg").textContent = "Code gespeichert, aber gerade keine Verbindung. Es klappt, sobald das iPhone online ist."
  }
  W.pairOpen = false
  $("pairText").value = ""
  if (!$("wishMsg").textContent) {
    $("wishMsg").className = "wish-msg good"
    $("wishMsg").textContent = wishName() ? "Verbunden. Wünsche und Fotos gehen jetzt vom iPhone aus."
      : "Verbunden. Trag jetzt oben bei „Dein Name“ deinen Namen ein, damit man sieht, von wem ein Wunsch kommt."
  }
  if (!wishName()) $("wishVon").focus()
  wishLoad()
}
$("pairOk").onclick = () => pairApply($("pairText").value)
$("pairPaste").onclick = async () => {
  try { pairApply(await navigator.clipboard.readText()) }
  catch { $("pairMsg").textContent = "Einfügen ging nicht. Bitte ins Feld tippen und „Einsetzen“ wählen." }
}
$("pairAgain").onclick = () => pairRender(true)
// Mac: Code sichtbar zeigen (HP, 17.12.2026: auch für Freunde, die ihn per Nachricht bekommen)
$("pairCopy").onclick = async () => {
  const box = $("pairShow")
  if (!box.classList.contains("hidden")) return box.classList.add("hidden")
  $("pairCodeMsg").textContent = ""
  try {
    const d = await (await fetch("api/iphone-code")).json()
    if (!d.code) throw new Error(d.fehler || "")
    $("pairCode").value = d.code
    box.classList.remove("hidden")
    $("pairCode").select()
  } catch (e) {
    $("wishMsg").className = "wish-msg bad"
    $("wishMsg").textContent = "Der Code ließ sich nicht holen" + (e.message ? ": " + e.message : ".")
  }
}
$("pairCodeCopy").onclick = async () => {
  const f = $("pairCode")
  let ok = false
  try { await navigator.clipboard.writeText(f.value); ok = true }
  catch { f.focus(); f.select(); try { ok = document.execCommand("copy") } catch {} }
  $("pairCodeMsg").className = "wish-msg " + (ok ? "good" : "bad")
  $("pairCodeMsg").textContent = ok ? "Kopiert." : "Kopieren ging nicht. Der Code ist markiert, mit ⌘C kopieren."
}
$("pairCodeHide").onclick = () => $("pairShow").classList.add("hidden")
pairRender()
wishLoad()
// Updates (HP, 11.12.2026: sah auf dem iPhone noch eine alte Version): Bei jedem Öffnen der App fragt sie nach einer
// neuen sw.js. Jede Veröffentlichung ändert deren Speichernamen, dann lädt der neue Offline-Speicher alle Dateien frisch,
// übernimmt und die Seite startet einmal neu.
if (WEB && "serviceWorker" in navigator && isSecureContext) {
  let gesteuert = !!navigator.serviceWorker.controller, neuGeladen = false
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!gesteuert) { gesteuert = true; return } // allererster Start: nichts neu laden
    if (neuGeladen) return
    neuGeladen = true
    const t = document.createElement("div")
    t.className = "update-hinweis"
    t.textContent = "Neue Version, wird geladen …"
    document.body.appendChild(t)
    setTimeout(() => location.reload(), 700)
  })
  navigator.serviceWorker.register("sw.js", {updateViaCache: "none"}).then(reg => {
    const pruefen = () => reg.update().catch(() => {})
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") pruefen() })
    pruefen()
  }).catch(() => {})
}
// Stand der App (aus dem Namen des Offline-Speichers, den das Veröffentlichen setzt), steht in den Quiz-Einstellungen
async function appStand() {
  if (!WEB || !("caches" in window)) return "Mac"
  const k = (await caches.keys()).filter(n => /^schach-\d{14}$/.test(n)).sort().pop()
  return k ? `${k.slice(13, 15)}.${k.slice(11, 13)}. ${k.slice(15, 17)}:${k.slice(17, 19)}` : "unbekannt"
}
// iPhone: kein Zoomen (Wunsch HP, 11.12.2026). Safari übergeht user-scalable=no, darum die Zwei-Finger-Geste selbst abfangen.
if (WEB) {
  for (const t of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(t, e => e.preventDefault(), {passive: false})
  document.addEventListener("touchmove", e => { if (e.touches.length > 1) e.preventDefault() }, {passive: false})
}

// ---------- Stellungseditor und Foto-Erkennung (freies Spiel) ----------
// Figuren selbst aufstellen oder ein Foto eines echten Bretts einlesen lassen (Claude über n8n, siehe tools/serve.py).
MK.unsure = {class: "mk-unsure", slice: "markerSquare"}
const ED_TOOLS = ["wk", "wq", "wr", "wb", "wn", "wp", "bk", "bq", "br", "bb", "bn", "bp", "del"]
const FEN_OF = id => id[0] === "w" ? id[1].toUpperCase() : id[1]

// Platzierungsteil einer FEN in ein Objekt {feld: "wk", …} und zurück
function placementToPos(placement) {
  const pos = {}
  placement.split("/").forEach((row, r) => {
    let f = 0
    for (const ch of row) {
      if (/\d/.test(ch)) { f += +ch; continue }
      pos[String.fromCharCode(97 + f) + (8 - r)] = (ch === ch.toUpperCase() ? "w" : "b") + ch.toLowerCase()
      f++
    }
  })
  return pos
}
function posToPlacement(pos) {
  const rows = []
  for (let r = 8; r >= 1; r--) {
    let row = "", empty = 0
    for (let f = 0; f < 8; f++) {
      const p = pos[String.fromCharCode(97 + f) + r]
      if (!p) { empty++; continue }
      if (empty) { row += empty; empty = 0 }
      row += FEN_OF(p)
    }
    rows.push(row + (empty || ""))
  }
  return rows.join("/")
}
// Vollständige FEN: Rochaderechte, wenn König und Turm noch auf ihren Grundfeldern stehen
function editFen() {
  const p = S.edit.pos
  let c = ""
  if (p.e1 === "wk" && p.h1 === "wr") c += "K"
  if (p.e1 === "wk" && p.a1 === "wr") c += "Q"
  if (p.e8 === "bk" && p.h8 === "br") c += "k"
  if (p.e8 === "bk" && p.a8 === "br") c += "q"
  return `${posToPlacement(p)} ${S.edit.turn} ${c || "-"} - 0 1`
}
// Prüft, ob die Stellung spielbar ist; gibt eine Meldung oder "" zurück
function editProblem() {
  const pieces = Object.entries(S.edit.pos)
  const count = id => pieces.filter(([, p]) => p === id).length
  if (count("wk") !== 1 || count("bk") !== 1) return "Jede Seite braucht genau einen König."
  if (pieces.some(([sq, p]) => p[1] === "p" && /[18]$/.test(sq))) return "Bauern können nicht auf der ersten oder letzten Reihe stehen."
  if (count("wp") > 8 || count("bp") > 8) return "Höchstens acht Bauern pro Seite."
  const fen = editFen()
  try { new Chess(fen) } catch (e) { return "Diese Stellung ist so nicht möglich." }
  const other = S.edit.turn === "w" ? "b" : "w"
  try {
    if (new Chess(fen.replace(` ${S.edit.turn} `, ` ${other} `)).inCheck())
      return `${SIDE_NAME[other]} steht im Schach, obwohl ${SIDE_NAME[S.edit.turn]} am Zug ist. Stimmt „Am Zug“?`
  } catch {}
  return ""
}

// „Stellung ändern“: die Ausgangsstellung (nicht die nach den Zügen) mit dem Foto zum Vergleich
function editStartPosition() {
  const fen = S.game.start || new Chess().fen()
  openEditor(fen.split(" ")[0], {turn: fen.split(" ")[1], photoUrl: S.game.foto || "", fresh: false})
}
function openEditor(placement, {turn = "w", unsure = [], hint = "", photoUrl = "", fresh = true} = {}) {
  if (!inStellung()) return
  stopAll()
  stopAnalysis()
  clearPremove()
  S.edit = {pos: placementToPos(placement), turn, tool: S.edit && S.edit.tool || "wp", unsure: new Set(unsure), photoUrl,
    quelle: photoUrl ? "foto" : "editor"}
  $("gameBox").classList.add("hidden")
  $("editBox").classList.remove("hidden")
  for (const id of ["gEdit", "gPhoto", "fUndo", "gOppWrap", "skillWrap"]) $(id).classList.add("hidden")
  $("editPhoto").classList.toggle("hidden", !photoUrl)
  $("editPhoto").innerHTML = photoUrl ? `<img src="${photoUrl}" alt="Dein Foto" title="Klick: größer/kleiner">` : ""
  let info = photoUrl && fresh
    ? "Das hat Claude auf dem Foto erkannt. Vergleiche mit dem Foto und korrigiere, was nicht stimmt."
    : "Figur wählen, dann aufs Feld klicken. Klick auf dieselbe Figur entfernt sie wieder."
  if (unsure.length) info += ` <b>Bitte besonders prüfen: ${unsure.join(", ")}</b> (orange markiert).`
  if (hint) info += `<br><span class="muted">${esc(hint)}</span>`
  if (photoUrl && fresh) info += `<br><b>Wer ist am Zug?</b> Das sieht man auf keinem Foto, bitte unten einstellen.`
  $("editInfo").innerHTML = info
  $("editErr").textContent = ""
  renderEditor()
  setStatus("Stellung aufbauen")
  setHint(""); setNote("")
}
function renderEditor() {
  const e = S.edit
  board.setPosition(editFen(), false)
  clearHelpers(); showLastMove()
  board.removeMarkers(MK.unsure)
  e.unsure.forEach(sq => board.addMarker(MK.unsure, sq))
  $("editPalette").innerHTML = ED_TOOLS.map(t => `<button class="ed-tool ${t === e.tool ? "on" : ""}" data-tool="${t}" title="${t === "del" ? "Radierer" : SIDE_NAME[t[0]] + " " + PIECE_NAME[t[1] === "n" ? "n" : t[1]]}">${
    t === "del" ? "⌫" : `<svg viewBox="0 0 40 40"><use href="${PIECE_SPRITE}#${t}"/></svg>`}</button>`).join("")
  $("editTurn").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.turn === e.turn))
  const problem = editProblem()
  $("editDone").disabled = !!problem
  $("editErr").textContent = problem
}
function leaveEditor() {
  if (!S.edit) return
  S.edit = null
  board.removeMarkers(MK.unsure)
  $("editBox").classList.add("hidden")
  $("gameBox").classList.remove("hidden")
  for (const id of ["fUndo", "gOppWrap"]) $(id).classList.remove("hidden")
  for (const id of ["gEdit", "gPhoto"]) $(id).classList.toggle("hidden", !inStellung())
}
function editApply() {
  if (editProblem()) return
  const fen = editFen(), quelle = S.edit.quelle, foto = S.edit.photoUrl.startsWith("data:") ? S.edit.photoUrl : null
  leaveEditor()
  S.chess = new Chess(fen)
  S.history = []
  S.game.moves = S.history
  S.game.start = fen
  S.game.quelle = quelle
  S.game.foto = foto
  board.setPosition(fen, false)
  clearHelpers(); showLastMove()
  gameNext()
}
// Eigene Stellung ohne Züge: die andere Seite an den Zug setzen
function setStartTurn(turn) {
  if (!S.game.start || S.history.length || S.chess.turn() === turn) return
  const other = turn === "w" ? "b" : "w"
  const parts = S.game.start.split(" ")
  parts[1] = turn
  parts[3] = "-" // ein En-passant-Feld passt nur zur alten Seite
  const fen = parts.join(" ")
  let next
  try { next = new Chess(fen) } catch { return setStatus("So ist die Stellung nicht möglich.", "bad") }
  try {
    if (new Chess(fen.replace(` ${turn} `, ` ${other} `)).inCheck())
      return setStatus(`${SIDE_NAME[other]} steht im Schach, deshalb muss ${SIDE_NAME[other]} am Zug sein.`, "bad")
  } catch {}
  stopAll()
  stopAnalysis()
  clearPremove()
  S.chess = next
  S.game.start = fen
  board.setPosition(fen, false)
  clearHelpers(); showLastMove()
  gameNext()
}
function editCancel() {
  leaveEditor()
  board.setPosition(S.chess.fen(), false)
  clearHelpers(); gameShowLast()
  gameNext()
}
// Klick aufs Brett im Editor: Figur setzen, gleiche Figur entfernen, Radierer löscht
$("board").addEventListener("pointerdown", ev => {
  if (!S.edit || S.mode !== "game") return
  const el = ev.target.closest("[data-square]")
  if (!el) return
  ev.preventDefault()
  const sq = el.getAttribute("data-square"), e = S.edit
  if (e.tool === "del" || e.pos[sq] === e.tool) delete e.pos[sq]
  else {
    if (e.tool[1] === "k") for (const [s, p] of Object.entries(e.pos)) if (p === e.tool) delete e.pos[s] // nur ein König je Farbe
    e.pos[sq] = e.tool
  }
  e.unsure.delete(sq)
  renderEditor()
})
$("editPalette").onclick = ev => { const b = ev.target.closest("[data-tool]"); if (b && S.edit) { S.edit.tool = b.dataset.tool; renderEditor() } }
$("editTurn").onclick = ev => { const b = ev.target.closest("[data-turn]"); if (b && S.edit) { S.edit.turn = b.dataset.turn; renderEditor() } }
$("editStart").onclick = () => { if (S.edit) { S.edit.pos = placementToPos(FEN.start.split(" ")[0]); S.edit.turn = "w"; S.edit.unsure.clear(); renderEditor() } }
$("editClear").onclick = () => { if (S.edit) { S.edit.pos = {}; S.edit.unsure.clear(); renderEditor() } }
$("editFlip").onclick = () => board.setOrientation(board.getOrientation() === COLOR.white ? COLOR.black : COLOR.white)
$("editDone").onclick = editApply
$("editCancel").onclick = editCancel
$("editPhoto").onclick = () => $("editPhoto").classList.toggle("big")
$("gEdit").onclick = editStartPosition

// Foto einlesen: Datei wählen oder mit ⌘V einfügen
$("gPhoto").onclick = () => $("gPhotoInput").click()
$("gPhotoInput").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) readPhoto(f) }
document.addEventListener("paste", e => {
  if (!inStellung() || $("viewPlay").classList.contains("hidden") || W.open || S.edit) return
  const f = [...(e.clipboardData && e.clipboardData.files || [])].find(x => x.type.startsWith("image/"))
  if (f) { e.preventDefault(); readPhoto(f) }
})
async function readPhoto(file) {
  if (S.photoBusy) return
  S.photoBusy = true
  $("gPhoto").disabled = true
  setStatus("📷 Claude liest das Foto … das dauert etwa 10 bis 30 Sekunden.")
  // Verkleinertes JPEG als Vorschau: bleibt neben dem Brett und im Speicher (HEIC kann Chrome nicht anzeigen, dann ohne)
  const thumb = await photoThumb(file).catch(() => "")
  const photoUrl = thumb || URL.createObjectURL(file)
  try {
    let d
    if (WEB) {
      // Auf dem iPhone verkleinert der Browser selbst (wie sips auf dem Mac) und schickt direkt an n8n
      const bild = await photoThumb(file, 1600, 0.85)
      d = await n8n("foto", {bild, typ: "image/jpeg", hinweis: ""}, 300000)
    } else {
      const bild = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file) })
      const resp = await fetch("api/foto", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({bild, typ: file.type || "image/jpeg"})})
      d = await resp.json().catch(() => ({ok: false, fehler: "Unerwartete Antwort vom Server."}))
    }
    if (!d.ok) throw new Error(d.fehler || "Erkennung fehlgeschlagen.")
    if (!inStellung()) return
    openEditor(d.stellung, {turn: "w", unsure: d.unsicher || [], hint: [d.orientierung, d.hinweis].filter(Boolean).join(" "), photoUrl})
  } catch (err) {
    if (!thumb) URL.revokeObjectURL(photoUrl)
    setStatus("Foto konnte nicht gelesen werden: " + (err.message || err), "bad")
    if (err.ohneZugang) { wishToggle(true); pairRender(true) }
  } finally {
    S.photoBusy = false
    $("gPhoto").disabled = false
  }
}

function photoThumb(file, max = 900, quality = 0.75) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file)
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement("canvas")
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      res(c.toDataURL("image/jpeg", quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Bild nicht lesbar")) }
    img.src = url
  })
}

// Zugliste, wenn die Partie in einer eigenen Stellung beginnt (Zugnummer und Farbe aus der FEN)
function gameMovesHtml() {
  if (!S.game.start) return moveListHtml(S.history)
  const f = S.game.start.split(" ")
  let n = +f[5] || 1, white = f[1] === "w", h = ""
  S.history.forEach((san, i) => {
    if (white) h += `<span class="num">${n}.</span>&nbsp;`
    else if (i === 0) h += `<span class="num">${n}…</span>&nbsp;`
    h += `<span class="mv ${i === S.history.length - 1 ? "cur" : ""}">${de(san)}</span> `
    if (!white) n++
    white = !white
  })
  return h || `<span class="num">Noch keine Züge – ${SIDE_NAME[f[1]]} ist am Zug.</span>`
}

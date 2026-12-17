// ---------- Quiz: Taktikaufgaben wie das Daily Puzzle bei Chess.com, aber so viele, wie du willst ----------
// Aufgaben: data/quiz.js (Auswahl aus der Lichess-Datenbank, CC0, erzeugt von tools/quiz-auswahl.py).
// Ablauf wie bei Chess.com: 5 Herzen, falscher Zug oder Hinweis kostet ein Herz, Hinweis in zwei Stufen
// (erst die Figur, dann der Zug), ohne Herzen geht es trotzdem weiter. Wertung wie Elo: Gelöst zählt nur
// ohne Fehler und ohne Hinweis. Die Stufe wählt Aufgaben relativ zu deiner Wertung.
// Eingebunden von app.js (initQuiz), Ansicht #quiz in index.html (viewQuiz), Speicher schach-trainer-quiz-v1.

const QKEY = "schach-trainer-quiz-v1"
// Abstand der Aufgaben zur eigenen Wertung je Stufe (Chess.com nennt keine Zahlen, das hier ist unsere Wahl;
// Schwer und Sehr schwer auf Wunsch HP am 11.12.2026 von +100/+300 auf +300/+500 angehoben)
const STUFEN = {standard: -150, schwer: 300, sehr: 500}
// Einpendeln wie bei Chess.com/Glicko: Jeder Spieler hat eine Unsicherheit (rd). Neu oder nach langer Pause ist sie
// groß und die Wertung springt stark (rauf wie runter), mit jeder Aufgabe wird sie kleiner und die Sprünge auch.
// Stärke von Stockfish beim Weiterspielen (Wunsch HP, 11.12.2026: einstellbar, Standard so stark wie möglich)
const GEGNER = {
  leicht: {skill: 3, depth: 6},
  mittel: {skill: 10, depth: 10},
  stark: {skill: 20, depth: 14},
  maximal: {skill: 20, movetime: 2500} // volle Stärke, 2,5 s Bedenkzeit je Zug: macht praktisch keine Fehler
}
const RD_MAX = 350, RD_MIN = 60, RD_PRO_TAG = 26 // nach rund einem halben Jahr Pause wieder ganz unsicher
const THEMEN = {
  mate: "Matt", mateIn1: "Matt in 1", mateIn2: "Matt in 2", mateIn3: "Matt in 3", mateIn4: "Matt in 4", mateIn5: "Matt in 5",
  fork: "Gabel", pin: "Fesselung", skewer: "Spieß", discoveredAttack: "Abzugsangriff", discoveredCheck: "Abzugsschach",
  doubleCheck: "Doppelschach", sacrifice: "Opfer", deflection: "Ablenkung", attraction: "Hinlenkung", clearance: "Räumung",
  interference: "Unterbrechung", intermezzo: "Zwischenzug", xRayAttack: "Röntgenangriff", zugzwang: "Zugzwang",
  quietMove: "Stiller Zug", defensiveMove: "Verteidigung", trappedPiece: "Gefangene Figur", hangingPiece: "Ungedeckte Figur",
  capturingDefender: "Verteidiger schlagen", exposedKing: "Offener König", kingsideAttack: "Königsangriff",
  queensideAttack: "Angriff am Damenflügel", advancedPawn: "Vorgerückter Bauer", promotion: "Umwandlung",
  underPromotion: "Unterverwandlung", enPassant: "En passant", castling: "Rochade", attackingF2F7: "Angriff auf f2/f7",
  collinearMove: "Zug auf derselben Linie", backRankMate: "Grundreihenmatt", smotheredMate: "Ersticktes Matt",
  anastasiaMate: "Anastasia-Matt", arabianMate: "Arabisches Matt", bodenMate: "Boden-Matt", doubleBishopMate: "Läuferpaar-Matt",
  dovetailMate: "Schwalbenschwanz-Matt", swallowstailMate: "Schwalbenschwanz-Matt", hookMate: "Hakenmatt",
  epauletteMate: "Epaulettenmatt", operaMate: "Opernmatt", pillsburysMate: "Pillsbury-Matt", morphysMate: "Morphy-Matt",
  blindSwineMate: "Blinde-Schweine-Matt", cornerMate: "Eckmatt", triangleMate: "Dreiecksmatt", killBoxMate: "Kill-Box-Matt",
  vukovicMate: "Vuković-Matt", balestraMate: "Balestra-Matt",
  pawnEndgame: "Bauernendspiel", rookEndgame: "Turmendspiel", bishopEndgame: "Läuferendspiel", knightEndgame: "Springerendspiel",
  queenEndgame: "Damenendspiel", queenRookEndgame: "Dame-und-Turm-Endspiel"
}
const HERZ = (voll) => `<svg viewBox="0 0 24 24" class="herz${voll ? "" : " leer"}" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.4 2.2 4.5 6 4.5c2.3 0 3.7 1.3 4.5 2.6.4.6 1.6.6 2 0 .8-1.3 2.2-2.6 4.5-2.6 3.8 0 5.6 3.9 4 7.2C19.5 16.4 12 21 12 21z"/></svg>`
const FARBE = {w: "Weiß", b: "Schwarz"}

// ---------- Töne (Wunsch HP, 12.12.2026: „mir fehlen die Soundeffekte“) ----------
// Alles mit Web Audio erzeugt, keine Tondateien. Zug = Holzklick, Schlagen = kräftiger, Schach = Klick mit hellem Ton,
// Rochade = zwei Klicks, falsch = zwei tiefe Töne, gelöst = kurzer Dreiklang. Am iPhone stummt der Lautlos-Schalter ab.
let AC = null
function ac() {
  const A = window.AudioContext || window.webkitAudioContext
  if (!A) return null
  if (!AC) AC = new A()
  if (AC.state === "suspended") AC.resume()
  return AC
}
// Safari gibt Ton erst nach einer Berührung frei: beim ersten Antippen einschalten
;["pointerdown", "touchend", "keydown"].forEach(e => document.addEventListener(e, () => ac(), {capture: true, passive: true}))
function klick(c, t, {freq = 1900, laut = 0.5, dauer = 0.045, tief = 150} = {}) {
  const n = Math.floor(c.sampleRate * dauer), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3)
  const q = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain()
  q.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 1.2; g.gain.value = laut
  q.connect(f).connect(g).connect(c.destination); q.start(t)
  const o = c.createOscillator(), og = c.createGain()
  o.frequency.setValueAtTime(tief, t); o.frequency.exponentialRampToValueAtTime(tief * 0.6, t + 0.06)
  og.gain.setValueAtTime(laut * 0.7, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
  o.connect(og).connect(c.destination); o.start(t); o.stop(t + 0.09)
}
function ton(c, t, freq, dauer = 0.15, laut = 0.18, typ = "sine") {
  const o = c.createOscillator(), g = c.createGain()
  o.type = typ; o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dauer)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dauer + 0.02)
}
const KLAENGE = {
  zug: (c, t) => klick(c, t),
  schlag: (c, t) => { klick(c, t, {freq: 1300, laut: 0.8, dauer: 0.07, tief: 110}); klick(c, t + 0.025, {freq: 2400, laut: 0.35}) },
  schach: (c, t) => { klick(c, t); ton(c, t + 0.03, 988, 0.22, 0.12, "triangle") },
  rochade: (c, t) => { klick(c, t); klick(c, t + 0.1, {freq: 1700}) },
  umwandlung: (c, t) => { klick(c, t); ton(c, t + 0.03, 660, 0.12, 0.12, "triangle"); ton(c, t + 0.11, 990, 0.18, 0.12, "triangle") },
  falsch: (c, t) => { ton(c, t, 330, 0.14, 0.16, "triangle"); ton(c, t + 0.13, 247, 0.22, 0.16, "triangle") },
  geloest: (c, t) => [523, 659, 784, 1047].forEach((f, i) => ton(c, t + i * 0.08, f, i === 3 ? 0.45 : 0.18, 0.14, "triangle")),
  verloren: (c, t) => [392, 330, 262].forEach((f, i) => ton(c, t + i * 0.14, f, 0.3, 0.14, "triangle"))
}
function spielen(name) {
  const c = ac()
  if (!c || !KLAENGE[name]) return
  try { KLAENGE[name](c, c.currentTime + 0.01) } catch (e) {}
}
// Passenden Ton zu einem Zug (chess.js-Zug, Stellung danach)
function zugKlang(mv, chess) {
  if (chess.isCheck && chess.isCheck()) return "schach"
  if (mv.promotion) return "umwandlung"
  if (mv.flags && /[kq]/.test(mv.flags)) return "rochade"
  if (mv.captured) return "schlag"
  return "zug"
}

export function initQuiz(d) {
  const {$, Chess, Chessboard, COLOR, INPUT_EVENT_TYPE, Markers, Arrows, ARROW_TYPE, engine, de, load, save, MK, QUIZ, haptik = () => {}, haptikJetzt = () => {}, iosVersion = () => null, PIECE_SPRITE = ""} = d
  const st = Object.assign({rating: 1000, n: 0, solved: 0, streak: 0, best: 0, stufe: "schwer", laenge: "gemischt", gegner: "maximal", hard: false, ton: true, seen: [], hist: []}, load(QKEY, {}))
  const persist = () => save(QKEY, st)
  const klang = name => { if (st.ton !== false) spielen(name) }
  // Wer schon gespielt hat (vor der Umstellung am 11.12.2026), startet halb eingependelt
  if (st.rd == null) st.rd = st.n ? 250 : RD_MAX
  const ALL = QUIZ.map(s => {
    const [id, fen, moves, rating, themes] = s.split("|")
    return {id, fen, moves: moves.split(" "), rating: +rating, themes: themes ? themes.split(" ") : []}
  })
  const eigeneZuege = p => Math.floor(p.moves.length / 2)

  const board = new Chessboard($("quizBoard"), {
    position: "8/8/8/8/8/8/8/8 w - - 0 1",
    assetsUrl: "./vendor/cm-chessboard-assets/",
    style: {cssClass: "green", pieces: {file: "pieces/staunty.svg"}, animationDuration: 250},
    extensions: [{class: Markers, props: {autoMarkers: null}}, {class: Arrows}]
  })
  let P = null // laufende Aufgabe

  // ---------- Aufgabe wählen ----------
  function pick() {
    const seen = new Set(st.seen)
    const passt = p => st.laenge !== "lang" || eigeneZuege(p) >= 3
    let pool = ALL.filter(p => passt(p) && !seen.has(p.id))
    if (!pool.length) { st.seen = []; persist(); pool = ALL.filter(passt) }
    const ziel = st.rating + STUFEN[st.stufe]
    for (let w = 75; w < 3000; w += 75) {
      const c = pool.filter(p => Math.abs(p.rating - ziel) <= w)
      if (c.length >= 8 || (w > 600 && c.length)) return c[Math.floor(Math.random() * c.length)]
    }
    return pool[Math.floor(Math.random() * pool.length)]
  }

  // ---------- Ablauf ----------
  function start(p = pick(), nochmal = false) {
    const chess = new Chess(p.fen)
    const me = chess.turn() === "w" ? "b" : "w" // der erste Zug gehört dem Gegner
    P = {p, chess, me, idx: 0, hearts: 5, hintStep: 0, failed: false, rated: nochmal, done: false, busy: true, delta: null, nochmal}
    board.disableMoveInput()
    clearHelpers()
    fokus(true)
    board.setOrientation(me === "w" ? COLOR.white : COLOR.black)
    board.setPosition(p.fen, false)
    setStatus(`${FARBE[chess.turn()]} zieht …`)
    matRender()
    $("qNote").textContent = ""
    render()
    setTimeout(() => {
      if (P.p !== p) return
      play(p.moves[0])
      P.idx = 1
      P.busy = false
      setStatus(`Du spielst ${FARBE[me]}: Finde den besten Zug.`)
      render()
      board.enableMoveInput(onInput, me === "w" ? COLOR.white : COLOR.black)
    }, 700)
  }
  function play(uci) {
    if (P.ansicht != null) { P.ansicht = null; eingabeAn() } // ein neuer Zug holt die Ansicht zurück
    const mv = P.chess.move({from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined})
    board.setPosition(P.chess.fen(), true)
    lastMove(mv.from, mv.to)
    klang(zugKlang(mv, P.chess))
    return mv
  }
  function onInput(ev) {
    if (P && P.vor) return vorInput(ev)
    if (!P || (P.done && !P.weiter)) return false
    if (ev.type === INPUT_EVENT_TYPE.moveInputStarted) {
      board.removeMarkers(MK.select)
      if (P.busy || P.chess.turn() !== P.me) return false
      const moves = P.chess.moves({square: ev.squareFrom, verbose: true})
      if (!moves.length) return false
      board.addMarker(MK.select, ev.squareFrom)
      board.addLegalMovesMarkers(moves)
      return true
    }
    if (ev.type === INPUT_EVENT_TYPE.moveInputCanceled) { board.removeMarkers(MK.select); board.removeLegalMovesMarkers() }
    if (ev.type === INPUT_EVENT_TYPE.validateMoveInput) {
      ev.animate = false
      board.removeMarkers(MK.select)
      board.removeLegalMovesMarkers()
      return P.weiter ? weiterZug(ev.squareFrom, ev.squareTo) : userMove(ev.squareFrom, ev.squareTo)
    }
    if (ev.type === INPUT_EVENT_TYPE.moveInputFinished && ev.legalMove) board.setPosition(P.chess.fen(), false)
  }
  function userMove(from, to) {
    const exp = P.p.moves[P.idx]
    if (!P.chess.moves({square: from, verbose: true}).some(m => m.to === to)) return false
    haptik()
    // Umwandlung: die erwartete Figur nehmen, sonst Dame
    const promo = exp.startsWith(from + to) && exp[4] ? exp[4] : "q"
    const mv = P.chess.move({from, to, promotion: promo})
    const uci = from + to + (mv.promotion || "")
    if (uci === exp || P.chess.isCheckmate()) { // ein anderes Matt zählt auch
      P.idx++
      P.falsch = null
      klang(zugKlang(mv, P.chess))
      clearHelpers()
      lastMove(from, to)
      P.hintStep = 0
      if (P.chess.isCheckmate() || P.idx >= P.p.moves.length) { solved(); return true }
      setStatus(`Richtig: ${de(mv.san)}. Weiter so!`, "good")
      P.busy = true
      setTimeout(() => {
        if (!P || P.done) return
        const r = play(P.p.moves[P.idx])
        P.idx++
        P.busy = false
        setStatus(`${FARBE[P.chess.turn() === "w" ? "b" : "w"]} antwortet ${de(r.san)}. Und jetzt?`)
        render()
      }, 450)
      return true
    }
    // Falsch: Zug zurücknehmen, Herz abziehen, Feld rot zeigen, Coach erklärt
    const vorher = P.chess.fen()
    P.chess.undo()
    wrong(mv, vorher)
    return false
  }
  function wrong(mv, fenNachZug) {
    klang("falsch")
    P.hearts = Math.max(0, P.hearts - 1)
    const d = fail()
    board.removeMarkers(MK.wrong)
    board.addMarker(MK.wrong, mv.to)
    // Merken, damit „Meinen Zug ausspielen“ ihn gegen Stockfish weiterspielen kann (Wunsch HP, 14.12.2026)
    P.falsch = {from: mv.from, to: mv.to, promotion: mv.promotion, san: mv.san}
    setStatus(`${de(mv.san)} ist nicht der beste Zug. Ein Herz weg.${abzug(d)}`, "bad")
    $("qNote").textContent = P.hearts ? "" : "Keine Herzen mehr – du kannst trotzdem weitersuchen oder dir die Lösung zeigen lassen."
    render()
    if (st.hard) return
    // Coach-Tipp: Was hätte der Gegner auf den falschen Zug geantwortet?
    const p = P.p, idx = P.idx
    engine().run(fenNachZug, {depth: 12}).then(r => {
      if (!P || P.p !== p || P.idx !== idx || P.done || !r.pv[0]) return
      const c = new Chess(fenNachZug)
      const ant = c.move({from: r.pv[0].slice(0, 2), to: r.pv[0].slice(2, 4), promotion: r.pv[0][4] || "q"})
      let t = `Coach: Auf ${de(mv.san)} hätte ${FARBE[c.turn() === "w" ? "b" : "w"]} ${de(ant.san)}`
      if (r.mate !== null && r.mate > 0) t += ` und setzt in ${r.mate} ${r.mate === 1 ? "Zug" : "Zügen"} matt.`
      else if (r.score > 250) t += " und steht danach klar besser."
      else if (r.score > 80) t += " und steht danach etwas besser."
      else if (r.mate !== null && r.mate < 0) t = `Coach: ${de(mv.san)} ist auch stark, du setzt danach in ${-r.mate} ${r.mate === -1 ? "Zug" : "Zügen"} matt. Die Lösung ist aber noch schneller.`
      else if (r.score < -250) t = `Coach: ${de(mv.san)} ist auch gut, du stehst danach klar besser (Gegner würde ${de(ant.san)} spielen). Die Lösung ist aber noch stärker.`
      else t += ". Es gibt aber einen stärkeren Zug für dich."
      $("qNote").textContent = t + (P.hearts ? "" : " Keine Herzen mehr – du kannst trotzdem weitersuchen.")
    })
  }
  // Gibt die Wertungsänderung zurück, wenn dieser Fehler die Aufgabe gerade als nicht gelöst wertet, sonst null
  // (nur der erste Fehler oder Hinweis kostet Punkte, danach zählt die Aufgabe schon als nicht gelöst)
  // Mindestabzug als Anteil von K (Wunsch HP, 11.12.2026: „Lösung nur −2? Das muss viel mehr minus geben“).
  // Reines Elo zieht bei sehr schweren Aufgaben kaum etwas ab, weil Scheitern dort erwartet ist. Darum kostet
  // ein Fehler oder Hinweis mindestens ¼ K, „Lösung zeigen“ mindestens ½ K (bei K 17 also −4 bzw. −9, beim Einpendeln mehr).
  const MINDEST = {fehler: 0.25, loesung: 0.5}
  // Gibt die Wertungsänderung zurück, wenn dieser Schritt Punkte kostet, sonst null. Der erste Fehler oder Hinweis
  // wertet die Aufgabe als nicht gelöst; „Lösung zeigen“ zieht danach noch den Rest bis zu seinem Abzug ab.
  function fail(art = "fehler") {
    P.failed = true
    if (!P.rated) { rate(false, art); pop(P.delta); return P.delta }
    if (art === "loesung" && P.loesungZiel != null && P.loesungZiel < P.delta) {
      const extra = P.loesungZiel - P.delta
      st.rating += extra
      P.delta += extra
      if (st.hist[0] && st.hist[0].id === P.p.id) st.hist[0].d = P.delta
      persist()
      pop(extra)
      return extra
    }
    return null
  }
  // Unsicherheit inklusive Pause seit der letzten Aufgabe (macht die Wertung wieder unsicherer)
  const rdJetzt = () => st.zuletzt ? Math.min(RD_MAX, Math.sqrt(st.rd ** 2 + RD_PRO_TAG ** 2 * Math.max(0, (Date.now() - st.zuletzt) / 864e5))) : st.rd
  // Was Lösen (ok) bzw. ein Fehler bei dieser Aufgabe an Wertung bringt, ohne etwas zu verändern
  function wertDelta(ok, art = "fehler") {
    const erwartet = 1 / (1 + 10 ** ((P.p.rating - st.rating) / 400))
    const k = Math.min(100, Math.max(16, rdJetzt() / 3.5)) // rd 350 → 100, 250 → 71, 150 → 43, 60 → 17
    if (ok) return Math.round(k * (1 - erwartet))
    return Math.min(-Math.round(k * erwartet), -Math.round(k * MINDEST[art]))
  }
  const fmt = d => (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d)
  // Text zum Abzug nach einem Fehler oder Hinweis
  const abzug = d => P.nochmal ? "" : d != null ? ` Wertung ${fmt(d)}.` : " Kein weiterer Abzug, die Aufgabe zählt schon als nicht gelöst."
  // Große Zahl über dem Brett, wenn sich die Wertung ändert (Wunsch HP, 11.12.2026: „offensichtlicher zeigen“)
  function pop(d) {
    if (d == null || P.nochmal) return
    const el = document.createElement("div")
    el.className = "q-pop " + (d >= 0 ? "plus" : "minus")
    el.textContent = fmt(d)
    $("quizBoard").parentElement.appendChild(el)
    setTimeout(() => el.remove(), 2000)
  }
  function rate(ok, art = "fehler", faktor = 1) {
    const p = P.p
    const delta = Math.round(wertDelta(ok, art) * faktor)
    if (!ok) P.loesungZiel = wertDelta(false, "loesung") // was „Lösung zeigen“ insgesamt kosten würde
    st.rd = Math.max(RD_MIN, rdJetzt() * 0.95) // nach rund 20 Aufgaben halb, nach gut 35 ganz eingependelt
    st.zuletzt = Date.now()
    st.rating += delta
    st.n++
    if (ok) { st.solved++; st.streak++ } else st.streak = 0
    st.best = Math.max(st.best, st.rating)
    st.seen.push(p.id)
    if (st.seen.length > 3000) st.seen.splice(0, st.seen.length - 3000)
    st.hist.unshift({id: p.id, ok, r: p.rating, d: delta})
    st.hist.length = Math.min(st.hist.length, 30)
    persist()
    P.rated = true
    P.delta = delta
  }
  function solved() {
    konfetti()
    setTimeout(() => klang("geloest"), 150)
    P.done = true
    board.disableMoveInput()
    if (!P.rated) { rate(true); pop(P.delta) }
    const d = P.delta
    if (P.nochmal) setStatus("Gelöst! (Wiederholung, zählt nicht für die Wertung)", "good")
    else if (P.vorhergesagt) setStatus(`Alles richtig vorhergesagt! Wertung +${d} (mit Bonus)`, "good")
    else if (!P.failed) setStatus(`Gelöst! Wertung ${d >= 0 ? "+" : ""}${d}`, "good")
    else setStatus(`Gelöst – mit Hilfe. Wertung ${d >= 0 ? "+" : ""}${d}`, "good")
    $("qNote").textContent = ""
    render()
    // Lichess hört auf, sobald die Stellung entschieden ist. Danach geht es von selbst gegen Stockfish weiter,
    // bis zum Matt oder bis du „Nächste“ tippst (Wunsch HP, 11.12.2026: „vor dem Matt abgebrochen, nicht satisfying“).
    if (!P.chess.isGameOver()) weiterspielen($("qStatus").textContent.replace(/\.?$/, ".") + " Spiel es zu Ende oder tippe „Nächste“.", 1100)
  }
  function hint() {
    if (!P || P.done || P.busy) return
    if (P.ansicht != null) zurueckLive()
    const exp = P.p.moves[P.idx]
    P.hearts = Math.max(0, P.hearts - 1)
    const d = fail()
    if (P.hintStep === 0) {
      board.removeMarkers(MK.tip)
      board.addMarker(MK.tip, exp.slice(0, 2))
      setStatus(`Hinweis: Mit dieser Figur geht es weiter. Ein Herz weg.${abzug(d)}`)
      P.hintStep = 1
    } else {
      board.removeArrows()
      board.addArrow(ARROW_TYPE.default, exp.slice(0, 2), exp.slice(2, 4))
      setStatus(`Hinweis: Das ist der Zug. Ein Herz weg.${abzug(d)}`)
      P.hintStep = 2
    }
    render()
  }
  // ---------- Vorhersagen (Wunsch HP, 11.12.2026) ----------
  // Wer sich sicher ist, gibt die ganze restliche Lösung auf einmal ein: eigene Züge UND die Antworten des Gegners.
  // Alles richtig: Wertung für das Lösen × 1,5. Etwas falsch: Abzug wie „Lösung zeigen“ (mindestens ½ K) und ein Herz,
  // danach geht die Aufgabe normal weiter (ohne weitere Punkte). Verraten wird bei falscher Vorhersage nichts.
  const VOR_BONUS = 1.5
  const restPlies = () => P.p.moves.length - P.idx
  const vorMoeglich = () => P && !P.done && !P.busy && !P.vor && P.ansicht == null && P.chess.turn() === P.me && restPlies() >= 3
  function vorStart() {
    if (!vorMoeglich()) return
    clearHelpers()
    P.vor = {chess: new Chess(P.chess.fen()), start: P.idx, plies: []}
    board.disableMoveInput()
    board.enableMoveInput(onInput) // beide Farben: auch die Gegnerzüge werden eingegeben
    const plus = !P.rated && !P.nochmal ? fmt(Math.round(wertDelta(true) * VOR_BONUS)) : null
    const minus = !P.rated && !P.nochmal ? fmt(wertDelta(false, "loesung")) : null
    $("qNote").textContent = plus ? `Alles richtig: ${plus}. Etwas falsch: ${minus} und ein Herz.` : "Zählt nicht mehr für die Wertung, die Aufgabe ist schon gewertet."
    vorStatus()
    render()
  }
  function vorStatus() {
    const v = P.vor, rest = P.p.moves.length - v.start - v.plies.length
    const zuege = new Chess(P.chess.fen()), sans = v.plies.map(u => de(zuege.move({from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined}).san))
    const wer = FARBE[v.chess.turn()]
    setStatus(`Vorhersage: ${sans.length ? sans.join(" ") + " · " : ""}noch ${rest} ${rest === 1 ? "Zug" : "Züge"}, ${wer} ist dran${v.chess.turn() === P.me ? "" : " (Antwort des Gegners)"}.`)
  }
  function vorInput(ev) {
    const v = P.vor
    if (ev.type === INPUT_EVENT_TYPE.moveInputStarted) {
      board.removeMarkers(MK.select)
      const moves = v.chess.moves({square: ev.squareFrom, verbose: true})
      if (!moves.length) return false
      board.addMarker(MK.select, ev.squareFrom)
      board.addLegalMovesMarkers(moves)
      return true
    }
    if (ev.type === INPUT_EVENT_TYPE.moveInputCanceled) { board.removeMarkers(MK.select); board.removeLegalMovesMarkers() }
    if (ev.type === INPUT_EVENT_TYPE.validateMoveInput) {
      ev.animate = false
      board.removeMarkers(MK.select)
      board.removeLegalMovesMarkers()
      const {squareFrom: from, squareTo: to} = ev
      if (!v.chess.moves({square: from, verbose: true}).some(m => m.to === to)) return false
      const exp = P.p.moves[v.start + v.plies.length] || ""
      const mv = v.chess.move({from, to, promotion: exp.startsWith(from + to) && exp[4] ? exp[4] : "q"})
      haptik()
      klang(zugKlang(mv, v.chess))
      v.plies.push(from + to + (mv.promotion || ""))
      lastMove(from, to)
      if (v.plies.length >= P.p.moves.length - v.start || v.chess.isGameOver()) setTimeout(vorPruefen, 350)
      else vorStatus()
      render()
      return true
    }
    if (ev.type === INPUT_EVENT_TYPE.moveInputFinished && ev.legalMove) board.setPosition(v.chess.fen(), false)
  }
  function vorZurueck() {
    const v = P.vor
    if (!v || !v.plies.length) return
    v.plies.pop()
    v.chess.undo()
    board.setPosition(v.chess.fen(), false)
    board.removeMarkers(MK.last)
    const h = v.chess.history({verbose: true})
    if (h.length) lastMove(h[h.length - 1].from, h[h.length - 1].to)
    vorStatus()
    render()
  }
  function vorEnde() {
    P.vor = null
    board.setPosition(P.chess.fen(), true)
    board.removeMarkers(MK.last)
    const h = verlauf()
    if (h.length) lastMove(h[h.length - 1].from, h[h.length - 1].to)
    eingabeAn()
  }
  function vorAbbrechen() {
    if (!P || !P.vor) return
    vorEnde()
    $("qNote").textContent = ""
    setStatus(`Vorhersage abgebrochen. Du spielst ${FARBE[P.me]}: Finde den besten Zug.`)
    render()
  }
  function vorPruefen() {
    const v = P.vor
    if (!v) return
    // Stimmt jeder Zug? Der letzte eigene Zug darf auch ein anderes Matt sein.
    let falschAb = -1
    for (let k = 0; k < v.plies.length; k++) {
      const exp = P.p.moves[v.start + k]
      if (v.plies[k] === exp) continue
      const letzter = k === v.plies.length - 1 && v.chess.isCheckmate() && (v.start + k) % 2 === 1
      if (!letzter) { falschAb = k; break }
    }
    const ganz = falschAb < 0 && (v.plies.length >= P.p.moves.length - v.start || v.chess.isCheckmate())
    if (ganz) {
      // Züge in die Partie übernehmen, dann wie gelöst
      const plies = v.plies
      P.vor = null
      for (const u of plies) P.chess.move({from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || undefined})
      P.idx = v.start + plies.length
      board.setPosition(P.chess.fen(), false)
      if (!P.rated) { P.vorhergesagt = true; rate(true, "fehler", VOR_BONUS); pop(P.delta) }
      $("qNote").textContent = ""
      solved()
      return
    }
    // Falsch: zurück zur Stellung vor der Vorhersage, ohne die richtige Lösung zu verraten
    const eigener = (v.start + falschAb) % 2 === 1
    const nr = Math.floor(falschAb / 2) + 1
    vorEnde()
    P.hearts = Math.max(0, P.hearts - 1)
    const d = fail("loesung")
    klang("falsch")
    setStatus(`Vorhersage falsch: ${eigener ? `dein ${nr}. Zug stimmt nicht` : `der Gegner würde nach deinem ${nr}. Zug anders antworten`}. Ein Herz weg.${abzug(d)} Spiel normal weiter.`, "bad")
    $("qNote").textContent = ""
    render()
  }

  // ---------- Vor und zurück durch die Züge (Wunsch HP, 11.12.2026: „sehen, warum er da reingeschlagen hat“) ----------
  // Nur Ansicht: Die Partie selbst bleibt, wo sie ist. Ganz vorne geht es normal weiter.
  const verlauf = () => P ? P.chess.history({verbose: true}) : []
  function eingabeAn() {
    board.disableMoveInput()
    if (P.chess.isGameOver() || (P.done && !P.weiter)) return
    board.enableMoveInput(onInput, P.me === "w" ? COLOR.white : COLOR.black)
  }
  function blaettern(d) {
    if (!P || P.vor) return
    const h = verlauf(), n = h.length
    const i = Math.max(0, Math.min(n, (P.ansicht ?? n) + d))
    if (i === n) { if (P.ansicht != null) zurueckLive(); return }
    if (P.ansicht == null) { P.statusVorher = [$("qStatus").textContent, $("qStatus").className.replace("status", "").trim()]; board.disableMoveInput() }
    P.ansicht = i
    clearHelpers()
    board.setPosition(i ? h[i - 1].after : P.p.fen, true)
    board.removeMarkers(MK.last)
    if (i) {
      lastMove(h[i - 1].from, h[i - 1].to)
      setStatus(`Zug ${i} von ${n}: ${FARBE[h[i - 1].color]} spielt ${de(h[i - 1].san)}. Mit → zurück zur Partie.`)
    } else setStatus(`Ausgangsstellung, ${FARBE[new Chess(P.p.fen).turn()]} am Zug. Mit → zurück zur Partie.`)
    matRender()
    navRender()
  }
  function zurueckLive() {
    P.ansicht = null
    board.setPosition(P.chess.fen(), true)
    const h = verlauf()
    board.removeMarkers(MK.last)
    if (h.length) lastMove(h[h.length - 1].from, h[h.length - 1].to)
    if (P.statusVorher) setStatus(...P.statusVorher)
    eingabeAn()
    navRender()
  }
  function navRender() {
    const n = verlauf().length, i = P ? (P.ansicht ?? n) : 0
    $("qPrev").disabled = i <= 0
    $("qFwd").disabled = i >= n
  }

  // ---------- Weiterspielen (Wunsch HP, 11.12.2026) ----------
  // Nach dem Lösen ist die Stellung oft gewonnen, aber noch nicht fertig: gegen Stockfish zu Ende spielen.
  // Zählt nicht für die Wertung, jeder legale Zug ist erlaubt.
  function weiterspielen(info = "", pause = 0) {
    if (!P || !P.done || P.weiter) return
    P.weiter = true
    P.weiterInfo = typeof info === "string" ? info : ""
    P.busy = false
    clearHelpers()
    $("qNote").textContent = ""
    render()
    if (weiterEnde()) return
    board.enableMoveInput(onInput, P.me === "w" ? COLOR.white : COLOR.black)
    if (P.chess.turn() !== P.me) { const p = P.p; P.busy = true; setTimeout(() => P && P.p === p && P.weiter && computerZug(), pause) }
    else setStatus(`Weiterspielen gegen Stockfish: Du bist dran.`)
  }
  function weiterZug(from, to) {
    if (P.busy || P.chess.turn() !== P.me) return false
    if (!P.chess.moves({square: from, verbose: true}).some(m => m.to === to)) return false
    haptik()
    const mv = P.chess.move({from, to, promotion: "q"})
    klang(zugKlang(mv, P.chess))
    clearHelpers()
    lastMove(mv.from, mv.to)
    if (!weiterEnde()) computerZug()
    return true
  }
  function computerZug() {
    const p = P.p, fen = P.chess.fen()
    P.busy = true
    setStatus("Stockfish überlegt …")
    engine().run(fen, GEGNER[st.gegner] || GEGNER.maximal).then(r => {
      if (!P || P.p !== p || !P.weiter || P.chess.fen() !== fen || !r.best) return
      setTimeout(() => {
        if (!P || P.p !== p || !P.weiter || P.chess.fen() !== fen) return
        const mv = play(r.best)
        P.busy = false
        if (weiterEnde()) return
        const s = -r.score // Wertung aus deiner Sicht (Stockfish rechnet für die Seite am Zug)
        const lage = r.mate !== null ? (r.mate > 0 ? "Stockfish sieht für sich ein Matt." : "Du kannst mattsetzen.")
          : s > 300 ? "Du stehst auf Gewinn." : s > 100 ? "Du stehst besser." : s < -300 ? "Stockfish steht auf Gewinn." : s < -100 ? "Stockfish steht besser." : "Ungefähr ausgeglichen."
        if (P.weiterInfo) setStatus(`${P.weiterInfo} Stockfish antwortet ${de(mv.san)}. Du bist dran.`, "good")
        else setStatus(`Stockfish spielt ${de(mv.san)}. ${lage} Du bist dran.`)
        P.weiterInfo = ""
      }, 250)
    })
  }
  function weiterEnde() {
    const c = P.chess
    if (!c.isGameOver()) return false
    board.disableMoveInput()
    P.busy = true
    if (c.isCheckmate()) {
      const duGewinnst = c.turn() !== P.me
      if (duGewinnst) konfetti()
      setTimeout(() => klang(duGewinnst ? "geloest" : "verloren"), 300)
      setStatus(duGewinnst ? "Matt! Partie gewonnen." : "Matt, Stockfish gewinnt.", duGewinnst ? "good" : "bad")
    } else setStatus(c.isStalemate() ? "Patt, remis." : c.isInsufficientMaterial() ? "Remis, zu wenig Material zum Mattsetzen." : "Remis.")
    return true
  }

  // Den eigenen, als falsch gewerteten Zug doch ausführen und gegen Stockfish zu Ende spielen
  // (Wunsch HP, 14.12.2026: „Das Game will ich ausspielen, so sehe ich nicht, dass ich einen guten Zug gemacht habe“).
  // Die Aufgabe ist damit beendet; gewertet ist sie schon durch den Fehler.
  function meinZugAusspielen() {
    if (!P || !P.falsch || P.done || P.busy || P.vor) return
    if (P.ansicht != null) zurueckLive()
    const f = P.falsch
    P.falsch = null
    const mv = P.chess.move({from: f.from, to: f.to, promotion: f.promotion || "q"})
    if (!mv) return
    P.done = true
    clearHelpers()
    board.disableMoveInput()
    board.setPosition(P.chess.fen(), true)
    lastMove(mv.from, mv.to)
    klang(zugKlang(mv, P.chess))
    weiterspielen(`Du spielst ${de(mv.san)} aus.`, 600)
  }

  async function solution() {
    if (!P || P.done || P.busy) return
    P.falsch = null
    if (P.ansicht != null) zurueckLive()
    fail("loesung")
    render()
    P.busy = true
    board.disableMoveInput()
    clearHelpers()
    const p = P.p
    setStatus("Die Lösung:")
    $("qNote").textContent = "Lösung:"
    while (P && P.p === p && P.idx < p.moves.length) {
      await new Promise(r => setTimeout(r, 900))
      if (!P || P.p !== p) return
      const mv = play(p.moves[P.idx])
      P.idx++
      $("qNote").textContent += " " + de(mv.san)
    }
    P.done = true
    P.busy = false
    setStatus(`Lösung gezeigt. Wertung ${P.delta >= 0 ? "+" : ""}${P.delta ?? 0}`, "bad")
    render()
  }

  // Konfetti, wenn eine Aufgabe gelöst ist (Wunsch HP, 11.12.2026): eigene kleine Leinwand, nach 2,5 s wieder weg
  function konfetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const c = document.createElement("canvas"), dpr = window.devicePixelRatio || 1
    const W = innerWidth, H = innerHeight
    c.className = "konfetti"
    c.width = W * dpr
    c.height = H * dpr
    document.body.appendChild(c)
    const g = c.getContext("2d")
    g.scale(dpr, dpr)
    const FARBEN = ["#81b64c", "#f5c542", "#e0544a", "#4aa3df", "#ffffff", "#b57edc"]
    const r = $("quizBoard").getBoundingClientRect()
    const teile = Array.from({length: 140}, (_, i) => ({
      x: r.left + r.width * (0.2 + 0.6 * Math.random()), y: r.top + r.height * 0.55,
      vx: (Math.random() - 0.5) * 9, vy: -(6 + Math.random() * 9),
      w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4,
      f: FARBEN[i % FARBEN.length]
    }))
    const t0 = performance.now()
    const schritt = t => {
      const dt = t - t0
      g.clearRect(0, 0, W, H)
      for (const p of teile) {
        p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va
        g.save()
        g.globalAlpha = Math.max(0, 1 - Math.max(0, dt - 1700) / 800)
        g.translate(p.x, p.y)
        g.rotate(p.a)
        g.fillStyle = p.f
        g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.a * 2)))
        g.restore()
      }
      if (dt < 2500) requestAnimationFrame(schritt)
      else c.remove()
    }
    requestAnimationFrame(schritt)
  }

  // ---------- Anzeige ----------
  // ---------- Geschlagene Figuren und Punktebilanz (Wunsch HP, 11.12.2026: „sehen, ob man im Wert gewonnen hat“) ----------
  // Zeigt für die aktuelle (oder beim Blättern die angesehene) Stellung, was jede Seite seit Beginn der Aufgabe
  // geschlagen hat, die Bilanz daraus (inkl. Umwandlungen) und das Material auf dem ganzen Brett.
  const WERT = {p: 1, n: 3, b: 3, r: 5, q: 9}
  const material = fen => { let w = 0, b = 0; for (const ch of fen.split(" ")[0]) { const t = ch.toLowerCase(); if (t in WERT) ch === t ? b += WERT[t] : w += WERT[t] } return w - b }
  const figur = (farbe, t) => `<svg viewBox="0 0 40 40" class="cap"><use href="${PIECE_SPRITE}#${farbe}${t}"/></svg>`
  function matRender() {
    if (!P) return
    const h = verlauf(), i = P.ansicht ?? h.length, zuege = h.slice(0, i)
    const fen = i ? h[i - 1].after : P.p.fen
    const gegner = P.me === "w" ? "b" : "w"
    const geschlagen = farbe => zuege.filter(m => m.color === farbe && m.captured).map(m => m.captured)
      .sort((a, b) => WERT[a] - WERT[b])
    const zeile = (farbe, name) => {
      const g = geschlagen(farbe), opfer = farbe === "w" ? "b" : "w"
      const summe = g.reduce((s, t) => s + WERT[t], 0)
      return `<span class="qm"><b>${name}</b>${g.length ? g.map(t => figur(opfer, t)).join("") + `<em>${summe}</em>` : `<i>nichts</i>`}</span>`
    }
    const vz = P.me === "w" ? 1 : -1
    const bilanz = vz * (material(fen) - material(P.p.fen)), brett = vz * material(fen)
    const f = d => d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "±0"
    const cls = d => d > 0 ? "plus" : d < 0 ? "minus" : ""
    $("qMat").innerHTML = zeile(P.me, "Du") + zeile(gegner, "Gegner") +
      `<span class="qm-bilanz" title="Bilanz: was in dieser Aufgabe geschlagen wurde. Brett: Material auf dem ganzen Brett, aus deiner Sicht.">Bilanz <b class="${cls(bilanz)}">${f(bilanz)}</b> · Brett <b class="${cls(brett)}">${f(brett)}</b></span>`
  }

  function lastMove(from, to) {
    queueMicrotask(matRender)
    board.removeMarkers(MK.last)
    board.addMarker(MK.last, from)
    board.addMarker(MK.last, to)
  }
  function clearHelpers() {
    board.removeArrows()
    board.removeMarkers(MK.tip)
    board.removeMarkers(MK.wrong)
    board.removeMarkers(MK.select)
    board.removeLegalMovesMarkers()
  }
  function setStatus(t, kind = "") {
    $("qStatus").textContent = t
    $("qStatus").className = "status " + kind
  }
  function render() {
    $("qRating").textContent = st.rating
    const d = P && P.delta
    $("qDelta").textContent = d == null || (P && P.nochmal) ? "" : fmt(d)
    $("qDelta").className = "qr-delta " + (d > 0 ? "plus" : d < 0 ? "minus" : "")
    if (P) {
      $("qWho").innerHTML = `<span class="dot ${P.me}"></span>Du spielst ${FARBE[P.me]}`
      $("qHearts").innerHTML = [1, 2, 3, 4, 5].map(i => HERZ(i <= P.hearts)).join("")
      $("qInfo").textContent = P.done ? `Aufgabe ${P.p.rating}` : `${eigeneZuege(P.p)} ${eigeneZuege(P.p) === 1 ? "Zug" : "Züge"}`
      const themen = P.p.themes.map(t => THEMEN[t]).filter((t, i, a) => t && a.indexOf(t) === i)
      $("qThemes").innerHTML = P.done && themen.length ? themen.map(t => `<span class="tag">${t}</span>`).join("") : ""
      $("qLink").classList.toggle("hidden", !P.done)
      $("qLink").href = `https://lichess.org/training/${P.p.id}`
    }
    navRender()
    const done = P && P.done
    const vor = !!(P && P.vor)
    $("qHint").classList.toggle("hidden", !!done || vor)
    $("qSolution").classList.toggle("hidden", !!done || vor)
    $("qVor").classList.toggle("hidden", !vorMoeglich())
    $("qVorUndo").classList.toggle("hidden", !vor)
    $("qVorStop").classList.toggle("hidden", !vor)
    $("qVorUndo").disabled = !(vor && P.vor.plies.length)
    $("qVor").innerHTML = "Vorhersagen" + (P && !P.rated && !P.nochmal && P.p && !P.done ? `<small class="q-bonus">${fmt(Math.round(wertDelta(true) * VOR_BONUS))}</small>` : "")
    $("qNext").classList.toggle("hidden", !done)
    $("qRetry").classList.toggle("hidden", !done)
    $("qPlayOn").classList.toggle("hidden", !done || !!P.weiter || P.chess.isGameOver())
    $("qMeinZug").classList.toggle("hidden", !(P && P.falsch && !done && !vor))
    if (P && P.falsch) $("qMeinZug").title = `${de(P.falsch.san)} trotzdem ziehen und gegen Stockfish zu Ende spielen (beendet die Aufgabe)`
    // Kosten vorher anzeigen (Wunsch HP): solange die Aufgabe noch nicht gewertet ist, steht der Abzug am Knopf
    const offen = P && P.p && !P.done && !P.nochmal
    const marke = d => d ? `<small class="q-kosten">${fmt(d)}</small>` : ""
    const kHinweis = offen && !P.rated ? wertDelta(false, "fehler") : 0
    const kLoesung = !offen ? 0 : !P.rated ? wertDelta(false, "loesung") : P.loesungZiel != null && P.loesungZiel < P.delta ? P.loesungZiel - P.delta : 0
    $("qHint").innerHTML = (P && P.hintStep === 1 ? "Zug zeigen" : "Hinweis") + marke(kHinweis)
    $("qSolution").innerHTML = `Lösung<span class="q-lang"> zeigen</span>${marke(kLoesung)}`
    // Wertung oben neben den Herzen, mit der Änderung dieser Aufgabe
    $("qWertTop").innerHTML = `${st.rating}` + (d == null || (P && P.nochmal) ? "" : ` <b class="${d >= 0 ? "plus" : "minus"}">${fmt(d)}</b>`)
    $("qStufe").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.stufe === st.stufe))
    $("qLaenge").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.laenge === st.laenge))
    $("qGegner").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.gegner === st.gegner))
    $("qHard").checked = st.hard
    $("qTon").checked = st.ton !== false
    const quote = st.n ? Math.round(100 * st.solved / st.n) : 0
    $("qStats").innerHTML = st.n
      ? `<b>${st.solved}</b> von ${st.n} gelöst (${quote} %) · Serie <b>${st.streak}</b> · Bestwert <b>${st.best}</b>` +
        (st.rd > 110 ? "<br>Deine Wertung pendelt sich noch ein, darum springt sie stärker." : "")
      : "Noch keine Aufgabe gelöst. Die Wertung startet bei 1000 und pendelt sich in den ersten Aufgaben mit großen Sprüngen ein."
    $("qHist").innerHTML = st.hist.slice(0, 12).map(h =>
      `<span class="qh ${h.ok ? "ok" : "no"}" title="Aufgabe ${h.r}: ${h.ok ? "gelöst" : "nicht gelöst"} (${h.d >= 0 ? "+" : ""}${h.d})">${h.r}</span>`).join("")
  }

  // ---------- Fokus auf dem Handy (Wunsch HP, 11.12.2026) ----------
  // Auf schmalen Bildschirmen zeigt das Quiz nur Brett, Knöpfe und Rückmeldung, die Seite steht still.
  // Wer zweimal kurz hintereinander nach oben wischt (oder auf den Griff unten tippt), kommt an Wertung und
  // Einstellungen. Zurück nach oben gescrollt oder bei der nächsten Aufgabe ist der Fokus wieder an.
  const HANDY = matchMedia("(max-width: 600px)")
  let wisch = null, ersterWisch = 0, scharf = false
  function fokus(an) {
    if (an && !HANDY.matches) an = false
    document.body.classList.toggle("quiz-fokus", an)
    $("qFokusText").textContent = "Zweimal hochwischen für Einstellungen"
    ersterWisch = 0
    scharf = false
    if (an) window.scrollTo(0, 0)
  }
  function fokusVerlassen() {
    document.body.classList.remove("quiz-fokus")
    ersterWisch = 0
    requestAnimationFrame(() => window.scrollTo({top: Math.max(0, $("viewQuiz").querySelector(".side").offsetTop - 70), behavior: "smooth"}))
  }
  const imFokus = () => document.body.classList.contains("quiz-fokus") && document.body.classList.contains("im-quiz")
  document.addEventListener("touchstart", e => {
    if (!imFokus() || e.touches.length !== 1 || e.target.closest("#quizBoard, .wish-panel, .more-sheet")) { wisch = null; return }
    wisch = {y: e.touches[0].clientY, t: Date.now()}
  }, {passive: true})
  // Im Ideen-Fenster und im ⋯-Menü darf gescrollt werden (HP, 17.12.2026: dort ging vorher nichts)
  document.addEventListener("touchmove", e => {
    if (imFokus() && !e.target.closest(".wish-panel, .more-sheet")) e.preventDefault()
  }, {passive: false})
  document.addEventListener("touchend", e => {
    if (!wisch || !imFokus()) return
    const dy = wisch.y - e.changedTouches[0].clientY, dt = Date.now() - wisch.t
    wisch = null
    if (dy < 40 || dt > 900) return
    if (Date.now() - ersterWisch < 2000) return fokusVerlassen()
    ersterWisch = Date.now()
    $("qFokusText").textContent = "Noch einmal wischen"
    setTimeout(() => { if (Date.now() - ersterWisch >= 2000 && imFokus()) $("qFokusText").textContent = "Zweimal hochwischen für Einstellungen" }, 2100)
  })
  $("qFokus").onclick = fokusVerlassen
  window.addEventListener("scroll", () => {
    if (!document.body.classList.contains("im-quiz") || document.body.classList.contains("quiz-fokus") || !HANDY.matches) return
    if (window.scrollY > 60) scharf = true
    else if (scharf && window.scrollY <= 2) fokus(true)
  }, {passive: true})
  HANDY.addEventListener("change", () => fokus(HANDY.matches))

  // ---------- Knöpfe ----------
  $("qHint").onclick = hint
  $("qSolution").onclick = solution
  $("qNext").onclick = () => start()
  $("qRetry").onclick = () => P && start(P.p, true)
  $("qPlayOn").onclick = weiterspielen
  $("qMeinZug").onclick = meinZugAusspielen
  $("qVor").onclick = vorStart
  $("qVorUndo").onclick = vorZurueck
  $("qVorStop").onclick = vorAbbrechen
  $("qPrev").onclick = () => blaettern(-1)
  $("qFwd").onclick = () => blaettern(1)
  document.addEventListener("keydown", e => {
    if (!document.body.classList.contains("im-quiz") || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.target.closest && e.target.closest("textarea, input, select")) return
    if (e.key === "ArrowLeft") { e.preventDefault(); blaettern(-1) }
    if (e.key === "ArrowRight") { e.preventDefault(); blaettern(1) }
  })
  $("qStufe").onclick = e => { const b = e.target.closest("[data-stufe]"); if (b) { st.stufe = b.dataset.stufe; persist(); render() } }
  $("qLaenge").onclick = e => { const b = e.target.closest("[data-laenge]"); if (b) { st.laenge = b.dataset.laenge; persist(); render() } }
  $("qHard").onchange = e => { st.hard = e.target.checked; persist() }
  $("qTon").onchange = e => { st.ton = e.target.checked; persist(); if (st.ton) spielen("zug") }
  $("qGegner").onclick = e => { const b = e.target.closest("[data-gegner]"); if (b) { st.gegner = b.dataset.gegner; persist(); render() } }
  // Vibration testen: direkt im Antippen auslösen, dann ist klar, ob es am iPhone oder an den Zügen liegt
  $("qHaptik").onclick = () => {
    if (navigator.vibrate) navigator.vibrate(30)
    else haptikJetzt()
    const v = iosVersion()
    $("qHaptikInfo").textContent = navigator.vibrate ? "Das Handy sollte kurz vibriert haben."
      : v == null ? "Vibration gibt es nur auf dem iPhone (ab iOS 18) und auf Android."
      : v < 18 ? `Dein iPhone hat iOS ${v}. Safari kann erst ab iOS 18 vibrieren, ein Update würde es freischalten.`
      : `iOS ${v}: Du solltest einen kurzen Tick gespürt haben. Falls nicht: Settings → Sounds & Haptics → System Haptics einschalten und bei Haptics nicht „Don't Play in Silent Mode“ wählen.`
  }

  return {
    // Beim Öffnen der Ansicht: laufende Aufgabe behalten, sonst eine neue
    open() { if (!P) start(); else { render(); fokus(true) } },
    debug: () => ({P, st, start, vorStart, vorPruefen, vorInput: (f, t) => vorInput({type: INPUT_EVENT_TYPE.validateMoveInput, squareFrom: f, squareTo: t}), blaettern, weiterspielen, weiterZug, fokus, fokusVerlassen, move: (f, t) => userMove(f, t), hint, solve: () => P && !P.done && P.chess.turn() === P.me && userMove(P.p.moves[P.idx].slice(0, 2), P.p.moves[P.idx].slice(2, 4))})
  }
}

// Zerlegt die Varianten-Texte und baut daraus einen Zugbaum.
// Chess wird hereingereicht, damit das Modul im Browser und in Node läuft.

const TOKEN = /\{[^}]*\}|\[[^\]]*\]|<[^>]*>|[^\s{}\[\]<>]+/g

export function parseLine(text) {
  const moves = []
  for (const tok of text.match(TOKEN) || []) {
    if (tok.startsWith("{")) moves[moves.length - 1].note = tok.slice(1, -1).trim()
    else if (tok.startsWith("[")) moves[moves.length - 1].hint = tok.slice(1, -1).trim()
    else if (tok.startsWith("<")) moves[moves.length - 1].label = tok.slice(1, -1).trim() // Eröffnungsname ab diesem Zug
    else moves.push({san: tok})
  }
  return moves
}

export function buildTree(rep, Chess) {
  const root = {san: null, fen: new Chess().fen(), children: [], lines: [], ply: 0, parent: null}
  const errors = []
  rep.lines.forEach((line, idx) => {
    line.id = rep.id + "-" + idx
    line.parsed = parseLine(line.moves)
    const chess = new Chess()
    let node = root
    root.lines.push(line.id)
    line.nodes = []
    for (const [i, m] of line.parsed.entries()) {
      let mv
      try {
        mv = chess.move(m.san)
      } catch (e) {
        errors.push(`${line.name}: Zug ${i + 1} „${m.san}“ ist illegal`)
        break
      }
      let child = node.children.find(c => c.san === mv.san)
      if (!child) {
        child = {
          san: mv.san, from: mv.from, to: mv.to, piece: mv.piece, color: mv.color,
          fen: chess.fen(), children: [], lines: [], ply: node.ply + 1, parent: node
        }
        node.children.push(child)
      }
      if (m.hint && !child.hint) child.hint = m.hint
      if (m.note && !child.note) child.note = m.note
      child.lines.push(line.id)
      line.nodes.push(child)
      node = child
    }
    line.end = node
  })
  // Der eigene Zug muss in jeder Stellung eindeutig sein
  const walk = n => {
    const toMove = n.ply % 2 === 0 ? "w" : "b"
    if (toMove === rep.side && n.children.length > 1) {
      errors.push(`Mehrdeutiger eigener Zug nach ${pathOf(n).join(" ")}: ${n.children.map(c => c.san).join(", ")}`)
    }
    n.children.forEach(walk)
  }
  walk(root)
  return {root, errors}
}

export function pathOf(node) {
  const out = []
  for (let n = node; n && n.san; n = n.parent) out.unshift(n.san)
  return out
}

const DE = {N: "S", B: "L", R: "T", Q: "D", K: "K"}
export function toGerman(san) {
  return san.replace(/[NBRQK]/g, c => DE[c]).replace(/=([SLTD])/, "=$1")
}

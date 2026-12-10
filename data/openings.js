// Eröffnungs-Bibliothek für das freie Spiel: erkennt, was gerade auf dem Brett steht.
// Züge in englischer SAN, Syntax wie in repertoire.js, zusätzlich:
//   Zug <Name>   ab diesem Zug heißt die Stellung "Familie – Name"
//   Zug <>       ab diesem Zug heißt die Stellung nur "Familie"
// Die Reihenfolge der Varianten nicht ändern: der Lernfortschritt hängt an der Position.
// side = Seite, aus deren Sicht man die Eröffnung normalerweise lernt.

// Namen für frühe Stellungen, die noch keine konkrete Eröffnung sind
export const GENERIC = [
  ["e4", "Königsbauer-Eröffnung"],
  ["e4 e5", "Offene Spiele"],
  ["e4 e5 Nf3", "Offene Spiele – Königsspringer"],
  ["e4 e5 Nf3 Nc6", "Offene Spiele – Königsspringer"],
  ["d4", "Damenbauer-Eröffnung"],
  ["d4 d5", "Geschlossene Spiele"],
  ["d4 d5 c4", "Damengambit"],
  ["d4 d5 Nf3", "Geschlossene Spiele"],
  ["d4 Nf6", "Indische Verteidigung"],
  ["d4 Nf6 c4", "Indische Verteidigung"],
  ["d4 Nf6 c4 e6", "Indische Verteidigung"],
  ["d4 Nf6 c4 g6", "Indische Verteidigung"],
  ["d4 Nf6 Nf3", "Indische Verteidigung"],
  ["d4 Nf6 Nf3 e6", "Indische Verteidigung"],
  ["d4 Nf6 Nf3 g6", "Indische Verteidigung"]
]

export const OPENINGS = [
  // ---------- Offene Spiele: 1.e4 e5 ----------
  {
    id: "italienisch", name: "Italienische Partie", side: "w",
    summary: "Der Läufer zielt von c4 auf f7, den schwächsten Punkt von Schwarz. Schnelle Entwicklung und früher Druck.",
    ideas: ["Springer und Läufer entwickeln, dann rochieren.", "Mit c3 und d4 ein Bauernzentrum bauen.", "Druck auf f7 ausnutzen, sobald Schwarz ungenau spielt."],
    lines: [
      {name: "Giuoco Piano – c3 und d4", moves: "e4 e5 Nf3 Nc6 Bc4 <> {Der Läufer zielt auf f7.} Bc5 <Giuoco Piano> {Schwarz spiegelt die Idee und zielt auf f2.} c3 {Bereitet d4 vor.} Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5"},
      {name: "Giuoco Piano – ruhig mit d3", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 d3 <Giuoco Pianissimo> {Weiß baut langsam auf, statt das Zentrum sofort zu öffnen.} Nf6 O-O d6 c3 a6 Bb3 Ba7"},
      {name: "Evans-Gambit", moves: "e4 e5 Nf3 Nc6 Bc4 Bc5 b4 <Evans-Gambit> {Weiß opfert einen Bauern für schnelles Zentrum und Angriff.} Bxb4 c3 Ba5 d4 exd4 O-O"},
      {name: "Zweispringerspiel – 5…Sa5", moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 <Zweispringerspiel> {Schwarz greift e4 an und erlaubt 4.Sg5.} Ng5 {Doppelangriff auf f7.} d5 exd5 Na5 {Der beste Zug: Der Springer vertreibt den Läufer.} Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5"},
      {name: "Zweispringerspiel – Fried Liver", moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 <Fried-Liver-Angriff> {Das Springeropfer zieht den König in die Mitte.} Kxf7 Qf3+ Ke6 Nc3", trap: true},
      {name: "Ungarische Verteidigung", moves: "e4 e5 Nf3 Nc6 Bc4 Be7 <Ungarische Verteidigung> {Sehr solide, aber passiv.} d4 exd4 Nxd4 Nf6 Nc3 O-O O-O d6"}
    ]
  },
  {
    id: "spanisch", name: "Spanische Partie", side: "w",
    summary: "Eine der ältesten und meistgespielten Eröffnungen. Der Läufer greift den Verteidiger von e5 an und Weiß übt lange Druck aus.",
    ideas: ["Druck auf c6 und damit indirekt auf e5.", "Rochade, Te1 und c3 bereiten d4 vor.", "Der Läufer zieht sich oft nach b3 und c2 zurück und bleibt aktiv."],
    lines: [
      {name: "Morphy-Verteidigung – Geschlossen", moves: "e4 e5 Nf3 Nc6 Bb5 <> {Der Läufer greift den Springer an, der e5 deckt.} a6 <Morphy-Verteidigung> {Schwarz fragt den Läufer sofort, was er will.} Ba4 Nf6 O-O Be7 <Geschlossene Variante> {Der Hauptweg: Schwarz deckt und rochiert.} Re1 b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4"},
      {name: "Morphy-Verteidigung – Marshall-Angriff", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 <Marshall-Angriff> {Schwarz opfert einen Bauern für einen Angriff am Königsflügel.} exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6"},
      {name: "Morphy-Verteidigung – Offen", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4 <Offene Variante> {Schwarz nimmt den Bauern und spielt aktiv.} d4 b5 Bb3 d5 dxe5 Be6"},
      {name: "Abtauschvariante", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 <Abtauschvariante> {Weiß verdirbt die schwarze Bauernstruktur und gibt dafür das Läuferpaar.} dxc6 O-O f6 d4 exd4 Nxd4 c5"},
      {name: "Berliner Verteidigung", moves: "e4 e5 Nf3 Nc6 Bb5 Nf6 <Berliner Verteidigung> {Extrem solide, auch auf Weltmeisterniveau.} O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8 <Berliner Mauer> {Frühes Endspiel ohne Damen.}"},
      {name: "Schliemann-Gambit", moves: "e4 e5 Nf3 Nc6 Bb5 f5 <Schliemann-Gambit> {Schwarz greift sofort mit dem f-Bauern an.} Nc3 fxe4 Nxe4 d5 Nxe5 dxe4 Nxc6 Qg5 Qe2 Nf6 f4"},
      {name: "Klassische Verteidigung", moves: "e4 e5 Nf3 Nc6 Bb5 Bc5 <Klassische Verteidigung> {Der Läufer steht aktiv auf c5.} c3 Nf6 O-O O-O d4 Bb6"},
      {name: "Steinitz-Verteidigung", moves: "e4 e5 Nf3 Nc6 Bb5 d6 <Steinitz-Verteidigung> {Fest, aber etwas passiv.} d4 Bd7 Nc3 Nf6 O-O Be7 Re1 exd4 Nxd4 O-O"},
      {name: "Bird-Verteidigung", moves: "e4 e5 Nf3 Nc6 Bb5 Nd4 <Bird-Verteidigung> {Schwarz tauscht früh den Angreifer ab.} Nxd4 exd4 O-O c6 Bc4 Nf6 Re1 d6"}
    ]
  },
  {
    id: "schottisch", name: "Schottische Partie", side: "w",
    summary: "Weiß öffnet mit 3.d4 sofort das Zentrum. Offenes Spiel mit klaren Plänen und freien Figuren.",
    ideas: ["Der Springer steht stark auf d4.", "Schnelle Entwicklung, Zentrum offen halten.", "Gegen 4…Sf6 bringt e5 Tempo."],
    lines: [
      {name: "Klassische Variante 4…Lc5", moves: "e4 e5 Nf3 Nc6 d4 <> {Weiß öffnet sofort das Zentrum.} exd4 Nxd4 Bc5 <Klassische Variante> {Schwarz greift den Springer an.} Be3 Qf6 c3 Nge7 Bc4"},
      {name: "Schmidt-Variante 4…Sf6", moves: "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 <Schmidt-Variante> {Schwarz greift e4 an.} Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4"},
      {name: "Schottisches Gambit", moves: "e4 e5 Nf3 Nc6 d4 exd4 Bc4 <Schottisches Gambit> {Weiß verzichtet auf das Zurückschlagen und entwickelt.} Bc5 c3 Nf6"},
      {name: "Göring-Gambit", moves: "e4 e5 Nf3 Nc6 d4 exd4 c3 <Göring-Gambit> {Bauernopfer für schnelle Entwicklung.} dxc3 Nxc3 Bb4 Bc4 d6 O-O"}
    ]
  },
  {
    id: "russisch", name: "Russische Verteidigung (Petrow)", side: "b",
    summary: "Schwarz deckt e5 nicht, sondern greift selbst e4 an. Sehr solide und symmetrisch.",
    ideas: ["Gegenangriff statt Verteidigung.", "Nach 3.Sxe5 zuerst d6, nie sofort Sxe4.", "Das Ziel ist Ausgleich mit freiem Figurenspiel."],
    lines: [
      {name: "Hauptvariante 3.Sxe5", moves: "e4 e5 Nf3 Nf6 <> {Schwarz greift e4 an, statt e5 zu decken.} Nxe5 d6 {Erst den Springer vertreiben, dann zurückschlagen.} Nf3 Nxe4 <Hauptvariante> d4 d5 Bd3 Nc6 O-O Be7 c4"},
      {name: "Steinitz-Angriff 3.d4", moves: "e4 e5 Nf3 Nf6 d4 <Steinitz-Angriff> {Weiß öffnet das Zentrum.} Nxe4 Bd3 d5 Nxe5 Nd7 Nxd7 Bxd7 O-O"}
    ]
  },
  {
    id: "vierspringer", name: "Vierspringerspiel", side: "w",
    summary: "Beide Seiten entwickeln alle Springer. Ruhig, logisch und ideal für den Einstieg.",
    ideas: ["Erst die Springer, dann die Läufer.", "Die Stellung bleibt lange symmetrisch.", "Wer zuerst das Zentrum öffnet, gewinnt oft Tempo."],
    lines: [
      {name: "Spanische Variante", moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 <> {Alle vier Springer sind draußen.} Bb5 <Spanische Variante> Bb4 O-O O-O d3 d6 Bg5"},
      {name: "Schottische Variante", moves: "e4 e5 Nf3 Nc6 Nc3 Nf6 d4 <Schottische Variante> exd4 Nxd4 Bb4 Nxc6 bxc6 Bd3 d5 exd5 cxd5 O-O O-O Bg5 c6"}
    ]
  },
  {
    id: "koenigsgambit", name: "Königsgambit", side: "w",
    summary: "Die romantische Angriffseröffnung: Weiß opfert den f-Bauern, um das Zentrum zu erobern und die f-Linie zu öffnen.",
    ideas: ["Bauer f4 weg, Linie f auf: Angriff auf f7.", "Zentrum mit d4 sichern.", "Riskant: der eigene König steht offener."],
    lines: [
      {name: "Angenommen – Kieseritzky", moves: "e4 e5 f4 <> {Weiß opfert einen Bauern, um e5 wegzulocken.} exf4 <Angenommen> Nf3 g5 h4 g4 Ne5 <Kieseritzky-Gambit> Nf6 d4 d6 Nd3 Nxe4 Bxf4"},
      {name: "Angenommen – Fischer-Verteidigung", moves: "e4 e5 f4 exf4 Nf3 d6 <Fischer-Verteidigung> {Schwarz bereitet g5 vor, ohne Se5 zu erlauben.} d4 g5 h4 g4 Ng1"},
      {name: "Läufergambit", moves: "e4 e5 f4 exf4 Bc4 <Läufergambit> d5 Bxd5 Qh4+ Kf1"},
      {name: "Abgelehnt mit 2…Lc5", moves: "e4 e5 f4 Bc5 <Abgelehnt> {Der Läufer verhindert die weiße Rochade.} Nf3 d6 c3"},
      {name: "Falkbeer-Gegengambit", moves: "e4 e5 f4 d5 <Falkbeer-Gegengambit> {Schwarz schlägt im Zentrum zurück.} exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2"}
    ]
  },
  {
    id: "wiener", name: "Wiener Partie", side: "w",
    summary: "Weiß entwickelt erst den Damenspringer und hält sich den Vorstoß f4 offen, wie ein vorbereitetes Königsgambit.",
    ideas: ["Sc3 deckt e4 und kontrolliert d5.", "f4 ist der typische Hebel.", "Ruhig mit Lc4 und d3 geht es auch."],
    lines: [
      {name: "Wiener Gambit", moves: "e4 e5 Nc3 <> {Der Damenspringer zuerst, damit f4 möglich bleibt.} Nf6 f4 <Wiener Gambit> d5 fxe5 Nxe4 Nf3 Be7 d4 O-O"},
      {name: "Ruhig mit Lc4", moves: "e4 e5 Nc3 Nc6 Bc4 <Läufervariante> Nf6 d3 Bb4 Nf3 d6 O-O"}
    ]
  },
  {
    id: "philidor", name: "Philidor-Verteidigung", side: "b",
    summary: "Schwarz deckt e5 mit dem d-Bauern. Fest und schwer zu knacken, aber etwas eng.",
    ideas: ["Stabile Bauernkette, aber passiver Läufer e7.", "Die Hanham-Aufstellung hält e5 lange.", "Vorsicht vor der Légal-Falle."],
    lines: [
      {name: "Abtausch 3…exd4", moves: "e4 e5 Nf3 d6 <> {Schwarz deckt e5 mit einem Bauern.} d4 exd4 <Abtauschvariante> Nxd4 Nf6 Nc3 Be7 Bf4 O-O Qd2"},
      {name: "Hanham-Variante", moves: "e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 <Hanham-Variante> {Schwarz hält e5 mit Figuren.} Bc4 Be7 O-O O-O"},
      {name: "Légal-Matt", moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5# <Légal-Matt> {Das berühmte Damenopfer: Drei Leichtfiguren setzen matt.}", trap: true}
    ]
  },
  {
    id: "ponziani", name: "Ponziani-Eröffnung", side: "w",
    summary: "Weiß bereitet mit c3 den Zentrumsvorstoß d4 vor. Wird selten gespielt und überrascht deshalb oft.",
    ideas: ["c3 und d4 ergeben ein großes Zentrum.", "Nachteil: Der Springer verliert das Feld c3.", "Schwarz sollte sofort im Zentrum reagieren."],
    lines: [
      {name: "Hauptvariante 3…Sf6", moves: "e4 e5 Nf3 Nc6 c3 <> {Bereitet d4 vor.} Nf6 d4 Nxe4 d5 Ne7 Nxe5 Ng6"},
      {name: "Gegenschlag 3…d5", moves: "e4 e5 Nf3 Nc6 c3 d5 <Gegenschlag 3…d5> {Schwarz antwortet direkt im Zentrum.} Qa4 f6 Bb5 Ne7 exd5 Qxd5 d4"}
    ]
  },
  {
    id: "laeuferspiel", name: "Läuferspiel", side: "w",
    summary: "Weiß bringt den Läufer sofort nach c4 und lässt offen, wohin der Springer und der f-Bauer gehen.",
    ideas: ["Flexibel: Italienisch ist weiter möglich.", "Der Läufer zielt wieder auf f7.", "d3 hält e4 stabil."],
    lines: [
      {name: "Hauptvariante 2…Sf6", moves: "e4 e5 Bc4 <> {Der Läufer steht sofort auf der besten Diagonale.} Nf6 d3 c6 Nf3 d5 Bb3 Bd6"}
    ]
  },
  {
    id: "mittelgambit", name: "Mittelgambit", side: "w",
    summary: "Weiß öffnet mit 2.d4 sofort, nimmt mit der Dame zurück und rochiert meist lang.",
    ideas: ["Die Dame kommt früh heraus und verliert Tempo.", "Lange Rochade und Angriff.", "Schwarz entwickelt mit Tempo gegen die Dame."],
    lines: [
      {name: "Hauptvariante", moves: "e4 e5 d4 <> {Sofortiger Bruch im Zentrum.} exd4 Qxd4 Nc6 Qe3 Nf6 Nc3 Bb4 Bd2 O-O O-O-O Re8"}
    ]
  },
  {
    id: "daenisch", name: "Nordisches Gambit", side: "w",
    summary: "Weiß opfert zwei Bauern für zwei Läufer, die auf den Königsflügel zielen. Berüchtigt im Schnellschach.",
    ideas: ["Läufer c4 und b2 zielen auf f7 und g7.", "Weiß muss schnell angreifen.", "Schwarz gibt am besten einen Bauern zurück."],
    lines: [
      {name: "Angenommen mit 4…d5", moves: "e4 e5 d4 exd4 c3 <> {Auch Dänisches Gambit genannt.} dxc3 Bc4 cxb2 Bxb2 d5 Bxd5 Nf6 Bxf7+ Kxf7 Qxd8 Bb4+ Qd2 Bxd2+ Nxd2"}
    ]
  },
  {
    id: "lettisch", name: "Lettisches Gambit", side: "b",
    summary: "Schwarz spielt früh f5: wild, riskant und gegen vorbereitete Gegner objektiv schlecht.",
    ideas: ["Schwarz will das Zentrum sofort angreifen.", "Der eigene König wird dabei geschwächt.", "Gut als Überraschung, nicht als Hauptwaffe."],
    lines: [
      {name: "Hauptvariante", moves: "e4 e5 Nf3 f5 <> {Schwarz greift e4 sofort an.} Nxe5 Qf6 d4 d6 Nc4 fxe4 Nc3"}
    ]
  },
  {
    id: "damiano", name: "Damiano-Verteidigung", side: "w",
    summary: "2…f6 sieht natürlich aus, ist aber ein Fehler: Nach dem Springeropfer auf e5 steht Schwarz schlecht.",
    ideas: ["Sxe5! nutzt die Schwäche der Diagonale e8–h5.", "Dh5+ ist die Pointe.", "Als Schwarz niemals spielen."],
    lines: [
      {name: "Bestrafung mit 3.Sxe5", moves: "e4 e5 Nf3 f6 <> {Deckt e5, schwächt aber den König.} Nxe5 fxe5 Qh5+ g6 Qxe5+ Qe7 Qxh8", trap: true}
    ]
  },

  // ---------- Halboffene Spiele ----------
  {
    id: "sizilianisch", name: "Sizilianische Verteidigung", side: "b",
    summary: "Die beliebteste Antwort auf 1.e4. Schwarz kämpft asymmetrisch um das Feld d4 und spielt auf Gewinn.",
    ideas: ["c-Bauer gegen d-Bauer tauschen: Schwarz bekommt die halboffene c-Linie.", "Weiß greift meist am Königsflügel an, Schwarz am Damenflügel.", "Sehr viel Theorie, aber klare Grundideen."],
    lines: [
      {name: "Offen – Najdorf", moves: "e4 c5 <> {Schwarz kämpft um d4, ohne e5 zu spielen.} Nf3 d6 d4 <Offene Variante> cxd4 Nxd4 Nf6 Nc3 a6 <Najdorf-Variante> {Der vielseitigste Zug: a6 nimmt dem Springer b5.} Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O"},
      {name: "Offen – Drachenvariante", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 <Drachenvariante> {Der Läufer auf g7 ist die Waffe.} Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O"},
      {name: "Offen – Klassisch", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6 <Klassische Variante> Bg5 e6 Qd2 a6 O-O-O"},
      {name: "Offen – Scheveningen", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6 <Scheveningen-Variante> {Kleines Zentrum mit d6 und e6.} Be2 a6 O-O Be7 f4 O-O"},
      {name: "Sweschnikow-Variante", moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 <Sweschnikow-Variante> {Schwarz nimmt ein Loch auf d5 für aktives Spiel in Kauf.} Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3"},
      {name: "Taimanow-Variante", moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 <Taimanow-Variante> Nc3 Qc7 Be2 a6 O-O Nf6 Be3"},
      {name: "Kan-Variante", moves: "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6 <Kan-Variante> Bd3 Nf6 O-O Qc7 Qe2 d6 c4"},
      {name: "Beschleunigter Drache", moves: "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 <Beschleunigter Drache> {Schwarz spart sich d6 und kann d5 in einem Zug spielen.} Nc3 Bg7 Be3 Nf6 Bc4 O-O Bb3"},
      {name: "Alapin-Variante", moves: "e4 c5 c3 <Alapin-Variante> {Weiß bereitet d4 vor und vermeidet die Hauptwege.} Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6"},
      {name: "Geschlossene Variante", moves: "e4 c5 Nc3 <Geschlossene Variante> Nc6 g3 g6 Bg2 Bg7 d3 d6"},
      {name: "Grand-Prix-Angriff", moves: "e4 c5 Nc3 Nc6 f4 <Grand-Prix-Angriff> {Weiß will am Königsflügel angreifen.} g6 Nf3 Bg7 Bb5 Nd4 O-O"},
      {name: "Rossolimo-Variante", moves: "e4 c5 Nf3 Nc6 Bb5 <Rossolimo-Variante> g6 O-O Bg7 Re1 e5 Bxc6 dxc6 d3"},
      {name: "Moskauer Variante", moves: "e4 c5 Nf3 d6 Bb5+ <Moskauer Variante> Bd7 Bxd7+ Qxd7 O-O Nc6 c3 Nf6 Re1 e6 d4"},
      {name: "Smith-Morra-Gambit", moves: "e4 c5 d4 <Smith-Morra-Gambit> {Weiß opfert einen Bauern für schnelle Entwicklung.} cxd4 c3 dxc3 Nxc3 Nc6 Nf3 d6 Bc4 e6 O-O"}
    ]
  },
  {
    id: "franzoesisch", name: "Französische Verteidigung", side: "b",
    summary: "Schwarz baut mit e6 und d5 eine feste Bauernkette. Solide, mit Gegenspiel gegen das weiße Zentrum.",
    ideas: ["Gegen die Kette d4/e5 mit c5 und f6 vorgehen.", "Der Läufer c8 ist das Sorgenkind.", "Geduldig bleiben und das Zentrum angreifen."],
    lines: [
      {name: "Vorstoßvariante", moves: "e4 e6 <> {Bereitet d5 vor.} d4 d5 e5 <Vorstoßvariante> {Weiß gewinnt Raum.} c5 c3 Nc6 Nf3 Qb6 a3 Nh6 b4 cxd4 cxd4 Nf5 Bb2"},
      {name: "Abtauschvariante", moves: "e4 e6 d4 d5 exd5 <Abtauschvariante> {Ruhig und symmetrisch.} exd5 Bd3 Bd6 Nf3 Nf6 O-O O-O"},
      {name: "Tarrasch-Variante", moves: "e4 e6 d4 d5 Nd2 <Tarrasch-Variante> {Der Springer blockiert den c-Bauern nicht.} c5 exd5 Qxd5 Ngf3 cxd4 Bc4 Qd6 O-O Nf6 Nb3 Nc6 Nbxd4 Nxd4 Nxd4"},
      {name: "Winawer-Variante", moves: "e4 e6 d4 d5 Nc3 Bb4 <Winawer-Variante> {Schwarz fesselt den Springer und greift e4 an.} e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4"},
      {name: "Klassische Variante", moves: "e4 e6 d4 d5 Nc3 Nf6 <Klassische Variante> Bg5 Be7 e5 Nfd7 Bxe7 Qxe7 f4 O-O Nf3 c5"},
      {name: "Rubinstein-Variante", moves: "e4 e6 d4 d5 Nc3 dxe4 <Rubinstein-Variante> {Schwarz gibt das Zentrum auf, steht aber fest.} Nxe4 Nd7 Nf3 Ngf6 Nxf6+ Nxf6 Bd3 c5"}
    ]
  },
  {
    id: "carokann", name: "Caro-Kann-Verteidigung", side: "b",
    summary: "Schwarz spielt d5 mit Unterstützung von c6. Wie Französisch, aber der Läufer c8 bleibt frei.",
    ideas: ["c6 und d5 fordern das Zentrum heraus.", "Läufer vor e6 herausbringen.", "Sehr solide, wenig Fallen für Schwarz."],
    lines: [
      {name: "Klassische Variante", moves: "e4 c6 <> {Bereitet d5 vor, ohne den Läufer einzusperren.} d4 d5 Nc3 dxe4 Nxe4 Bf5 <Klassische Variante> Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7 Bd3 Bxd3 Qxd3 Qc7"},
      {name: "Karpow-Variante", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 <Karpow-Variante> {Schwarz bereitet Sgf6 vor.} Ng5 Ngf6 Bd3 e6 N1f3 Bd6 Qe2 h6 Ne4 Nxe4 Qxe4"},
      {name: "Vorstoßvariante", moves: "e4 c6 d4 d5 e5 <Vorstoßvariante> Bf5 Nf3 e6 Be2 c5 Be3"},
      {name: "Abtauschvariante", moves: "e4 c6 d4 d5 exd5 cxd5 Bd3 <Abtauschvariante> Nc6 c3 Nf6 Bf4 Bg4 Qb3"},
      {name: "Panow-Angriff", moves: "e4 c6 d4 d5 exd5 cxd5 c4 <Panow-Angriff> {Weiß spielt mit isoliertem Damenbauern aktiv.} Nf6 Nc3 e6 Nf3 Bb4"},
      {name: "Zweispringer-Variante", moves: "e4 c6 Nc3 d5 Nf3 <Zweispringer-Variante> Bg4 h3 Bxf3 Qxf3 e6 d4"}
    ]
  },
  {
    id: "skandinavisch", name: "Skandinavische Verteidigung", side: "b",
    summary: "Schwarz greift e4 sofort an. Einfache Pläne und wenig Theorie, die Dame kommt allerdings früh heraus.",
    ideas: ["Sofortiger Kampf um das Zentrum.", "Dame nach a5 oder d6 zurückziehen.", "Läufer vor e6 entwickeln."],
    lines: [
      {name: "Hauptvariante 3…Da5", moves: "e4 d5 <> {Schwarz greift e4 sofort an.} exd5 Qxd5 Nc3 Qa5 <Hauptvariante 3…Da5> Nf3 Nf6 d4 Bf5 Bc4 e6 Bd2 c6"},
      {name: "Variante 3…Dd6", moves: "e4 d5 exd5 Qxd5 Nc3 Qd6 <Variante 3…Dd6> d4 Nf6 Nf3 a6"},
      {name: "Marshall-Variante 2…Sf6", moves: "e4 d5 exd5 Nf6 <Marshall-Variante> {Schwarz schlägt den Bauern erst später zurück.} d4 Nxd5 c4 Nb6 Nf3 g6 Nc3 Bg7"}
    ]
  },
  {
    id: "pirc", name: "Pirc-Verteidigung", side: "b",
    summary: "Schwarz überlässt Weiß das Zentrum und greift es später aus der Ferne an.",
    ideas: ["Läufer auf g7, dann Gegenschlag mit c5 oder e5.", "Weiß darf sich nicht zu weit vorwagen.", "Flexibel, aber Weiß hat mehr Raum."],
    lines: [
      {name: "Österreichischer Angriff", moves: "e4 d6 <> d4 Nf6 Nc3 g6 f4 <Österreichischer Angriff> {Weiß baut ein riesiges Bauernzentrum.} Bg7 Nf3 O-O Bd3 Na6 O-O c5"},
      {name: "Klassische Variante", moves: "e4 d6 d4 Nf6 Nc3 g6 Nf3 <Klassische Variante> Bg7 Be2 O-O O-O c6 a4"},
      {name: "150-Angriff", moves: "e4 d6 d4 Nf6 Nc3 g6 Be3 <150-Angriff> {Le3, Dd2 und Lh6 zielen auf die Rochade.} Bg7 Qd2 c6 f3 b5"}
    ]
  },
  {
    id: "modern", name: "Moderne Verteidigung", side: "b",
    summary: "Wie Pirc, aber Schwarz stellt den Läufer noch früher nach g7 und lässt die Springer zunächst stehen.",
    ideas: ["Flexibilität: lange offen lassen, wohin die Figuren gehen.", "Weiß das Zentrum geben und später angreifen.", "Vorsicht vor zu viel Raumnachteil."],
    lines: [
      {name: "Hauptvariante", moves: "e4 g6 <> {Der Läufer kommt nach g7.} d4 Bg7 Nc3 d6 Be3 a6 Qd2 Nd7 f3 b5"}
    ]
  },
  {
    id: "aljechin", name: "Aljechin-Verteidigung", side: "b",
    summary: "Schwarz lockt die weißen Bauern nach vorn, um sie dann als Ziele anzugreifen.",
    ideas: ["Der Springer lässt sich absichtlich jagen.", "Das weiße Zentrum wird später mit d6 unterminiert.", "Provokant, aber gesund."],
    lines: [
      {name: "Moderne Variante", moves: "e4 Nf6 <> {Provoziert e5.} e5 Nd5 d4 d6 Nf3 <Moderne Variante> Bg4 Be2 e6 O-O Be7 c4 Nb6"},
      {name: "Vierbauernangriff", moves: "e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 f4 <Vierbauernangriff> {Weiß setzt alles auf das Zentrum.} dxe5 fxe5 Nc6 Be3 Bf5 Nc3 e6 Nf3"},
      {name: "Abtauschvariante", moves: "e4 Nf6 e5 Nd5 d4 d6 c4 Nb6 exd6 <Abtauschvariante> cxd6 Nc3 g6 Be3 Bg7 Rc1 O-O"}
    ]
  },
  {
    id: "nimzowitsch", name: "Nimzowitsch-Verteidigung", side: "b",
    summary: "1…Sc6 greift d4 an und führt in unübliche Stellungen abseits der Theorie.",
    ideas: ["Sofortiger Druck auf d4.", "Der Springer blockiert den c-Bauern.", "Gut, um Gegner aus dem Buch zu holen."],
    lines: [
      {name: "Gegen 2.d4 d5", moves: "e4 Nc6 <> {Ungewöhnlich und flexibel.} d4 d5 e5 Bf5 Ne2 e6 Ng3 Bg6"},
      {name: "Gegen 2.Sf3", moves: "e4 Nc6 Nf3 d6 d4 Nf6 Nc3 Bg4"}
    ]
  },
  {
    id: "owen", name: "Owen-Verteidigung", side: "b",
    summary: "Schwarz stellt den Läufer nach b7 und greift e4 aus der Ferne an.",
    ideas: ["Läufer b7 drückt auf e4.", "Weiß bekommt ein freies Zentrum.", "Selten, aber spielbar."],
    lines: [
      {name: "Hauptvariante", moves: "e4 b6 <> d4 Bb7 Bd3 e6 Nf3 c5 c3 Nf6 Qe2"}
    ]
  },
  {
    id: "georg", name: "St.-Georgs-Verteidigung", side: "b",
    summary: "Mit a6 und b5 startet Schwarz sofort am Damenflügel. Eine Überraschungswaffe.",
    ideas: ["b5 und Lb7 setzen e4 unter Druck.", "Weiß hat freie Hand im Zentrum.", "Berühmt durch Miles gegen Karpow."],
    lines: [
      {name: "Hauptvariante", moves: "e4 a6 <> d4 b5 Nf3 Bb7 Bd3 e6 O-O Nf6"}
    ]
  },

  // ---------- Geschlossene Spiele ----------
  {
    id: "damengambit", name: "Damengambit abgelehnt", side: "b",
    summary: "Schwarz hält den Stützpunkt d5 mit e6. Eine der solidesten Antworten auf 1.d4.",
    ideas: ["d5 halten und rochieren.", "Später mit c5 oder dxc4 und e5 befreien.", "Der Läufer c8 braucht den meisten Plan."],
    lines: [
      {name: "Orthodoxe Verteidigung", moves: "d4 d5 c4 e6 <> {Schwarz hält d5.} Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7 <Orthodoxe Verteidigung> Rc1 c6 Bd3 dxc4 Bxc4 Nd5"},
      {name: "Tartakower-Verteidigung", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 <Tartakower-Verteidigung> {Der Läufer c8 kommt nach b7.} cxd5 Nxd5 Bxe7 Qxe7"},
      {name: "Lasker-Verteidigung", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4 <Lasker-Verteidigung> {Figurentausch befreit die Stellung.} Bxe7 Qxe7 cxd5 Nxc3 bxc3 exd5 Qb3"},
      {name: "Abtauschvariante", moves: "d4 d5 c4 e6 Nc3 Nf6 cxd5 <Abtauschvariante> exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O Nf3 Re8"},
      {name: "Cambridge-Springs", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5 <Cambridge-Springs-Variante> {Die Dame nutzt die Fesselung aus.} Nd2 Bb4 Qc2 O-O"},
      {name: "Tarrasch-Verteidigung", moves: "d4 d5 c4 e6 Nc3 c5 <Tarrasch-Verteidigung> {Aktives Spiel, dafür oft ein isolierter Bauer.} cxd5 exd5 Nf3 Nc6 g3 Nf6 Bg2 Be7 O-O O-O"},
      {name: "Semi-Tarrasch", moves: "d4 d5 c4 e6 Nc3 Nf6 Nf3 c5 <Semi-Tarrasch> cxd5 Nxd5 e4 Nxc3 bxc3 cxd4 cxd4 Bb4+ Bd2 Bxd2+ Qxd2 O-O"},
      {name: "Ragosin-Verteidigung", moves: "d4 d5 c4 e6 Nc3 Nf6 Nf3 Bb4 <Ragosin-Verteidigung> {Der Läufer fesselt den Springer.} Bg5 h6 Bxf6 Qxf6 e3 O-O Rc1"}
    ]
  },
  {
    id: "dga", name: "Damengambit angenommen", side: "b",
    summary: "Schwarz nimmt c4, ohne den Bauern halten zu wollen, und bekommt dafür freies Figurenspiel.",
    ideas: ["Den Bauern nicht festhalten.", "Später mit c5 das Zentrum angreifen.", "Weiß bekommt das Zentrum, Schwarz die Felder."],
    lines: [
      {name: "Klassische Variante", moves: "d4 d5 c4 dxc4 <> {Schwarz nimmt, gibt den Bauern aber bald zurück.} Nf3 Nf6 e3 e6 Bxc4 c5 <Klassische Variante> O-O a6"},
      {name: "Zentrumsvariante 3.e4", moves: "d4 d5 c4 dxc4 e4 <Zentrumsvariante> e5 Nf3 exd4 Bxc4 Nc6 O-O"}
    ]
  },
  {
    id: "slawisch", name: "Slawische Verteidigung", side: "b",
    summary: "Schwarz deckt d5 mit c6 und lässt dem Läufer c8 die Diagonale frei.",
    ideas: ["d5 halten, ohne den Läufer einzusperren.", "Oft dxc4 mit folgendem b5.", "Halbslawisch kombiniert c6 und e6."],
    lines: [
      {name: "Hauptvariante 4…dxc4", moves: "d4 d5 c4 c6 <> {Deckt d5 und hält die Läuferdiagonale offen.} Nf3 Nf6 Nc3 dxc4 <Hauptvariante> a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7"},
      {name: "Halbslawisch – Meraner Variante", moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 <Halbslawisch> {c6 und e6 zusammen ergeben eine sehr feste Stellung.} e3 Nbd7 Bd3 dxc4 Bxc4 b5 <Meraner Variante> Bd3 Bb7"},
      {name: "Halbslawisch – Anti-Meran", moves: "d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 Bg5 <Anti-Meraner Variante> h6 Bxf6 Qxf6 e3"},
      {name: "Abtauschvariante", moves: "d4 d5 c4 c6 cxd5 <Abtauschvariante> cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5 e3 e6"}
    ]
  },
  {
    id: "albin", name: "Albin-Gegengambit", side: "b",
    summary: "Schwarz antwortet auf das Damengambit mit dem Gegenschlag e5. Der Bauer d4 wird zum Dorn in der weißen Stellung.",
    ideas: ["Der Bauer d4 engt Weiß ein.", "Schnelle Entwicklung und lange Rochade.", "Falle: Lasker-Falle mit Unterverwandlung."],
    lines: [
      {name: "Hauptvariante", moves: "d4 d5 c4 e5 <> {Schwarz opfert einen Bauern für Raum.} dxe5 d4 Nf3 Nc6 g3 Be6 Nbd2 Qd7 Bg2"}
    ]
  },
  {
    id: "tschigorin", name: "Tschigorin-Verteidigung", side: "b",
    summary: "Schwarz entwickelt mit Sc6 und setzt auf Figurenspiel statt auf eine feste Bauernstruktur.",
    ideas: ["Springer und Läufer statt Bauern.", "Der Läufer g4 kann auf f3 tauschen.", "Unbalanciert und überraschend."],
    lines: [
      {name: "Hauptvariante", moves: "d4 d5 c4 Nc6 <> {Figuren zuerst.} Nc3 dxc4 Nf3 Nf6 e4 Bg4 Be3 e6"}
    ]
  },
  {
    id: "london", name: "London-System", side: "w",
    summary: "Weiß baut immer dieselbe Aufstellung: Lf4, e3, c3, Sf3, Sbd2, Ld3. Wenig Theorie und klare Pläne.",
    ideas: ["Der Läufer kommt vor e3 nach f4.", "Die Aufstellung passt gegen fast alles.", "Später Angriff mit Se5 und oft g4 oder Dh5."],
    lines: [
      {name: "Gegen 1…d5", moves: "d4 d5 Bf4 <> {Der Läufer kommt heraus, bevor e3 ihn einsperrt.} Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3"},
      {name: "Mit 2.Sf3", moves: "d4 d5 Nf3 Nf6 Bf4 <> c5 e3 Nc6 c3 e6 Nbd2 Bd6 Bg3 O-O Bd3"},
      {name: "Gegen Königsindisch", moves: "d4 Nf6 Nf3 g6 Bf4 <> Bg7 e3 O-O Be2 d6 h3"},
      {name: "Sofort 2.Lf4", moves: "d4 Nf6 Bf4 <> d5 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3"},
      {name: "Jobava-London", moves: "d4 d5 Nc3 Nf6 Bf4 <Jobava-London> {Der Springer steht auf c3 aggressiver.} e6 e3 Bd6 Bg3"}
    ]
  },
  {
    id: "colle", name: "Colle-System", side: "w",
    summary: "Ein ruhiger Aufbau mit e3, Ld3 und Sbd2. Der Durchbruch e4 kommt später, dann wirkt alles auf den König.",
    ideas: ["e3, Ld3, O-O, Sbd2 aufbauen.", "Dann e4 als Hebel.", "Mit b3 und Lb2 wird daraus Colle-Zukertort."],
    lines: [
      {name: "Hauptvariante", moves: "d4 d5 Nf3 Nf6 e3 <> {Ruhig, aber der Läufer c1 bleibt drinnen.} e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O dxc5 Bxc5 e4"},
      {name: "Colle-Zukertort", moves: "d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 b3 <Colle-Zukertort> {Der Läufer kommt nach b2.} Nc6 O-O Bd6 Bb2 O-O Nbd2"}
    ]
  },
  {
    id: "stonewall", name: "Stonewall-Angriff", side: "w",
    summary: "Weiß stellt die Bauern auf c3, d4, e3 und f4 und richtet alle Figuren auf den schwarzen König.",
    ideas: ["Se5 ist der feste Vorposten.", "Angriff über f- und h-Linie.", "Gegen Anfänger sehr gefährlich."],
    lines: [
      {name: "Hauptvariante", moves: "d4 d5 e3 Nf6 Bd3 c5 c3 Nc6 f4 <> {Die Stonewall-Bauernkette steht.} Bg4 Nf3 e6 Nbd2 Bd6 O-O"}
    ]
  },
  {
    id: "torre", name: "Torre-Angriff", side: "w",
    summary: "Wie London, aber der Läufer geht nach g5 und fesselt den Springer.",
    ideas: ["Lg5 gegen den Springer f6.", "e3, Sbd2, c3 als Aufbau.", "Später e4 mit Raumgewinn."],
    lines: [
      {name: "Hauptvariante", moves: "d4 Nf6 Nf3 e6 Bg5 <> {Der Läufer fesselt den Springer.} c5 e3 d5 Nbd2 Be7 c3 Nbd7 Bd3"}
    ]
  },
  {
    id: "trompowsky", name: "Trompowsky-Angriff", side: "w",
    summary: "Direkt 2.Lg5: Weiß vermeidet die riesige Theorie der indischen Systeme.",
    ideas: ["Schwarz muss sofort eine Entscheidung treffen.", "Bereit, den Läufer gegen den Springer zu geben.", "Danach e4 und d4 im Zentrum."],
    lines: [
      {name: "Gegen 2…Se4", moves: "d4 Nf6 Bg5 <> {Sofort gegen den Springer.} Ne4 Bf4 c5 f3 Qa5+ c3 Nf6 d5"},
      {name: "Gegen 2…e6", moves: "d4 Nf6 Bg5 e6 e4 h6 Bxf6 Qxf6 c3 d6"}
    ]
  },
  {
    id: "veresov", name: "Veresov-Angriff", side: "w",
    summary: "Weiß bringt erst den Springer nach c3 und dann den Läufer nach g5: ein unübliches, aktives System.",
    ideas: ["Sc3 und Lg5 statt c4.", "Oft lange Rochade.", "f3 und e4 als Bauernhebel."],
    lines: [
      {name: "Hauptvariante", moves: "d4 d5 Nc3 Nf6 Bg5 <> {Der Läufer fesselt.} Nbd7 Nf3 g6 e3 Bg7 Bd3 c5"}
    ]
  },
  {
    id: "bdg", name: "Blackmar-Diemer-Gambit", side: "w",
    summary: "Weiß opfert den e-Bauern, später oft auch den f-Bauern, für offene Linien gegen den König.",
    ideas: ["Schnelle Entwicklung, offene f-Linie.", "Riskant gegen gute Verteidigung.", "Bei Hobbyspielern sehr beliebt."],
    lines: [
      {name: "Angenommen mit 4…exf3", moves: "d4 d5 e4 <> {Weiß opfert den Bauern.} dxe4 Nc3 Nf6 f3 exf3 Nxf3 e6 Bg5 Be7 Bd3"}
    ]
  },
  {
    id: "englund", name: "Englund-Gambit", side: "b",
    summary: "1…e5 gegen 1.d4 ist objektiv schlecht, stellt aber eine bekannte Falle.",
    ideas: ["Nur als Überraschung geeignet.", "Falle: …Db4+ und …Dxb2.", "Weiß gibt den Bauern am besten mit Lc3 nicht her."],
    lines: [
      {name: "Die Falle", moves: "d4 e5 <> {Ein Bauer für eine Falle.} dxe5 Nc6 Nf3 Qe7 Bf4 Qb4+ Bd2 Qxb2 Bc3 Bb4 Qd2 Bxc3 Qxc3 Qc1#", trap: true}
    ]
  },

  // ---------- Indische Systeme ----------
  {
    id: "nimzoindisch", name: "Nimzoindische Verteidigung", side: "b",
    summary: "Der Läufer fesselt den Springer c3 und verhindert e4. Eine der angesehensten Antworten auf 1.d4.",
    ideas: ["Die Fesselung kontrolliert e4.", "Bereit, den Läufer gegen den Springer zu geben.", "Doppelbauern auf c3 sind das Ziel."],
    lines: [
      {name: "Rubinstein-Variante 4.e3", moves: "d4 Nf6 c4 e6 Nc3 Bb4 <> {Fesselt den Springer und kämpft um e4.} e3 <Rubinstein-Variante> O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3 bxc3 dxc4 Bxc4"},
      {name: "Klassische Variante 4.Dc2", moves: "d4 Nf6 c4 e6 Nc3 Bb4 Qc2 <Klassische Variante> {Weiß vermeidet Doppelbauern.} O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 e3 d6"},
      {name: "Sämisch-Variante 4.a3", moves: "d4 Nf6 c4 e6 Nc3 Bb4 a3 <Sämisch-Variante> Bxc3+ bxc3 c5 e3 Nc6 Bd3 O-O Ne2 b6"},
      {name: "Leningrader Variante 4.Lg5", moves: "d4 Nf6 c4 e6 Nc3 Bb4 Bg5 <Leningrader Variante> h6 Bh4 c5 d5 d6 e3"}
    ]
  },
  {
    id: "damenindisch", name: "Damenindische Verteidigung", side: "b",
    summary: "Der Läufer kommt nach b7 oder a6 und kontrolliert die langen Diagonalen.",
    ideas: ["Kampf um e4 mit dem Läufer.", "Solide und zäh.", "Weiß fianchettiert meist auch."],
    lines: [
      {name: "Hauptvariante 4.g3 La6", moves: "d4 Nf6 c4 e6 Nf3 b6 <> {Der Läufer wird nach b7 oder a6 entwickelt.} g3 Ba6 b3 Bb4+ Bd2 Be7 Bg2 c6 Bc3 d5"},
      {name: "Klassisch 4.g3 Lb7", moves: "d4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O Nc3 Ne4 Qc2 Nxc3 Qxc3"},
      {name: "Petrosjan-Variante 4.a3", moves: "d4 Nf6 c4 e6 Nf3 b6 a3 <Petrosjan-Variante> {Verhindert Lb4.} Bb7 Nc3 d5 cxd5 Nxd5"}
    ]
  },
  {
    id: "bogoindisch", name: "Bogoljubow-Indisch", side: "b",
    summary: "Schwarz gibt früh Schach auf b4 und tauscht Läufer, um bequem zu entwickeln.",
    ideas: ["Schach auf b4 stört die Entwicklung.", "Oft Tausch auf d2.", "Ruhiger Ausgleich."],
    lines: [
      {name: "Hauptvariante 4.Ld2", moves: "d4 Nf6 c4 e6 Nf3 Bb4+ <> {Schach mit Entwicklung.} Bd2 Qe7 g3 Nc6 Bg2 Bxd2+ Nbxd2 d6 O-O"},
      {name: "Variante 4.Sbd2", moves: "d4 Nf6 c4 e6 Nf3 Bb4+ Nbd2 b6 a3 Bxd2+ Qxd2 Bb7"}
    ]
  },
  {
    id: "katalanisch", name: "Katalanische Eröffnung", side: "w",
    summary: "Weiß kombiniert das Damengambit mit einem Läufer auf g2, der lange auf den schwarzen Damenflügel drückt.",
    ideas: ["Lg2 ist die Schlüsselfigur.", "Bauer c4 darf auch geopfert werden.", "Langfristiger Druck statt schneller Angriff."],
    lines: [
      {name: "Geschlossene Variante", moves: "d4 Nf6 c4 e6 g3 <> {Der Läufer kommt auf die lange Diagonale.} d5 Bg2 Be7 Nf3 O-O O-O Nbd7 <Geschlossene Variante> Qc2 c6 Nbd2 b6 b3 Bb7"},
      {name: "Offene Variante", moves: "d4 Nf6 c4 e6 g3 d5 Bg2 dxc4 <Offene Variante> {Schwarz nimmt den Bauern c4.} Nf3 Be7 O-O O-O Qc2 a6 Qxc4 b5 Qc2 Bb7"}
    ]
  },
  {
    id: "koenigsindisch", name: "Königsindische Verteidigung", side: "b",
    summary: "Schwarz überlässt Weiß das Zentrum und greift es später mit e5 oder c5 an. Oft Angriff auf beiden Flügeln.",
    ideas: ["Läufer g7, Rochade, dann e5.", "Schwarz stürmt am Königsflügel mit f5.", "Weiß bricht am Damenflügel durch."],
    lines: [
      {name: "Klassische Variante", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 <> {Fianchetto und später der Gegenschlag.} Nf3 O-O Be2 e5 <Klassische Variante> O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5 f3 f4 Bf2"},
      {name: "Sämisch-Variante", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 <Sämisch-Variante> {Festes Zentrum, oft lange Rochade.} O-O Be3 e5 d5 c6 Qd2 cxd5 cxd5 a6"},
      {name: "Vierbauernangriff", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f4 <Vierbauernangriff> {Maximales Zentrum.} O-O Nf3 c5 d5 e6 Be2 exd5 cxd5 Bg4"},
      {name: "Awerbach-Variante", moves: "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Be2 O-O Bg5 <Awerbach-Variante> c5 d5 e6 Qd2"},
      {name: "Fianchetto-Variante", moves: "d4 Nf6 c4 g6 Nf3 Bg7 g3 <Fianchetto-Variante> {Weiß stellt seinen Läufer ebenfalls auf die lange Diagonale.} O-O Bg2 d6 O-O Nbd7 Nc3 e5 e4"}
    ]
  },
  {
    id: "gruenfeld", name: "Grünfeld-Verteidigung", side: "b",
    summary: "Schwarz lässt Weiß ein großes Zentrum bauen und greift es sofort mit Läufer g7 und c5 an.",
    ideas: ["d5 fordert das Zentrum sofort heraus.", "Der Läufer g7 ist die Hauptwaffe.", "c5 setzt d4 unter Druck."],
    lines: [
      {name: "Abtauschvariante", moves: "d4 Nf6 c4 g6 Nc3 d5 <> {Der Gegenschlag im Zentrum.} cxd5 <Abtauschvariante> Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Be3 Qa5 Qd2 O-O Rc1"},
      {name: "Variante mit Lf4", moves: "d4 Nf6 c4 g6 Nc3 d5 Bf4 <Lf4-Variante> Bg7 e3 O-O Rc1 c5"},
      {name: "Russisches System", moves: "d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 <Russisches System> dxc4 Qxc4 O-O e4 Bg4 Be3 Nfd7"}
    ]
  },
  {
    id: "benoni", name: "Benoni-Verteidigung", side: "b",
    summary: "Schwarz greift d4 mit c5 an und bekommt nach d5 ein asymmetrisches Spiel mit Bauernmehrheit am Damenflügel.",
    ideas: ["Läufer g7 auf der langen Diagonale.", "Bauernmehrheit am Damenflügel.", "Benkö opfert einen Bauern für offene Linien."],
    lines: [
      {name: "Moderne Benoni", moves: "d4 Nf6 c4 c5 d5 <> {Weiß gewinnt Raum.} e6 Nc3 exd5 cxd5 d6 <Moderne Benoni> e4 g6 Nf3 Bg7 Be2 O-O O-O Re8"},
      {name: "Benkö-Gambit", moves: "d4 Nf6 c4 c5 d5 b5 <Benkö-Gambit> {Schwarz opfert einen Bauern für offene a- und b-Linien.} cxb5 a6 bxa6 Bxa6 Nc3 d6 e4 Bxf1 Kxf1 g6"},
      {name: "Alt-Benoni", moves: "d4 c5 <Alt-Benoni> {Schwarz greift d4 sofort an.} d5 e5 e4 d6 Nc3 Be7 Nf3 Bg4"}
    ]
  },
  {
    id: "budapester", name: "Budapester Gambit", side: "b",
    summary: "Schwarz opfert auf 2…e5 einen Bauern und holt ihn oft zurück, mit sehr aktiven Figuren.",
    ideas: ["Sg4 greift e5 an.", "Druck auf e5 mit Sc6 und De7.", "Überraschungswaffe gegen 1.d4."],
    lines: [
      {name: "Hauptvariante", moves: "d4 Nf6 c4 e5 <> {Schwarz opfert einen Bauern.} dxe5 Ng4 Bf4 Nc6 Nf3 Bb4+ Nbd2 Qe7 e3 Ngxe5 Nxe5 Nxe5 Be2"}
    ]
  },
  {
    id: "altindisch", name: "Altindische Verteidigung", side: "b",
    summary: "Wie Königsindisch, aber der Läufer bleibt auf e7. Fest und leicht zu lernen.",
    ideas: ["d6, e5, Sbd7, Le7.", "Festes Zentrum.", "Etwas weniger aktiv als Königsindisch."],
    lines: [
      {name: "Hauptvariante", moves: "d4 Nf6 c4 d6 <> {Schwarz bereitet e5 vor.} Nc3 e5 Nf3 Nbd7 e4 Be7 Be2 O-O O-O c6"}
    ]
  },
  {
    id: "hollaendisch", name: "Holländische Verteidigung", side: "b",
    summary: "Schwarz kämpft mit f5 um e4 und plant einen Angriff am Königsflügel.",
    ideas: ["f5 kontrolliert e4.", "Angriff am Königsflügel, aber der König wird offener.", "Drei Aufstellungen: Leningrad, Stonewall, klassisch."],
    lines: [
      {name: "Leningrader Variante", moves: "d4 f5 <> {Kampf um e4 mit dem f-Bauern.} g3 Nf6 Bg2 g6 <Leningrader Variante> Nf3 Bg7 O-O O-O c4 d6"},
      {name: "Stonewall-Variante", moves: "d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 <Stonewall-Variante> {Feste Bauernkette, aber Loch auf e5.} O-O Bd6 c4 c6"},
      {name: "Klassische Variante", moves: "d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 <Klassische Variante> O-O O-O c4 d6"},
      {name: "Staunton-Gambit", moves: "d4 f5 e4 <Staunton-Gambit> {Weiß opfert einen Bauern für schnelle Entwicklung.} fxe4 Nc3 Nf6 Bg5 g6 f3 exf3 Nxf3 Bg7"}
    ]
  },

  // ---------- Flankenspiele ----------
  {
    id: "englisch", name: "Englische Eröffnung", side: "w",
    summary: "Weiß kontrolliert d5 vom Flügel aus. Sehr flexibel, oft mit Läufer auf g2.",
    ideas: ["c4 statt e4 oder d4.", "Sc3, g3, Lg2 sind der Standardaufbau.", "Viele Übergänge in andere Eröffnungen."],
    lines: [
      {name: "Umgekehrter Sizilianer", moves: "c4 <> {Kontrolliert d5 vom Flügel aus.} e5 <Umgekehrter Sizilianer> Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7"},
      {name: "Symmetrische Variante", moves: "c4 c5 <Symmetrische Variante> Nf3 Nc6 Nc3 Nf6 g3 g6 Bg2 Bg7 O-O O-O d4 cxd4 Nxd4"},
      {name: "Mikenas-Carls-Variante", moves: "c4 Nf6 Nc3 e6 e4 <Mikenas-Carls-Variante> c5 e5 Ng8 Nf3 Nc6 d4 cxd4 Nxd4 Nxe5"}
    ]
  },
  {
    id: "reti", name: "Réti-Eröffnung", side: "w",
    summary: "Weiß greift das Zentrum aus der Ferne an, statt es mit Bauern zu besetzen.",
    ideas: ["Sf3, g3, Lg2 und c4.", "Das Zentrum wird von der Seite bekämpft.", "Sehr flexibel in der Zugfolge."],
    lines: [
      {name: "Hauptvariante 2.c4", moves: "Nf3 <> {Flexibel: noch keine Bauern im Zentrum.} d5 c4 e6 g3 Nf6 Bg2 Be7 O-O O-O b3 c5 Bb2 Nc6 e3"}
    ]
  },
  {
    id: "kia", name: "Königsindischer Angriff", side: "w",
    summary: "Weiß spielt die Königsindische Aufstellung mit einem Tempo mehr. Immer gleicher Aufbau, wenig Theorie.",
    ideas: ["Sf3, g3, Lg2, O-O, d3, Sbd2, e4.", "Der Aufbau passt gegen fast alles.", "Später Angriff am Königsflügel mit e5."],
    lines: [
      {name: "Hauptvariante", moves: "Nf3 d5 g3 <> {Der Läufer kommt nach g2.} c5 Bg2 Nc6 O-O e5 d3 Nf6 Nbd2 Be7 e4 O-O"}
    ]
  },
  {
    id: "bird", name: "Bird-Eröffnung", side: "w",
    summary: "1.f4 kontrolliert e5, wie eine Holländische Verteidigung mit Weiß.",
    ideas: ["Kontrolle über e5.", "Oft Fianchetto auf b2 oder g2.", "Vorsicht vor dem From-Gambit."],
    lines: [
      {name: "Hauptvariante", moves: "f4 <> {Weiß kämpft um e5.} d5 Nf3 Nf6 e3 g6 Be2 Bg7 O-O O-O d3 c5"},
      {name: "From-Gambit", moves: "f4 e5 <From-Gambit> {Schwarz öffnet die Linien zum weißen König.} fxe5 d6 exd6 Bxd6 Nf3 g5 g3"}
    ]
  },
  {
    id: "larsen", name: "Larsen-Eröffnung", side: "w",
    summary: "Weiß stellt den Läufer sofort auf b2 und kontrolliert das Zentrum aus der Ferne.",
    ideas: ["Lb2 zielt auf e5 und g7.", "Sehr flexibel.", "Weiß überlässt Schwarz zunächst das Zentrum."],
    lines: [
      {name: "Gegen 1…e5", moves: "b3 <> {Der Läufer kommt nach b2.} e5 Bb2 Nc6 e3 d5 Bb5 Bd6"}
    ]
  },
  {
    id: "selten", name: "Seltene Anfangszüge", side: "w",
    summary: "Ungewöhnliche erste Züge, die eher überraschen als objektiven Vorteil bringen.",
    ideas: ["Gut, um Gegner aus der Theorie zu holen.", "Das Zentrum sollte trotzdem bald folgen.", "Gegen diese Züge reicht meist normales Entwickeln."],
    lines: [
      {name: "Sokolski-Eröffnung", moves: "b4 <Sokolski-Eröffnung> {Auch Polnisch oder Orang-Utan genannt.} e5 Bb2 Bxb4 Bxe5 Nf6 c4 O-O"},
      {name: "Grob-Angriff", moves: "g4 <Grob-Angriff> {Riskant: Der Königsflügel wird geschwächt.} d5 Bg2 Bxg4 c4 c6 cxd5 cxd5 Qb3"},
      {name: "Dunst-Eröffnung", moves: "Nc3 <Dunst-Eröffnung> d5 e4 d4 Nce2 e5 Ng3"},
      {name: "Benkö-Eröffnung", moves: "g3 <Benkö-Eröffnung> d5 Bg2 e5 d3 Nf6 Nf3"},
      {name: "Van’t-Kruijs-Eröffnung", moves: "e3 <Van’t-Kruijs-Eröffnung> e5 d4 exd4 exd4 d5 Nf3"},
      {name: "Mieses-Eröffnung", moves: "d3 <Mieses-Eröffnung> d5 Nf3 Nf6 g3 c5 Bg2"},
      {name: "Anderssen-Eröffnung", moves: "a3 <Anderssen-Eröffnung> e5 e4 Nf6 Nc3 d5"},
      {name: "Saragossa-Eröffnung", moves: "c3 <Saragossa-Eröffnung> d5 d4 Nf6 Bf4 c5 e3"},
      {name: "Amar-Eröffnung", moves: "Nh3 <Amar-Eröffnung> d5 g3 e5 f4"}
    ]
  }
]

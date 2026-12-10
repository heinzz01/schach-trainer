// Eröffnungs-Repertoire.
// Züge in englischer SAN (für chess.js), Anzeige wird auf deutsche Notation umgestellt.
// Syntax je Variante:  Zug [Tipp vor dem Zug] {Erklärung nach dem Zug}
// Tipp und Erklärung sind optional. Gemeinsame Anfänge mehrerer Varianten
// brauchen die Texte nur einmal – die App nimmt den ersten vorhandenen.

export const REPERTOIRES = [
  {
    id: "italienisch",
    keyPly: 5, // so viele Halbzüge zeigt das Vorschaubild
    name: "Italienische Partie",
    side: "w",
    short: "Weiß · 1.e4 e5 2.Sf3 Sc6 3.Lc4",
    summary:
      "Die klassischste Eröffnung überhaupt: schnelle Entwicklung, der Läufer zielt auf f7 – den schwächsten Punkt von Schwarz. Gegen Anfänger extrem gefährlich (Fried Liver, Légal-Matt, Petrow-Falle). Das Repertoire deckt auch alle anderen schwarzen Antworten auf 1.e4 ab.",
    ideas: [
      "Zentrum mit e4 (und später d4) besetzen.",
      "Springer vor Läufer, dann schnell rochieren.",
      "Der Läufer auf c4 zielt auf f7 – dort lauern die meisten Fallen.",
      "c3 + d4 baut ein starkes Bauernzentrum.",
      "Nicht gierig werden, wenn Schwarz eine Falle stellt (Blackburne-Shilling!)."
    ],
    lines: [
      {
        name: "Giuoco Piano – Hauptvariante",
        freq: 3,
        moves: `e4 [Besetze das Zentrum mit einem Bauern.] {Der Königsbauer besetzt das Zentrum und öffnet Dame und Läufer den Weg.}
          e5 {Schwarz antwortet symmetrisch – die häufigste Antwort.}
          Nf3 [Entwickle eine Figur mit Angriff.] {Der Springer greift sofort den Bauern e5 an.}
          Nc6 {Schwarz deckt e5.}
          Bc4 [Welcher Läufer-Zug zielt auf den schwächsten Punkt f7?] {Die Italienische Partie: Der Läufer zielt auf f7, das nur vom König gedeckt ist.}
          Bc5 {Giuoco Piano – Schwarz spiegelt die Idee und zielt auf f2.}
          c3 [Bereite den Zentrumsvorstoß d4 vor.] {c3 bereitet d4 vor – dann hast du zwei Bauern im Zentrum.}
          Nf6 {Schwarz greift e4 an.}
          d4 [Jetzt der Zentrumsvorstoß!] {Angriff auf Läufer und e5 gleichzeitig.}
          exd4 {Schwarz muss tauschen.}
          cxd4 [Zurückschlagen – mit welchem Bauern bleibt das Zentrum stark?] {Jetzt stehen e4 und d4 nebeneinander – ein Traumzentrum.}
          Bb4+ {Schach! Der Läufer muss weichen.}
          Bd2 [Blocke das Schach mit Entwicklung.] {Läufer gegen Läufer – solide und sicher.}
          Bxd2+ {Abtausch.}
          Nbxd2 [Mit welcher Figur zurückschlagen, damit sie gleich entwickelt ist?] {Der Damenspringer wird entwickelt und deckt e4.}
          d5 {Schwarz greift das Zentrum an – der richtige Befreiungszug.}
          exd5 [Schlag den Störenfried.] {Tausch im Zentrum.}
          Nxd5 {Der Springer steht zentral.}
          Qb3 [Welcher Damenzug greift gleichzeitig d5 und b7 an?] {Die Dame greift d5 und b7 an – Schwarz muss genau spielen.}
          Nce7 {Deckt d5 noch einmal.}
          O-O [König in Sicherheit!] {Rochade. Du stehst aktiver, dein d4-Bauer kontrolliert das Zentrum.}
          O-O {Auch Schwarz rochiert.}
          Rfe1 [Bring den Turm auf die offene Linie.] {Der Turm besetzt die halboffene e-Linie. Gute Stellung für Weiß.}`
      },
      {
        name: "Giuoco Piano – Schwarz spielt passiv 4…d6",
        freq: 2,
        moves: `e4 e5 Nf3 Nc6 Bc4 Bc5 c3
          d6 {Passiv: Schwarz deckt e5 mit dem Bauern statt Druck zu machen.}
          d4 [Nutze die Chance für das Zentrum.] {Genau wie gegen 4…Sf6 – d4 nimmt das Zentrum.}
          exd4 cxd4
          Bb6 {Der Läufer zieht sich zurück, ohne Schach.}
          O-O [Erst der König, dann der Rest.] {Rochade – der Springer kommt nach c3.}
          Nf6 Nc3 [Entwickle die letzte Leichtfigur.] {Alle Figuren raus, e4 ist gedeckt.}
          O-O
          h3 [Verhindere, dass ein schwarzer Läufer auf g4 deinen Springer fesselt.] {h3 verhindert …Lg4. Weiß hat das perfekte Zentrum.}`
      },
      {
        name: "Giuoco Piano – 4…De7",
        freq: 1,
        moves: `e4 e5 Nf3 Nc6 Bc4 Bc5 c3
          Qe7 {Die Dame deckt e5, damit der Bauer nach d4 nicht verloren geht.}
          d4 [Trotzdem: Zentrum!] {Schwarz kann nicht gut tauschen.}
          Bb6 O-O [Rochade.] Nf6 Re1 [Stütze e4 mit dem Turm.] {Der Turm deckt e4.}
          d6 h3 [Prophylaxe gegen …Lg4.] {Solide – Weiß hat mehr Raum.}`
      },
      {
        name: "Zweispringerspiel – Hauptvariante 5…Sa5",
        freq: 3,
        moves: `e4 e5 Nf3 Nc6 Bc4
          Nf6 {Zweispringerspiel: Schwarz greift sofort e4 an.}
          Ng5 [Ein Springer-Angriff auf f7!] {Springer und Läufer greifen f7 an – Schwarz muss sich verteidigen.}
          d5 {Der einzig gute Zug: d5 blockiert die Läufer-Diagonale.}
          exd5 [Schlag den Bauern.] {Weiß gewinnt erst einmal einen Bauern.}
          Na5 {Der beste Zug: Schwarz greift den Läufer an.}
          Bb5+ [Weiche mit Schach aus.] {Mit Schach – Schwarz muss reagieren.}
          c6 {Schwarz opfert den Bauern für Entwicklung.}
          dxc6 [Nimm an.] bxc6
          Be2 [Bring den Läufer in Sicherheit.] {Der Läufer zieht sich zurück. Weiß hat einen Bauern mehr.}
          h6 {Der Springer auf g5 wird angegriffen.}
          Nf3 [Der Springer muss weg – wohin zurück?] {Zurück in die Mitte.}
          e4 {Schwarz jagt den Springer weiter.}
          Ne5 [Zentralisieren!] {Der Springer steht auf e5 stark.}
          Bd6 d4 [Stütze den Springer mit einem Bauern.] {d4 stützt e5. Weiß hat einen Bauern mehr, Schwarz etwas Entwicklung.}`
      },
      {
        name: "Fried Liver – 5…Sxd5? (Falle!)",
        freq: 3,
        trap: true,
        moves: `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5
          Nxd5 {Fehler! Der typische Anfängerzug. Jetzt kommt das Fried-Liver-Opfer.}
          Nxf7 [Opfere den Springer auf f7!] {Das Fried-Liver-Opfer: Der König wird ins Freie gezwungen.}
          Kxf7 {Erzwungen, sonst verliert Schwarz Dame/Turm.}
          Qf3+ [Schach mit der Dame – sie greift auch d5 an.] {Doppelangriff: Schach und Druck auf den Springer d5.}
          Ke6 {Der König muss den Springer decken – und steht in der Mitte.}
          Nc3 [Erhöhe den Druck auf d5.] {Drei Angreifer auf d5!}
          Nce7 {Schwarz deckt d5 ein drittes Mal.}
          d4 [Öffne das Zentrum gegen den König.] {Die Linien gegen den König werden geöffnet.}
          c6 dxe5 [Schlag zurück – jede offene Linie hilft gegen den König auf e6.] {Der König auf e6 steht im Kreuzfeuer. Weiß droht Lg5, O-O und Te1 – klarer Vorteil für Weiß.}`
      },
      {
        name: "Fried Liver – 8…Scb4",
        freq: 2,
        trap: true,
        moves: `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3
          Ncb4 {Schwarz deckt d5 mit dem anderen Springer und droht …Sxc2+.}
          Bb3 [Decke c2 – und halte den Druck auf d5.] {Der Läufer deckt c2, damit ist …Sxc2+ vom Tisch. d5 bleibt unter Beschuss.}
          c6 a3 [Jetzt vertreibe den Springer b4.] {Weicht der Springer, wackelt d5 – der schwarze König bleibt in der Mitte. Weiß steht klar besser.}`
      },
      {
        name: "Zweispringer – 4…h6? (Anfängerfehler)",
        freq: 2,
        trap: true,
        moves: `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5
          h6 {Fehler! Schwarz ignoriert die Drohung auf f7.}
          Nxf7 [Was greift dein Springer jetzt an?] {Der Springer nimmt f7 und gabelt Dame und Turm.}
          Qe7 Nxh8 [Hol dir den Turm.] {Weiß gewinnt die Qualität (Turm gegen Springer) und einen Bauern.}`
      },
      {
        name: "Traxler-Gegenangriff – 4…Lc5!?",
        freq: 1,
        moves: `e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5
          Bc5 {Traxler: Schwarz ignoriert f7 und greift f2 an. Sehr scharf!}
          Bxf7+ [Die sichere Antwort: Schlag mit Schach!] {Der sichere Weg: Läufer nimmt mit Schach, der König kann nicht rochieren.}
          Ke7 Bd5 [Bring den Läufer auf ein starkes Zentralfeld.] {Der Läufer steht stark und bremst …d5.}
          Rf8 O-O [In Sicherheit bringen!] {Weiß hat einen Bauern mehr und den sichereren König.}
          d6 c3 [Bereite d4 vor.] {Ruhig weiterentwickeln – Weiß steht besser.}`
      },
      {
        name: "Blackburne-Shilling-Falle – 3…Sd4",
        freq: 2,
        trap: true,
        moves: `e4 e5 Nf3 Nc6 Bc4
          Nd4 {Achtung, Falle! 4.Sxe5? Dg5! 5.Sxf7? Dxg2 6.Tf1 Dxe4+ 7.Le2 Sf3# – Matt. Nicht den Bauern e5 nehmen!}
          Nxd4 [Nicht gierig sein: Tausche den frechen Springer.] {Einfach tauschen – Schwarz hat ein Tempo verschwendet.}
          exd4 O-O [Rochade.] {Weiß entwickelt sich, der Bauer d4 wird später geschlagen.}
          d6 c3 [Greif den vorgerückten Bauern an.] {Weiß öffnet das Zentrum und steht klar besser.}`
      },
      {
        name: "Ungarische Verteidigung – 3…Le7",
        freq: 1,
        moves: `e4 e5 Nf3 Nc6 Bc4
          Be7 {Ungarisch: sehr passiv, Schwarz vermeidet alle Fallen.}
          d4 [Gegen passive Züge: das Zentrum nehmen!] {Weiß greift sofort an.}
          d6 d5 [Gewinne Raum mit Tempo.] {Der Springer wird vertrieben.}
          Nb8 Bd3 [Stelle den Läufer hinter e4.] {Der Läufer schützt e4 und macht Platz für c4.}
          Nf6 c4 [Zementiere den Raumvorteil.] O-O Nc3 {Weiß hat viel mehr Raum.}`
      },
      {
        name: "Philidor – Légal-Matt (Falle!)",
        freq: 2,
        trap: true,
        moves: `e4 e5 Nf3
          d6 {Philidor: Schwarz deckt e5 mit dem Bauern.}
          Bc4 [Ziel wieder f7.] {Wie immer: Läufer auf f7 ausrichten.}
          Bg4 {Schwarz fesselt den Springer an die Dame.}
          Nc3 [Entwickle einfach weiter – und stelle eine Falle.] {Die Falle ist gestellt!}
          g6 {Fehler! Jetzt kommt das berühmte Légal-Matt.}
          Nxe5 [Opfere die Dame! Der Springer hat ein Ziel …] {Der Springer «entfesselt» sich. Nimmt Schwarz die Dame, folgt Matt.}
          Bxd1 Bxf7+ [Schach!] {Der König muss auf e7.}
          Ke7 Nd5# [Setz Matt!] {Légal-Matt! Drei Leichtfiguren setzen Matt, obwohl Weiß die Dame verloren hat.}`
      },
      {
        name: "Philidor – Schwarz spielt 4…Sc6 5.h3 Lh5?",
        freq: 2,
        trap: true,
        moves: `e4 e5 Nf3 d6 Bc4 Bg4 Nc3
          Nc6 h3 [Frag den Läufer, was er vorhat.] {Der Läufer muss sich entscheiden.}
          Bh5 {Fehler! Jetzt klappt das Légal-Motiv.}
          Nxe5 [Wieder das Damenopfer-Motiv!] {Nimmt Schwarz die Dame: Lxf7+ Ke7 Sd5#.}
          Bxd1 Bxf7+ Ke7 Nd5# {Matt!}`
      },
      {
        name: "Philidor – solide 3…Le7",
        freq: 1,
        moves: `e4 e5 Nf3 d6 Bc4
          Be7 d4 [Zentrum öffnen.] exd4 Nxd4 [Zurückschlagen mit Zentralisierung.] Nf6 Nc3 O-O O-O {Weiß hat freieres Spiel und mehr Raum.}`
      },
      {
        name: "Russisch (Petrow) – Hauptvariante",
        freq: 2,
        moves: `e4 e5 Nf3
          Nf6 {Russisch: Schwarz greift e4 an, statt e5 zu decken.}
          Nxe5 [Schlag zuerst den Bauern.] {Weiß nimmt zuerst.}
          d6 {Richtig: Erst den Springer vertreiben.}
          Nf3 [Rückzug.] Nxe4 d4 [Zentrum!] d5 Bd3 [Entwickle mit Druck auf e4.] Bd6 O-O O-O c4 [Greif die Bauernkette an.] {Weiß hat leichten Vorteil.}`
      },
      {
        name: "Russisch – 3…Sxe4? (Damenfalle)",
        freq: 2,
        trap: true,
        moves: `e4 e5 Nf3 Nf6 Nxe5
          Nxe4 {Fehler! Schwarz kopiert einfach.}
          Qe2 [Welche Figur kann den Springer e4 fesseln?] {Die Dame greift e4 an – der Springer ist auf der e-Linie gefesselt.}
          Nf6 {Großer Fehler! Jetzt kommt ein Abzugsschach.}
          Nc6+ [Abzugsschach!] {Abzugsschach durch die Dame – gleichzeitig greift der Springer die schwarze Dame an. Weiß gewinnt die Dame.}`
      },
      {
        name: "Russisch – 3…Sxe4 4.De2 De7",
        freq: 1,
        moves: `e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2
          Qe7 {Bester Verteidigungszug.}
          Qxe4 [Hol dir den Springer.] d6 d4 [Decke den Springer mit einem Bauern.] dxe5 dxe5 {Weiß hat einen Bauern mehr.}`
      },
      {
        name: "Damiano – 2…f6? (Anfängerfehler)",
        freq: 1,
        trap: true,
        moves: `e4 e5 Nf3
          f6 {Schlecht: f6 schwächt den König.}
          Nxe5 [Opfere den Springer!] {Der Springer wird geopfert – dafür kommt die Dame.}
          fxe5 Qh5+ [Schach!] g6 Qxe5+ [Schach und Doppelangriff.] {Schach – und gleichzeitig Angriff auf h8.}
          Qe7 Qxh8 [Hol den Turm.] Nf6 {Weiß hat einen Turm mehr.}`
      },
      {
        name: "Sizilianisch – Alapin 2…d5",
        freq: 3,
        moves: `e4
          c5 {Sizilianisch – die häufigste Antwort auf Vereinsniveau.}
          c3 [Bereite d4 vor, ohne Theorie-Schlacht.] {Alapin-Variante: Weiß will d4 mit Bauern zurückschlagen.}
          d5 exd5 [Nimm.] Qxd5 d4 [Zentrum!] Nf6 Nf3 [Entwickeln.] Bg4 Be2 [Löse die Fesselung.] e6 O-O Nc6 h3 [Frag den Läufer.] {Weiß spielt danach Le3 und c4 – gute Stellung.}`
      },
      {
        name: "Sizilianisch – Alapin 2…Sf6",
        freq: 2,
        moves: `e4 c5 c3
          Nf6 {Schwarz greift e4 an.}
          e5 [Vertreibe den Springer mit Tempo.] Nd5 d4 [Zentrum.] cxd4 Nf3 [Entwickle zuerst.] Nc6 cxd4 [Zurückschlagen – jetzt hast du d4+e5.] d6 Bc4 [Greif den Springer d5 an.] Nb6 Bb5 [Bleib aktiv.] {Weiß hat Raumvorteil im Zentrum.}`
      },
      {
        name: "Sizilianisch – Alapin 2…e6",
        freq: 1,
        moves: `e4 c5 c3
          e6 d4 [Zentrum.] d5 exd5 [Tausch.] exd5 Nf3 Nc6 Bb5 [Fessle den Springer.] {Druck auf die schwarze Bauernstruktur.}`
      },
      {
        name: "Französisch – Vorstoß",
        freq: 2,
        moves: `e4
          e6 {Französisch: Schwarz bereitet d5 vor.}
          d4 [Nimm das ganze Zentrum.] d5 e5 [Gewinne Raum!] {Vorstoß-Variante: Weiß klemmt Schwarz ein.}
          c5 c3 [Stütze die Kette.] Nc6 Nf3 [Decke d4 noch mal.] Qb6 a3 [Bereite b4 vor.] {a3 droht b4 mit Raumgewinn.}
          c4 Nbd2 [Entwickeln.] Na5 Rb1 [Stütze b4.] Bd7 Be2 {Weiß hat Raum und spielt O-O und Te1.}`
      },
      {
        name: "Französisch – Vorstoß 5…Ld7",
        freq: 1,
        moves: `e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3
          Bd7 Be2 [Entwickle ruhig.] Nge7 Na3 [Der Springer will nach c2.] cxd4 cxd4 Nf5 Nc2 {Der Springer deckt d4. Solide.}`
      },
      {
        name: "Caro-Kann – Vorstoß",
        freq: 2,
        moves: `e4
          c6 {Caro-Kann: Schwarz bereitet d5 vor.}
          d4 [Zentrum.] d5 e5 [Raum!] Bf5 Nf3 [Entwickeln.] e6 Be2 [Ruhig entwickeln, dann rochieren.] Nd7 O-O Ne7 c3 h6 Nbd2 {Weiß hat Raum, Schwarz ist solide.}`
      },
      {
        name: "Caro-Kann – Vorstoß 3…c5",
        freq: 1,
        moves: `e4 c6 d4 d5 e5
          c5 dxc5 [Nimm den Bauern.] e6 Nf3 [Entwickeln.] Bxc5 Bd3 {Weiß hat leichten Entwicklungsvorsprung.}`
      },
      {
        name: "Skandinavisch – 3…Da5",
        freq: 2,
        moves: `e4
          d5 {Skandinavisch: Schwarz greift sofort e4 an.}
          exd5 [Nimm.] Qxd5 Nc3 [Greif die Dame mit Entwicklung an!] {Die Dame muss weg – Weiß gewinnt Zeit.}
          Qa5 d4 Nf6 Nf3 Bf5 Bc4 [Entwickle den Läufer aktiv.] c6 Bd2 [Achtung: Der Springer c3 ist gefesselt – decke ihn.] e6 Qe2 {Weiß spielt danach lange Rochade. Mehr Entwicklung.}`
      },
      {
        name: "Skandinavisch – 3…Dd8",
        freq: 1,
        moves: `e4 d5 exd5 Qxd5 Nc3
          Qd8 d4 Nf6 Nf3 Bg4 h3 [Frag den Läufer.] Bxf3 Qxf3 c6 Be3 {Weiß hat das Läuferpaar.}`
      },
      {
        name: "Skandinavisch – 3…Dd6",
        freq: 1,
        moves: `e4 d5 exd5 Qxd5 Nc3
          Qd6 d4 Nf6 Nf3 a6 g3 [Der Läufer will auf die lange Diagonale.] {Lg2 und O-O folgen.}`
      },
      {
        name: "Skandinavisch – 2…Sf6",
        freq: 1,
        moves: `e4 d5 exd5
          Nf6 d4 [Halte den Bauern nicht krampfhaft – nimm das Zentrum.] Nxd5 Nf3 g6 c4 [Vertreib den Springer.] Nb6 Nc3 Bg7 h3 {Weiß hat ein großes Zentrum.}`
      },
      {
        name: "Pirc – 1…d6",
        freq: 1,
        moves: `e4
          d6 d4 [Zentrum.] Nf6 Nc3 [Decke e4.] g6 Be3 [Plan: Le3, Dd2, f3 – der Angriffsplan.] Bg7 Qd2 c6 f3 {Weiß plant lange Rochade und h4–h5.}`
      },
      {
        name: "Moderne Verteidigung – 1…g6",
        freq: 1,
        moves: `e4
          g6 d4 [Zentrum.] Bg7 Nc3 d6 Be3 a6 Qd2 b5 f3 {Gleiches Schema wie gegen Pirc.}`
      },
      {
        name: "Aljechin – 1…Sf6",
        freq: 1,
        moves: `e4
          Nf6 e5 [Vertreib den Springer!] Nd5 d4 d6 Nf3 [Ruhig entwickeln.] Bg4 Be2 e6 O-O Be7 h3 Bh5 c4 [Vertreib den Springer weiter.] Nb6 Nc3 {Weiß hat viel Raum.}`
      },
      {
        name: "Nimzowitsch – 1…Sc6",
        freq: 1,
        moves: `e4
          Nc6 Nf3 [Entwickeln.] d6 d4 Nf6 Nc3 {Normale Entwicklung, Weiß hat das Zentrum.}`
      }
    ]
  },

  {
    id: "carokann",
    keyPly: 4, // so viele Halbzüge zeigt das Vorschaubild
    name: "Caro-Kann",
    side: "b",
    short: "Schwarz gegen 1.e4 · 1…c6",
    summary:
      "Die solide Antwort auf 1.e4: Erst c6, dann d5 – Schwarz bekommt ein stabiles Zentrum, der weiße Läufer bekommt kein Ziel auf f7. Gegen Anfänger ideal, weil wilde Angriffe (Schäfermatt & Co.) ins Leere laufen und du in ein ruhiges Endspiel mit besserer Struktur kommst.",
    ideas: [
      "c6 und d5: Zentrum mit Bauern.",
      "Der weiße-Felder-Läufer kommt VOR …e6 raus (nach f5 oder g4).",
      "Danach …e6, …Sd7, …Sf6 und Rochade.",
      "Gegen den Vorstoß e5: Druck auf d4 mit …c5 oder …Sc6.",
      "Fühlt sich langsam an, aber du stehst fast immer solide."
    ],
    lines: [
      {
        name: "Klassisch – Hauptvariante 4…Lf5",
        freq: 3,
        moves: `e4
          c6 [Bereite den Zentrumsbauern d5 vor.] {Caro-Kann: c6 bereitet …d5 vor.}
          d4
          d5 [Jetzt das Zentrum angreifen!] {Schwarz greift e4 an.}
          Nc3 {Klassisch: Weiß deckt e4.}
          dxe4 [Tausche im Zentrum.] {Schwarz tauscht.}
          Nxe4
          Bf5 [Bring den Läufer raus, BEVOR e6 kommt.] {Der Läufer kommt aktiv raus und greift den Springer an.}
          Ng3 {Der Springer greift den Läufer an.}
          Bg6 [Rückzug auf ein sicheres Feld.] {Der Läufer bleibt auf der Diagonale.}
          h4 {Weiß jagt den Läufer.}
          h6 [Schaffe ein Rückzugsfeld.] {Jetzt hat der Läufer h7.}
          Nf3 Nd7 [Entwickle – und verhindere Se5.] {Der Springer kontrolliert e5.}
          h5 Bh7 [Rückzug.]
          Bd3 Bxd3 [Tausche den Läufer.] {Abtausch – Schwarz hat keinen schlechten Läufer mehr.}
          Qxd3 e6 [Öffne den Weg für den anderen Läufer.]
          Bd2 Ngf6 [Entwickeln.] O-O-O Be7 [Bereite die Rochade vor.] {Schwarz rochiert kurz. Solide Stellung.}`
      },
      {
        name: "Klassisch – 6.Sf3",
        freq: 2,
        moves: `e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6
          Nf3 Nd7 [Kontrolliere e5.] h4 h6 [Rückzugsfeld schaffen.] h5 Bh7 Bd3 Bxd3 Qxd3 e6 {Wie in der Hauptvariante.}`
      },
      {
        name: "Klassisch – 6.Lc4",
        freq: 1,
        moves: `e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6
          Bc4 e6 [Der Läufer c4 zielt auf e6/f7 – mach die Diagonale zu.] N1e2 Nf6 [Entwickeln.] Nf4 Bd6 [Entwickle mit Druck auf f4.] {Schlägt Weiß auf g6, öffnet hxg6 dir die h-Linie.}`
      },
      {
        name: "Klassisch – 5.Sc5",
        freq: 1,
        moves: `e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5
          Nc5 {Der Springer greift b7 an.}
          e6 [Decke nicht b7 – entwickle weiter!] {b7 ist vergiftet: Sxb7 Db6 fängt den Springer.}
          Nxb7 Qb6 [Fang den Springer!] {Der Springer auf b7 ist gefangen.}
          Nc5 Bxc5 [Schlag zu.] dxc5 Qxc5 {Schwarz hat den Bauern zurück und steht gut.}`
      },
      {
        name: "Vorstoß – 4.Sf3",
        freq: 3,
        moves: `e4 c6 d4 d5
          e5 {Vorstoß: Weiß gewinnt Raum.}
          Bf5 [Läufer raus, bevor e6 ihn einsperrt.] {Der Läufer steht aktiv vor der Bauernkette.}
          Nf3 e6 [Jetzt erst e6.] Be2 Nd7 [Flexibel entwickeln.] O-O Ne7 [Der Springer geht über e7 – f6 ist besetzt.] c3 h6 [Rückzugsfeld für den Läufer.] {Solide Stellung, später …c5.}`
      },
      {
        name: "Vorstoß – 4.Ld3",
        freq: 2,
        moves: `e4 c6 d4 d5 e5 Bf5
          Bd3 {Weiß bietet den Läufertausch an.}
          Bxd3 [Tausche.] Qxd3 e6 Nf3 Qa5+ [Ein Schach, das den Damentausch erzwingt.] {Schwarz bietet den Damentausch an.}
          c3 Qa6 [Biete den Damentausch an.] Qxa6 Nxa6 {Schwarz hat den guten Läufer, Weiß den schlechten – angenehmes Endspiel.}`
      },
      {
        name: "Vorstoß – 4.Sc3 / Le3 (ruhig)",
        freq: 1,
        moves: `e4 c6 d4 d5 e5 Bf5
          Nc3 e6 g4 {Weiß jagt den Läufer.}
          Bg6 Nge2 c5 [Greif das Zentrum an!] {Schwarz schlägt im Zentrum zurück.}
          h4 h5 [Stopp den h-Bauern.] {Ein scharfer, aber für Schwarz guter Kampf.}`
      },
      {
        name: "Abtausch – 4.Ld3",
        freq: 3,
        moves: `e4 c6 d4 d5
          exd5 {Abtauschvariante: Gegen Anfänger sehr häufig.}
          cxd5 [Zurückschlagen.]
          Bd3 Nc6 [Entwickeln mit Druck auf d4.] c3 Nf6 Bf4 Bg4 [Aktiver Läufer.]
          Qb3 {Weiß greift b7 an.}
          Na5 [Greif die Dame an.] Qa4+ Bd7 Qc2 e6 {Ausgeglichen, Schwarz steht bequem.}`
      },
      {
        name: "Panow-Angriff – 4.c4",
        freq: 2,
        moves: `e4 c6 d4 d5 exd5 cxd5
          c4 {Panow: Weiß spielt aktiv.}
          Nf6 [Entwickeln.] Nc3 e6 [Solide.] Nf3 Be7 cxd5 Nxd5 Bd3 Nc6 O-O O-O {Schwarz zielt auf den isolierten Bauern d4.}`
      },
      {
        name: "Zweispringer – 2.Sc3",
        freq: 2,
        moves: `e4 c6
          Nc3 d5 Nf3 {Zwei Springer.}
          Bg4 [Fessle den Springer.] h3 Bxf3 [Tausche.] Qxf3 e6 [Solide.]
          d4 Nf6 Bd3 dxe4 Nxe4 Nxe4 Qxe4 Nd7 {Schwarz hat eine solide Stellung, …Sf6 und …Ld6 folgen.}`
      },
      {
        name: "2.Sc3 d5 3.Df3 (Anfänger-Damenzug)",
        freq: 1,
        moves: `e4 c6 Nc3 d5
          Qf3 {Die Dame kommt früh – typisch für Anfänger.}
          dxe4 [Nimm den Bauern.] Nxe4 Nd7 [Decke f6 und e5.] d4 Ngf6 Nxf6+ Nxf6 {Schwarz steht schon angenehm.}`
      },
      {
        name: "2.Sf3",
        freq: 2,
        moves: `e4 c6
          Nf3 d5 e5 Bg4 [Fessle den Springer.] h3 Bxf3 Qxf3 e6 d4 c5 [Greif d4 an.] {Schwarz kämpft ums Zentrum.}`
      },
      {
        name: "2.Lc4 – 3.exd5",
        freq: 2,
        moves: `e4 c6
          Bc4 {Anfänger-typisch: Läufer auf f7.}
          d5 [Schlag einfach mit dem Bauern zu: Angriff auf den Läufer!] {Der Läufer wird angegriffen.}
          exd5 cxd5 Bb5+ Bd7 [Blocke mit Entwicklung.] Bxd7+ Nxd7 d4 Ngf6 {Schwarz hat das Zentrum.}`
      },
      {
        name: "2.Lc4 – 3.Lb3 Dh5 (Schäfermatt-Versuch)",
        freq: 2,
        moves: `e4 c6 Bc4 d5
          Bb3 dxe4 [Nimm den Bauern.]
          Qh5 {Weiß versucht ein Schäfermatt auf f7.}
          e6 [Decke f7 indirekt – mach die Läufer-Diagonale zu.] {e6 blockiert den Läufer, f7 ist sicher.}
          Nc3 Nf6 [Greif die Dame an!] {Mit Tempo – die Dame muss weichen.}
          Qe2 Nbd7 [Entwickle – der Springer will nach c5.] {Holt Weiß den Bauern mit Sxe4 zurück, kommt …Sxe4 Dxe4 Sc5 mit Angriff auf Dame und Läufer.}
          Nxe4 Nxe4 Qxe4 Nc5 [Greif Dame und Läufer gleichzeitig an.] Qe3 Nxb3 [Hol dir das Läuferpaar.] axb3 {Schwarz hat das Läuferpaar und eine gesunde Stellung.}`
      },
      {
        name: "2.d3 – Königsindischer Angriff",
        freq: 1,
        moves: `e4 c6
          d3 d5 Nd2 e5 [Nimm auch das Zentrum.] Ngf3 Bd6 [Entwickeln.] g3 Nf6 Bg2 O-O O-O {Ausgeglichen, Schwarz hat ein schönes Zentrum.}`
      },
      {
        name: "2.c4",
        freq: 1,
        moves: `e4 c6
          c4 d5 exd5 cxd5 cxd5 Nf6 [Hol den Bauern mit Entwicklung zurück.] Nc3 Nxd5 Nf3 Nc6 Bb5 e6 {Ausgeglichen.}`
      }
    ]
  },

  {
    id: "damengambit",
    keyPly: 4, // so viele Halbzüge zeigt das Vorschaubild
    name: "Damengambit abgelehnt",
    side: "b",
    short: "Schwarz gegen 1.d4 · 1…d5 2…e6",
    summary:
      "Die klassische Antwort auf 1.d4: …d5 und …e6 – Schwarz hält das Zentrum. Mit der Elefantenfalle (4…Sbd7!) gewinnst du gegen Anfänger oft sofort eine Figur. Gegen London, Colle und Co. gibt es einfache Pläne mit …c5.",
    ideas: [
      "d5 + e6: Das Zentrum steht wie ein Fels.",
      "Gegen 4.Lg5 spielst du 4…Sbd7 – das stellt die Elefantenfalle.",
      "Später befreist du dich mit …c5 oder …e5.",
      "Gegen das London-System: …c5, …Sc6, …Db6 – Druck auf b2.",
      "Der Läufer c8 ist dein Sorgenkind: plane …b6/…Lb7 oder …dxc4 + …e5."
    ],
    lines: [
      {
        name: "Elefantenfalle – 6.Sxd5?? (Falle!)",
        freq: 3,
        trap: true,
        moves: `d4
          d5 [Halte das Zentrum mit einem Bauern.] {Schwarz besetzt das Zentrum.}
          c4 {Damengambit: Weiß bietet einen Bauern an.}
          e6 [Nicht nehmen – stütze d5!] {Damengambit abgelehnt: d5 ist gestützt.}
          Nc3
          Nf6 [Entwickle eine Figur, die d5 deckt.]
          Bg5 {Weiß fesselt den Springer an die Dame.}
          Nbd7 [Entwickle den anderen Springer – das stellt eine Falle!] {Die Elefantenfalle ist gestellt: Es sieht so aus, als hinge d5.}
          cxd5 exd5 [Zurückschlagen.]
          Nxd5 {Fehler! Weiß glaubt, d5 hängt, weil der Springer f6 gefesselt ist.}
          Nxd5 [Nimm einfach! Die Fesselung ist eine Illusion.] {Weiß kann jetzt die Dame nehmen …}
          Bxd8 {… aber jetzt kommt ein Zwischenschach.}
          Bb4+ [Zwischenschach mit dem Läufer!] {Schach – Weiß muss mit der Dame blocken.}
          Qd2 Bxd2+ [Nimm die Dame.] Kxd2 Kxd8 [Hol den Läufer zurück.] {Schwarz hat eine ganze Figur mehr!}`
      },
      {
        name: "Abtausch – 5.cxd5 6.e3",
        freq: 3,
        moves: `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5
          e3 {Der richtige Zug für Weiß.}
          c6 [Stütze d5.] Bd3 Be7 [Entwickeln.] Qc2 O-O Nf3 Re8 [Turm auf die halboffene Linie.] O-O Nf8 {Der Springer geht über f8 nach g6 – klassisches Manöver.}`
      },
      {
        name: "Cambridge Springs – 7.Sd2",
        freq: 2,
        moves: `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7
          e3 c6 [Stütze d5 und öffne den Weg für die Dame.] Nf3
          Qa5 [Fessle den Springer c3 und greif g5 an!] {Cambridge Springs: Die Dame greift über a5 an – viele Fallen für Weiß.}
          Nd2 Bb4 [Erhöhe den Druck auf c3.] Qc2 O-O Be2 e5 [Befreiungsschlag im Zentrum!] {Schwarz hat aktives Spiel.}`
      },
      {
        name: "Cambridge Springs – 7.cxd5",
        freq: 2,
        moves: `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5
          cxd5 Nxd5 [Zurück mit dem Springer – jetzt hängt g5 und c3 ist gefesselt.] {Doppeldruck auf c3 und g5.}
          Qd2 Bb4 [Mehr Druck auf c3.] Rc1 O-O {Schwarz steht aktiv.}`
      },
      {
        name: "Cambridge Springs – 7.Ld3?",
        freq: 1,
        moves: `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 e3 c6 Nf3 Qa5
          Bd3 {Natürlich aussehend, aber ungenau.}
          dxc4 [Nimm auf c4 – der Läufer muss noch einmal ziehen.] {Weiß verliert ein Tempo, und die 5. Reihe ist für deine Dame frei.}
          Bxc4 Ne4 [Jetzt der Springer: Doppelangriff auf c3 und g5!] {Der Läufer g5 wird von Springer und Dame angegriffen, c3 ist gefesselt.}
          Bh4 Nxc3 [Schlag den gefesselten Springer.] bxc3 Qxc3+ [Nimm mit Schach.] Nd2 Bb4 {Schwarz hat einen Bauern gewonnen und steht aktiv.}`
      },
      {
        name: "5.Sf3 c6 6.e3",
        freq: 2,
        moves: `d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7
          Nf3 c6 [Gleicher Plan: c6 und Da5.] e3 Qa5 Nd2 Bb4 Qc2 O-O {Wie in der Cambridge-Springs-Hauptvariante.}`
      },
      {
        name: "Abtausch früh – 4.cxd5",
        freq: 2,
        moves: `d4 d5 c4 e6 Nc3 Nf6
          cxd5 exd5 [Zurückschlagen.] Bg5 c6 [Stütze d5.] e3 Be7 Bd3 Nbd7 Qc2 O-O Nf3 Re8 {Klassische Carlsbad-Struktur.}`
      },
      {
        name: "4.Sf3 Le7 5.Lf4",
        freq: 2,
        moves: `d4 d5 c4 e6 Nc3 Nf6
          Nf3 Be7 [Entwickeln und rochieren.] Bf4 O-O e3 c5 [Befreiungsschlag!] dxc5 Bxc5 Qc2 Nc6 a3 Qa5 {Schwarz steht aktiv.}`
      },
      {
        name: "4.Sf3 Le7 5.Lg5",
        freq: 2,
        moves: `d4 d5 c4 e6 Nc3 Nf6 Nf3 Be7
          Bg5 h6 [Frag den Läufer.] Bh4 O-O e3 b6 [Bereite Lb7 vor – das löst das Läuferproblem.] {Tartakower-System.}`
      },
      {
        name: "4.e3",
        freq: 1,
        moves: `d4 d5 c4 e6 Nc3 Nf6
          e3 Be7 Nf3 O-O Bd3 dxc4 [Jetzt nehmen – Weiß verliert ein Tempo.] Bxc4 c5 [Befreiung!] O-O a6 {Ausgeglichen.}`
      },
      {
        name: "4.Lf4",
        freq: 1,
        moves: `d4 d5 c4 e6 Nc3 Nf6
          Bf4 Be7 e3 O-O Nf3 c5 [Befreiung!] dxc5 Bxc5 {Ausgeglichen.}`
      },
      {
        name: "3.Sf3 Sf6 4.Sc3",
        freq: 2,
        moves: `d4 d5 c4 e6
          Nf3 Nf6 Nc3 Be7 Bf4 O-O e3 c5 {Wie gegen 4.Lf4.}`
      },
      {
        name: "Katalanisch – 4.g3",
        freq: 1,
        moves: `d4 d5 c4 e6 Nf3 Nf6
          g3 Be7 Bg2 O-O O-O dxc4 [Nimm den Bauern – Weiß bekommt ihn zurück, aber du gewinnst Zeit.] Qc2 a6 [Bereite b5 vor.] Qxc4 b5 Qc2 Bb7 {Der Läufer steht auf der langen Diagonale – Problem gelöst.}`
      },
      {
        name: "3.cxd5",
        freq: 1,
        moves: `d4 d5 c4 e6
          cxd5 exd5 Nc3 Nf6 Bg5 c6 {Carlsbad-Struktur.}`
      },
      {
        name: "London-System – 4.c3",
        freq: 3,
        moves: `d4 d5
          Bf4 {Das London-System – gegen Anfänger extrem beliebt.}
          Nf6 e3 c5 [Greif sofort d4 an!] {Gegen London: …c5 ist der beste Plan.}
          c3 Nc6 [Mehr Druck auf d4.] Nd2 e6 Ngf3 Bd6 [Biete den Läufertausch an.] Bg3 O-O Bd3 b6 {Schwarz hat eine solide Stellung.}`
      },
      {
        name: "London-System – 4.Sf3 Db6",
        freq: 2,
        moves: `d4 d5 Bf4 Nf6 e3 c5
          Nf3 Nc6 c3 Qb6 [Greif b2 an!] {Die Dame zielt auf den Bauern b2, den der Läufer nicht mehr deckt.}
          Qb3 c4 [Vertreib die Dame.] Qc2 Bf5 [Greif die Dame noch mal an.] Qc1 e6 {Die weiße Dame steht passiv. Gutes Spiel für Schwarz.}`
      },
      {
        name: "London – 3.Sf3",
        freq: 2,
        moves: `d4 d5 Bf4 Nf6
          Nf3 c5 e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6 {Gleicher Plan.}`
      },
      {
        name: "2.Sf3 Sf6 3.Lf4",
        freq: 2,
        moves: `d4 d5
          Nf3 Nf6 Bf4 c5 [Gleicher Plan wie gegen London.] e3 Nc6 c3 Qb6 Qb3 c4 Qc2 Bf5 Qc1 e6`
      },
      {
        name: "2.Sf3 Sf6 3.c4",
        freq: 2,
        moves: `d4 d5 Nf3 Nf6
          c4 e6 [Damengambit-Struktur.] Nc3 Be7 Bf4 O-O e3 c5`
      },
      {
        name: "Colle-System – 3.e3",
        freq: 2,
        moves: `d4 d5 Nf3 Nf6
          e3 e6 Bd3 c5 [Greif das Zentrum an.] c3 Nc6 Nbd2 Bd6 O-O O-O {Ausgeglichen, Schwarz steht aktiv.}`
      },
      {
        name: "Torre-Angriff – 3.Lg5",
        freq: 1,
        moves: `d4 d5 Nf3 Nf6
          Bg5 e6 e3 h6 [Frag den Läufer.] Bh4 c5 c3 Nc6 {Normale Stellung.}`
      },
      {
        name: "Stonewall – 2.e3",
        freq: 1,
        moves: `d4 d5
          e3 Nf6 Bd3 c5 c3 Nc6 f4 Bg4 [Entwickle den Läufer, bevor e6 kommt.] Nf3 e6 {Der schlechte Läufer ist schon draußen.}`
      },
      {
        name: "Veresov – 2.Sc3",
        freq: 1,
        moves: `d4 d5
          Nc3 Nf6 Bg5 Nbd7 [Entwickle und decke f6.] f3 c6 e4 dxe4 fxe4 e5 [Schlag sofort im Zentrum zurück!] {Schwarz hat aktives Spiel.}`
      },
      {
        name: "Blackmar-Diemer – 2.e4?!",
        freq: 1,
        moves: `d4 d5
          e4 {Ein Gambit: Weiß opfert einen Bauern.}
          dxe4 [Nimm den Bauern.] Nc3 Nf6 f3 exf3 [Nimm noch einen.] Nxf3 e6 [Solide: Mach die Diagonale zu.] Bg5 Be7 Bd3 Nc6 {Schwarz ist einen Bauern vorn und steht solide.}`
      }
    ]
  }
];

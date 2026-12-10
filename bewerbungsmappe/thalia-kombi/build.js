// Bewerbungsmappe Thalia „Buchrücken + Bücherregal“ (Kombination aus Buchumschlag- und Bücherregal-Version)
// Bewerbungsmappe Thalia „Bücherregal“ – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: Auf dem Deckblatt steht das Bewerbungsfoto wie ein hervorgehobenes Buch in einem Bücherregal
// aus Buchrücken in Abstufungen von Thalia-Blau und -Grün. Ein grünes Lesezeichen hängt von der oberen Blattkante.
// Der Titel ist wie eine Wortmarke aufgebaut: „Meine Bewerbung“ | grüne Linie | Zusatz.
// Brief und Lebenslauf greifen das Regal dezent auf: kleine Buchreihe oben rechts, Regalbrett-Linie unten.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, TextDirection, TableAnchorType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);              // cm → Pixel (96 dpi) für Bildgrößen
const emu = (v) => Math.round(v * 360000);                // cm → EMU für frei positionierte Bilder
const BLUE = '0201A1';   // Leitfarbe (aus Logo gemessen)
const GREEN = '01A14B';  // Zweitfarbe (aus Logo gemessen)
const INK = '1C1C2E';
const TXT2 = '5E5E78';
const HEAD = 'Georgia';
const BODY = 'Calibri';
const LIGHT = 'Segoe UI Light';
const SPINE = '01016E';  // Buchrücken: dunklere Abstufung der Leitfarbe
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color) => ({ style: BorderStyle.SINGLE, size: sz, color });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const tiny = () => new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, children: [new TextRun({ text: '', size: 2 })] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const img = (file, wcm, hcm, name, extra = {}) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name }, ...extra });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 72, bold: true, color: BLUE }, paragraph: { alignment: AlignmentType.RIGHT, spacing: { before: 0, after: 0, line: 228, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 60, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 28, bold: true, color: BLUE }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, border: { bottom: line(4, 'D9D9EC') } } },
  },
  paragraphStyles: [
    { id: 'Ruecken', name: 'Buchrücken', basedOn: 'Normal', run: { font: HEAD, size: 24, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 60 } },
    { id: 'Bild', name: 'Bildabsatz', basedOn: 'Normal', run: { size: 2 } },
    { id: 'Vortitel', name: 'Deckblatt Vortitel', basedOn: 'Normal', run: { font: HEAD, size: 40, italics: true, color: GREEN }, paragraph: { alignment: AlignmentType.RIGHT, spacing: { line: 228, lineRule: 'auto' } } },
    { id: 'Zusatz', name: 'Deckblatt Zusatz', basedOn: 'Normal', run: { font: LIGHT, size: 28, color: INK }, paragraph: { spacing: { line: 228, lineRule: 'auto' } } },
    { id: 'Eckdaten', name: 'Deckblatt Eckdaten', basedOn: 'Normal', run: { font: LIGHT, size: 21, color: INK }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 56, bold: true, color: BLUE }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 100 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { font: LIGHT, size: 22, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 40 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 19, italics: true, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: BLUE } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: LIGHT, size: 16, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { border: { top: line(6, INK) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const SP = cm(2.1), FOLD = cm(0.14), FRONT = PAGE_W - SP - FOLD;
const PADL = cm(1.6), PADR = cm(1.6), TW1 = FRONT - PADL - PADR;    // Breite Vorderseite ≈ 15,6 cm
// Logo 613 × 164 px (nur weißer Rand beschnitten), 6,5 cm breit; Lesezeichen frei positioniert an der oberen Blattkante
const logoP = new Paragraph({ children: [img('logo.png', 6.2, 6.2 * 164 / 613, 'Logo Thalia')] });

// Titel wie eine Wortmarke: links „Meine Bewerbung“, Mitte grüne Linie, rechts Zusatz
const tL = cm(8.4), tG = cm(0.8), tR = TW1 - tL - tG;
const lockup = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [tL, tG, tR], borders: noB,
  rows: [new TableRow({ cantSplit: true, children: [
    cell(tL, [P('Meine', { style: 'Vortitel' }), new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] })], { verticalAlign: VerticalAlign.BOTTOM }),
    cell(tG, [new Paragraph({ alignment: AlignmentType.CENTER, children: [img('line_v.png', 0.13, 2.6, 'grüne Linie')] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(tR, [P('um ein Ferialpraktikum', { style: 'Zusatz' }), P('bei Thalia', { style: 'Zusatz' }), P('[Bereich]', { style: 'Zusatz' })], { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});

const sq = new TextRun({ text: '   ■   ', color: GREEN, size: 14 });
const eckdaten = P([new TextRun({ text: 'Zeitraum: ', bold: true, font: BODY }), new TextRun('[Juli – August 2027]'), sq, new TextRun({ text: 'Ref.-Nr.: ', bold: true, font: BODY }), new TextRun('[falls vorhanden]')], { style: 'Eckdaten' });

// Bücherregal: Bücher links und rechts, Foto in der Mitte, darunter das Regalbrett
const FW = cm(4.5), sideW = (TW1 - FW) / 2;
const regal = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [sideW, FW, sideW], borders: noB,
  rows: [
    new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
      cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('books_left.png', 5.4, 5.4 * 1160 / 1240, 'Bücher links')] })], { verticalAlign: VerticalAlign.BOTTOM }),
      new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F3F3FA'),
        borders: { top: line(18, BLUE), left: line(18, BLUE), right: line(18, BLUE), bottom: line(18, BLUE) },
        children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
      cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.LEFT, children: [img('books_right.png', 5.4, 5.4 * 1160 / 1240, 'Bücher rechts')] })], { verticalAlign: VerticalAlign.BOTTOM }),
    ] }),
    new TableRow({ height: { value: cm(0.3), rule: HeightRule.EXACT }, cantSplit: true, children: [
      cell(TW1, [tiny()], { columnSpan: 3, shading: fill(BLUE) }),
    ] }),
  ],
});

const cover = [
  logoP,
  gap(1.9),
  lockup,
  gap(0.5),
  eckdaten,
  gap(1.9),
  regal,
  gap(1.9),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  new Paragraph({ style: 'Bild', alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [img('books_mini.png', 2.2, 2.2 * 90 / 441, 'kleine Buchreihe')] }),
  P('[Straße Hausnummer]  ·  [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer]  ·  [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.5) } }),
];

// Buchrücken als frei positionierte Tabelle am linken Blattrand (schwebt über dem Seitenrand).
// Der übrige Deckblatt-Inhalt läuft normal auf der Seite – dadurch entsteht in Word keine leere Folgeseite.
const ruecken = new Table({
  width: { size: SP + FOLD, type: WidthType.DXA }, columnWidths: [SP, FOLD], borders: noB,
  float: { horizontalAnchor: TableAnchorType.PAGE, verticalAnchor: TableAnchorType.PAGE, absoluteHorizontalPosition: 0, absoluteVerticalPosition: 0,
    leftFromText: 0, rightFromText: 0, topFromText: 0, bottomFromText: 0 },
  rows: [new TableRow({ height: { value: PAGE_H - 140, rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: SP, type: WidthType.DXA }, borders: cNoB, shading: fill(SPINE), verticalAlign: VerticalAlign.CENTER, textDirection: TextDirection.BOTTOM_TO_TOP_LEFT_TO_RIGHT,
      margins: { top: cm(1.7), bottom: cm(1.3), left: cm(0.5), right: cm(0.5) },
      children: [P([new TextRun('[Vorname Nachname]'), new TextRun({ text: '   ·   ', color: '7FE0A8' }), new TextRun('Bewerbung'), new TextRun({ text: '   ·   ', color: '7FE0A8' }), new TextRun('Thalia')], { style: 'Ruecken', alignment: AlignmentType.CENTER })] }),
    cell(FOLD, [tiny()], { shading: fill('D9D9E6') }),
  ] })],
});

// ---------- Seite 2: Bewerbungsschreiben (ÖNORM A 1080) ----------
const LM = cm(2.5), RM = cm(2.0), TW = PAGE_W - LM - RM;     // 16,5 cm
const cL = cm(8.5), cR = cm(6.5), cG = TW - cL - cR;          // rechte Spalte ab 12,5 cm

const briefkopf = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [cL, cG, cR], borders: noB,
  rows: [new TableRow({ height: { value: cm(6.5), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(cL, [
      P('[Vorname Nachname] | [Straße Hausnummer] | [PLZ Ort]', { style: 'Kurzabsender' }),            // 4,5 cm
      new Paragraph({ style: 'Vermerk', spacing: { before: cm(0.68) }, children: [new TextRun('Per E-Mail')] }), // 5,5 cm
      empty('Anschrift'),
      P('Thalia Buch & Medien GmbH', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Landstraße 41', { style: 'Anschrift' }),
      P('4020 Linz', { style: 'Anschrift' }),
    ]),
    cell(cG, [empty()]),
    cell(cR, [
      new Paragraph({ style: 'Bezugszeichen', spacing: { before: cm(0.5) }, children: [new TextRun('Ihre Anzeige vom:\t[TT.MM.JJJJ]')] }), // 5,0 cm
      empty('Bezugszeichen'),
      P('Name:\t[Vorname Nachname]', { style: 'Bezugszeichen' }),
      P('Telefon:\t[Telefonnummer]', { style: 'Bezugszeichen' }),
      P('E-Mail:\t[E-Mail-Adresse]', { style: 'Bezugszeichen' }),
      empty('Bezugszeichen'),
      P('Datum:\t[TT.MM.JJJJ]', { style: 'Bezugszeichen' }),
    ]),
  ] })],
});

const letter = [
  briefkopf,                                                   // endet bei 11,0 cm
  P('Bewerbung um ein Ferialpraktikum [im Bereich …]', { style: 'Betreff' }),
  empty(), empty(),
  P('Sehr geehrte/r [Anrede Titel Nachname]!'),
  empty(),
  P('[Einleitung: Wie bin ich auf die Stelle aufmerksam geworden?]'),
  empty(),
  P('[Motivation: Warum dieses Unternehmen, warum diese Stelle?]'),
  empty(),
  P('[Stärken und Kenntnisse mit Bezug zur Stelle]'),
  empty(),
  P('[Schluss: Verfügbarkeit, Bitte um ein persönliches Gespräch]'),
  empty(),
  P('Mit freundlichen Grüßen'),
  empty(),
  empty(), empty(), empty(),
  P('[Vorname Nachname]'),
  empty(), empty(),
  P('Beilagen', { style: 'BeilagenTitel' }),
  P('Lebenslauf', { style: 'BeilagenListe' }),
  P('Zeugnis [Schuljahr]', { style: 'BeilagenListe' }),
];

// ---------- Seite 3: Lebenslauf ----------
const L = cm(4.3), R = TW - L;
const b = (t) => new TextRun({ text: t, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  cell(L, [P(left, { style: 'LLLinks' })]),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
let rn = 0;
const rubrik = (t) => { const k = rn % 5; rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 220, after: 80 }, children: [img(`icon_${k}.png`, 0.32, 0.5, 'Buchrücken'), new TextRun('  ' + t)] })], { columnSpan: 2 }),
] }); };

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, R], borders: noB,
  rows: [
    rubrik('Persönliche Daten'),
    row('Name', ['[Vorname Nachname]']),
    row('Geburtsdatum', ['[TT.MM.JJJJ], [Geburtsort]']),
    row('Adresse', ['[Straße Hausnummer], [PLZ Ort]']),
    row('Telefon', ['[Telefonnummer]']),
    row('E-Mail', ['[E-Mail-Adresse]']),
    row('Staatsbürgerschaft', ['[Staatsbürgerschaft]']),
    rubrik('Schulbildung'),
    row('[seit MM/JJJJ]', [[b('[Schule, Ort]')], '[Schwerpunkt/Zweig]', 'Erwarteter Abschluss: [z. B. Reifeprüfung, JJJJ]']),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Mittelschule / AHS-Unterstufe, Ort]')]]),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Volksschule, Ort]')]]),
    rubrik('Praktische Erfahrungen'),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben, z. B. Kundenberatung, Kassa]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[Projekt, z. B. Schulbibliothek / Lesepatenschaft]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Weitere Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Lieblingsbücher', ['[Titel – Autor*in], [Titel – Autor*in]']),
    row('Vereine, Hobbys', ['[Verein, Funktion], [Hobbys mit Bezug zur Stelle]']),
  ],
});

const sigW = cm(7);
const sig = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [TW - sigW, sigW], borders: noB,
  rows: [new TableRow({ height: { value: cm(1.3), rule: HeightRule.ATLEAST }, children: [
    cell(TW - sigW, [P('[Ort], [Datum]')], { verticalAlign: VerticalAlign.BOTTOM }),
    cell(sigW, [P('Unterschrift', { style: 'Unterschrift' })], { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});

const cvPage = [
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }),
  new Paragraph({ spacing: { after: 200 }, children: [img('line_cv.png', 4.0, 0.08, 'Regalbrett-Linie')] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3: kleine Buchreihe oben rechts, Regalbrett-Linie unten ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('books_head.png', 4.2, 1.1, 'kleine Bücherreihe')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Bild', spacing: { after: 80 }, children: [img('line_foot.png', 16.5, 0.05, 'Regalbrett-Linie')] }),
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Vorname Nachname]  ·  Bewerbung Thalia\tSeite '), new TextRun({ children: [PageNumber.CURRENT] })] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Thalia', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.7), bottom: cm(1.0), left: SP + FOLD + PADL, right: PADR }),
      children: [ruecken, ...cover] },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.8), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Thalia_Kombi.docx', buf));

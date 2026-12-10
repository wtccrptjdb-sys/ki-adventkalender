// Bewerbungsmappe Kids Meet Sports – Fußballcamp, verspielt, in den Logofarben (A4, 3 Seiten)
// Version 2 (weniger verspielt): klar und sportlich. Vierfarbiger Streifen aus dem Logo als einziges
// buntes Element, Eckdaten wie eine Anzeigetafel mit farbigen Kopflinien, Foto auf einem dezenten
// Band mit feinem Wabenmuster (Ballnetz). Keine Illustrationen.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const emu = (v) => Math.round(v * 360000);
// gemessene Logofarben
const RED = 'CF3832';     // Leitfarbe (Schriftzug „Kids Meet Sports“)
const BLUE = '6694CC';    // Zweitfarbe (Globus)
const ORANGE = 'E5813F';  // Akzent (Sport-Icons) – nur Deko/Chips
const GREEN = '77B759';   // Akzent (Sport-Icons) – nur Deko/Chips
const INK = '2B2B2B';
const HEAD = 'Segoe UI Semibold';
const GREY = '6E6E6E';
const BODY = 'Calibri';
const PAGE_W = 11906, PAGE_H = 16838;
const ADR = ['Kids Meet Sports', 'z. H. [Camp-Leitung / Ansprechperson]', '[Straße Hausnummer]', '[PLZ Ort]'];

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color, style = BorderStyle.SINGLE) => ({ style, size: sz, color });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c), line: 20, lineRule: 'exact' }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const img = (file, wcm, hcm, name, extra = {}) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name }, ...extra });
const floatPage = (x, y, behind = true) => ({ floating: {
  horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: emu(x) },
  verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: emu(y) },
  wrap: { type: TextWrappingType.NONE }, behindDocument: behind, allowOverlap: true } });

// Vierfarbiger Streifen am oberen Blattrand (alle Seiten)
const strip = () => new Paragraph({ style: 'Bild', children: [img('strip4.png', 21.0, 0.35, 'Farbstreifen', floatPage(0, 0))] });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 84, color: INK }, paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 0, after: 20 }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 48, color: INK }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 24, color: RED, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 0, after: 0 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bild', basedOn: 'Normal', run: { size: 2 }, paragraph: { spacing: { line: 20, lineRule: 'exact' } } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: BODY, size: 28, color: GREY } },
    { id: 'DatenLabel', name: 'Eckdaten Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 16, color: GREY, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { before: 90, after: 20 } } },
    { id: 'DatenWert', name: 'Eckdaten Wert', basedOn: 'Normal', run: { font: BODY, size: 22, color: INK } },
    { id: 'Chips', name: 'Deckblatt Eckdaten', basedOn: 'Normal', run: { font: BODY, size: 22, bold: true, color: 'FFFFFF' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { line: 320, lineRule: 'auto' } } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 40, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 60 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: GREY }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 17, color: BLUE, allCaps: true, characterSpacing: 20 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.3) } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: '595959' }, paragraph: { spacing: { line: cm(0.32), lineRule: 'exact' } } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 }, paragraph: { spacing: { line: cm(0.45), lineRule: 'exact' } } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 }, paragraph: { spacing: { line: 276, lineRule: 'exact' } } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 19 }, paragraph: { spacing: { line: 264, lineRule: 'exact' }, tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 16, color: GREY, allCaps: true, characterSpacing: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 16, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: '595959' }, paragraph: { border: { top: line(6, '000000') } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const MAR = cm(2.2), TW1 = PAGE_W - 2 * MAR;          // 16,6 cm
const LOGO_W = 3.6, LOGO_H = LOGO_W * 247 / 250;      // Original 298 × 280 px, nur Weißrand beschnitten

// Kopf: Logo links, Titel rechts daneben
const LW = cm(4.6);
const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [LW, TW1 - LW], borders: noB,
  rows: [new TableRow({ children: [
    cell(LW, [new Paragraph({ children: [img('logo.png', LOGO_W, LOGO_H, 'Logo Kids Meet Sports')] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(TW1 - LW, [
      new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
      new Paragraph({ spacing: { after: 100, line: 20, lineRule: 'exact' }, border: { top: line(24, RED) }, indent: { right: TW1 - LW - cm(2.0) }, children: [] }),
      P('um ein Ferialpraktikum im Fußballcamp', { style: 'Untertitel' }),
      P('bei Kids Meet Sports', { style: 'Untertitel' }),
    ], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Eckdaten wie eine Anzeigetafel: drei Spalten, jede mit farbiger Kopflinie aus dem Logo
const DC = Math.floor((TW1 - 2 * cm(0.5)) / 3);
const dcell = (label, wert, col) => cell(DC, [P(label, { style: 'DatenLabel' }), P(wert, { style: 'DatenWert' })], { borders: { ...cNoB, top: line(24, col) } });
const spacer = () => cell(cm(0.5), [empty()]);
const daten = new Table({
  width: { size: 3 * DC + 2 * cm(0.5), type: WidthType.DXA }, columnWidths: [DC, cm(0.5), DC, cm(0.5), DC], borders: noB,
  rows: [new TableRow({ children: [
    dcell('Zeitraum', '[Juli – August 2027]', RED), spacer(),
    dcell('Bereich', '[Camp-Betreuung Fußball]', BLUE), spacer(),
    dcell('Ref.-Nr.', '[falls vorhanden]', ORANGE),
  ] })],
});

// Foto auf ruhigem Band (Wabenmuster wie ein Tornetz), randabfallend, schwebend hinter dem Foto
const BAND_H = 7.6, PHOTO_H = 6.0, ANCHOR_GAP = 2.4;
const bandAnchor = new Paragraph({ style: 'Bild', spacing: { before: cm(ANCHOR_GAP), line: 20, lineRule: 'exact' }, children: [
  img('netz.png', 21.0, BAND_H, 'Hintergrundband', { floating: {
    horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
    verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, offset: emu(ANCHOR_GAP - (BAND_H - PHOTO_H) / 2 + 0.035) },
    wrap: { type: TextWrappingType.NONE }, behindDocument: true, allowOverlap: true } }),
] });
const FW = cm(4.5);
const foto = new Table({
  width: { size: FW, type: WidthType.DXA }, columnWidths: [FW], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(PHOTO_H), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('FFFFFF'),
      borders: { top: line(12, BLUE), left: line(12, BLUE), right: line(12, BLUE), bottom: line(12, BLUE) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const cover = [
  strip(),
  kopf,
  gap(1.8),
  daten,
  bandAnchor,
  foto,
  gap((BAND_H - PHOTO_H) / 2 + 2.2),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 140, line: 20, lineRule: 'exact' }, border: { top: line(18, RED) }, indent: { left: (TW1 - cm(1.6)) / 2, right: (TW1 - cm(1.6)) / 2 }, children: [] }),
  P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
];
// unten derselbe vierfarbige Streifen wie oben
const coverFooter = new Footer({ children: [new Paragraph({ style: 'Bild', children: [img('strip4.png', 21.0, 0.35, 'Farbstreifen', floatPage(0, 29.7 - 0.35))] })] });

// ---------- Seite 2: Bewerbungsschreiben (ÖNORM A 1080) ----------
const LM = cm(2.5), RM = cm(2.0), TW = PAGE_W - LM - RM;     // 16,5 cm
const cL = cm(8.5), cR = cm(6.5), cG = TW - cL - cR;          // rechte Spalte ab 12,5 cm

const briefkopf = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [cL, cG, cR], borders: noB,
  rows: [new TableRow({ height: { value: cm(6.5), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(cL, [
      P('[Vorname Nachname] | [Straße Hausnummer] | [PLZ Ort]', { style: 'Kurzabsender' }),            // 4,5 cm
      new Paragraph({ style: 'Vermerk', spacing: { before: cm(0.68) }, children: [new TextRun('Per E-Mail')] }), // 5,5 cm
      new Paragraph({ spacing: { line: cm(0.45), lineRule: 'exact' }, children: [] }),
      ...ADR.map((l) => P(l, { style: 'Anschrift' })),                                                   // ab 6,4 cm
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
  P('Bewerbung um ein Ferialpraktikum im Fußballcamp [Zeitraum]', { style: 'Betreff' }),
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
// Rubrik: rote Großbuchstaben mit feiner Linie; kurzer Farbbalken in wechselnder Logofarbe davor
const BAR = [RED, BLUE, ORANGE, GREEN, RED];
let rn = 0;
const rubrik = (t) => { const col = BAR[rn]; rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 240, after: 100 }, border: { bottom: line(4, 'D0D0D0') },
    children: [new TextRun({ text: '\u00A0\u00A0', shading: fill(col) }), new TextRun(`  ${t}`)] })], { columnSpan: 2 }),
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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[z. B. Nachwuchstrainer-Assistenz, Verein, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[z. B. Ferienbetreuung / Babysitten]')], '[Aufgaben]']),
    row('[seit JJJJ]', [[b('[z. B. Spieler*in, Fußballverein, Ort]')], '[Position, Mannschaft]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]']),
    row('EDV', ['[z. B. Word, Excel, PowerPoint]']),
    row('Sonstiges', ['[z. B. Erste-Hilfe-Kurs (16 h), JJJJ]', '[z. B. Schwimmabzeichen]']),
    rubrik('Engagement und Interessen'),
    row('Engagement', ['[Verein, Funktion, seit JJJJ]']),
    row('Interessen', ['[z. B. Fußball, Leichtathletik, Arbeit mit Kindern]']),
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
  new Paragraph({ spacing: { after: 240, line: 20, lineRule: 'exact' }, border: { top: line(24, RED) }, indent: { right: TW - cm(2.0) }, children: [] }),
  cv, gap(0.3), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [strip(), new Paragraph({ style: 'Kopf', children: [new TextRun('Bewerbung · Fußballcamp Kids Meet Sports\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Fuss', children: [new TextRun('Seite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum Fußballcamp – Kids Meet Sports', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(2.0), bottom: cm(1.6), left: MAR, right: MAR, header: cm(0.5), footer: 0 }), footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_KidsMeetSports.docx', buf));

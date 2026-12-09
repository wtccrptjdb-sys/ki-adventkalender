// Bewerbungsmappe voestalpine AG – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: „One step ahead“ – Stufen aus Farbbalken, ruhiges, zentriertes Layout
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const BLUE = '3E7FAC';   // Leitfarbe (aus Logo gemessen)
const STEEL = 'A7A7A7';  // Zweitfarbe (aus Logo gemessen) – nur Linien/Flächen
const BLUE2 = '8BB3D0';  // hellere Stufe der Leitfarbe
const BLUE3 = 'D5E5F0';  // hellste Stufe der Leitfarbe
const TXT2 = '5F6266';   // dunkles Grau für kleine Texte (lesbar)
const HEAD = 'Century Gothic';
const BODY = 'Calibri';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color) => ({ style: BorderStyle.SINGLE, size: sz, color });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const tiny = () => new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, children: [new TextRun({ text: '', size: 2 })] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 76, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 100, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 40, color: BLUE }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 18, bold: true, color: BLUE, allCaps: true, characterSpacing: 40 }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 16, color: TXT2, allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 24, color: 'FFFFFF' }, paragraph: { spacing: { after: 160 } } },
    { id: 'DeckblattZeile', name: 'Deckblatt Zeitraum', basedOn: 'Normal', run: { font: HEAD, size: 18, color: 'E3EEF6' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { font: HEAD, size: 16, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 44, color: BLUE }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 160 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: '333333' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 60 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 16, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: BLUE } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: TXT2, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.RIGHT, spacing: { before: 60 } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER, border: { top: line(4, STEEL) } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { font: HEAD, size: 14, color: TXT2 }, paragraph: { border: { top: line(6, STEEL) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 582 × 150 px (nur weißer Rand entfernt)
const logoW = Math.round(6.2 / 2.54 * 96), logoH = Math.round(logoW * 150 / 582);

const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [cm(8), CW - cm(8)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(8), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo voestalpine', description: 'Logo voestalpine – One step ahead.' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(CW - cm(8), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Stufen: drei Balken, links randabfallend, jede Stufe länger und dunkler
const stepRow = (w, h, color, children = [tiny()], margins = zero) => new Table({
  width: { size: w, type: WidthType.DXA }, columnWidths: [w], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ height: { value: h, rule: children.length > 1 ? HeightRule.ATLEAST : HeightRule.EXACT }, children: [
    new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, shading: fill(color), margins, verticalAlign: VerticalAlign.BOTTOM, children }),
  ] })],
});
const STEP_GAP = () => new Paragraph({ spacing: { line: 113, lineRule: 'exact' }, children: [new TextRun({ text: '', size: 2 })] }); // 0,2 cm
const steps = [
  stepRow(ML + cm(5.0), cm(0.55), BLUE3),
  STEP_GAP(),
  stepRow(ML + cm(10.0), cm(0.55), BLUE2),
  STEP_GAP(),
  stepRow(PAGE_W - cm(1.2), cm(5.2), BLUE, [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
    P('um ein Ferialpraktikum bei der voestalpine AG', { style: 'Untertitel' }),
    P('[Juli – August 2027] · [Bereich, z. B. Technik / Produktion] · [Ref.-Nr., falls vorhanden]', { style: 'DeckblattZeile' }),
  ], { left: ML, right: cm(1.0), top: cm(0.8), bottom: cm(0.8) }),
];

const fotoB = line(8, BLUE);
const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, borders: { top: fotoB, left: fotoB, right: fotoB, bottom: fotoB },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const shortLine = (wCm, color, sz) => new Paragraph({ indent: { left: Math.round((CW - cm(wCm)) / 2), right: Math.round((CW - cm(wCm)) / 2) },
  spacing: { line: 20, lineRule: 'exact' }, border: { top: line(sz, color) }, children: [] });

const cover = [
  topRow,
  gap(1.2),
  ...steps,
  gap(1.6),
  foto,
  gap(1.6),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  shortLine(1.5, BLUE, 18),
  gap(0.35),
  P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
  gap(0.9),
  shortLine(12, STEEL, 4),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: 120 } }),
];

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
      P('voestalpine AG', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('voestalpine-Straße 1', { style: 'Anschrift' }),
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
// Rubrik: Überschrift in der Leitfarbe über die ganze Breite
const rubrik = (t) => new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] })], { columnSpan: 2 }),
] });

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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[Projekt / Ehrenamt, Organisation]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Programmiersprachen, CAD, Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Vereine', ['[Verein, Funktion, seit JJJJ]']),
    row('Sport und Hobbys', ['[Sport, Hobbys mit Bezug zur Stelle]']),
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

const cvPage = [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }), cv, gap(0.4), sig];

// ---------- Kopf-/Fußzeilen Seite 2 und 3: kleine Stufe als Balken ----------
const s1 = cm(0.8), s2 = cm(1.6), s3 = cm(2.4), sg = cm(0.12);
const miniSteps = () => new Table({
  width: { size: s1 + s2 + s3 + 2 * sg, type: WidthType.DXA }, columnWidths: [s1, sg, s2, sg, s3], borders: noB,
  rows: [new TableRow({ height: { value: cm(0.16), rule: HeightRule.EXACT }, children: [
    cell(s1, [tiny()], { shading: fill(BLUE3) }), cell(sg, [tiny()]), cell(s2, [tiny()], { shading: fill(BLUE2) }), cell(sg, [tiny()]), cell(s3, [tiny()], { shading: fill(BLUE) }),
  ] })],
});
const hdr = () => new Header({ children: [miniSteps(), P('Bewerbung · Ferialpraktikum · [Vorname Nachname]', { style: 'Kopf' })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [
  new TextRun('[Vorname Nachname] · [Telefonnummer] · [E-Mail-Adresse] · Seite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3'),
] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – voestalpine AG', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.8), bottom: cm(1.5), left: ML, right: MR, header: cm(0.8), footer: cm(0.8) }),
      headers: { default: new Header({ children: [empty()] }) }, footers: { default: new Footer({ children: [empty()] }) }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_voestalpine.docx', buf));

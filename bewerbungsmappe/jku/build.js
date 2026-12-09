// Bewerbungsmappe Johannes Kepler Universität Linz – Ferialpraktikum (A4, 3 Seiten)
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const INK = '1A1A18';    // Leitfarbe (aus Logo gemessen)
const ACC = 'FFCC00';    // Zweitfarbe: Signalgelb als frischer Akzent (nur Flächen/Balken, nie als Schriftfarbe auf Weiß)
const GREY = '6B6B6B';
const CARD = 'F2F2F2';
const HEAD = 'Verdana';
const BODY = 'Corbel';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const marker = (t) => new TextRun({ text: ` ${t} `, shading: { type: ShadingType.CLEAR, color: 'auto', fill: ACC } });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 84, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 140, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 40, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 18, bold: true, color: INK, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: ACC, space: 3 } } } },
  },
  paragraphStyles: [
    { id: 'Chip', name: 'Deckblatt Chip', basedOn: 'Normal', run: { font: HEAD, size: 16, bold: true, color: INK } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 16, bold: true, color: INK, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 24, color: 'FFFFFF' }, paragraph: { spacing: { after: 260 } } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { font: HEAD, size: 16, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 44, bold: true, color: INK }, paragraph: { spacing: { after: 260 } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 13, bold: true, color: GREY, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { after: 40 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: INK } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 19, color: GREY } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: GREY } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { font: HEAD, size: 20, bold: true, color: INK } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: GREY }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: INK, space: 4 } } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: GREY }, paragraph: { indent: { left: 170 }, tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) - 170 }], border: { left: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 6 } } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { font: HEAD, size: 14, color: GREY }, paragraph: { border: { top: { style: BorderStyle.SINGLE, size: 6, color: INK, space: 2 } } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 770 × 125 px (nur weißer Rand entfernt)
const logoW = Math.round(7.8 / 2.54 * 96), logoH = Math.round(logoW * 125 / 770);

const kennW = cm(4.6);
const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [CW - kennW, kennW], borders: noB,
  rows: [new TableRow({ children: [
    cell(CW - kennW, [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo JKU', description: 'Logo Johannes Kepler Universität Linz' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(kennW, [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Chips im schwarzen Feld
const chipCell = (w, t) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER,
  shading: { type: ShadingType.CLEAR, color: 'auto', fill: ACC }, margins: { left: cm(0.25), right: cm(0.25), top: cm(0.12), bottom: cm(0.12) },
  children: [P(t, { style: 'Chip', alignment: AlignmentType.CENTER })] });
const spaceCell = (w) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children: [empty()] });
const c1 = cm(4.4), c2 = cm(5.4), c3 = cm(3.6), s = cm(0.25);
const chips = new Table({
  width: { size: c1 + c2 + c3 + 2 * s, type: WidthType.DXA }, columnWidths: [c1, s, c2, s, c3], borders: noB,
  rows: [new TableRow({ children: [chipCell(c1, '[Juli – August 2027]'), spaceCell(s), chipCell(c2, '[Bereich, z. B. IT-Services]'), spaceCell(s), chipCell(c3, '[Ref.-Nr.]')] })],
});

// Schwarzes Feld: bündig mit dem linken Satzspiegel, rechts randabfallend
const PANEL = CW + MR;
const panel = new Table({
  width: { size: PANEL, type: WidthType.DXA }, columnWidths: [PANEL], borders: noB,
  rows: [new TableRow({ height: { value: cm(6.6), rule: HeightRule.ATLEAST }, children: [
    new TableCell({ width: { size: PANEL, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER,
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: INK },
      margins: { left: cm(1.0), right: MR, top: cm(0.9), bottom: cm(0.9) },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('um ein Ferialpraktikum an der Johannes Kepler Universität Linz', { style: 'Untertitel' }),
        chips,
      ] }),
  ] })],
});

const fotoB = { style: BorderStyle.SINGLE, size: 12, color: INK };
const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      borders: { top: fotoB, left: fotoB, right: fotoB, bottom: { style: BorderStyle.SINGLE, size: 48, color: ACC } },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

// Kontakt als Karten (2 × 2)
const G = cm(0.3), CC = Math.round((CW - G) / 2);
const card = (label, value) => new TableCell({ width: { size: CC, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER,
  shading: { type: ShadingType.CLEAR, color: 'auto', fill: CARD }, margins: { left: cm(0.4), right: cm(0.3), top: cm(0.22), bottom: cm(0.22) },
  children: [P(label, { style: 'Label' }), P(value, { style: 'Kontakt' })] });
const gapRow = () => new TableRow({ height: { value: G, rule: HeightRule.EXACT }, children: [cell(CC, [empty()]), cell(G, [empty()]), cell(CC, [empty()])] });
const kontakt = new Table({
  width: { size: CC * 2 + G, type: WidthType.DXA }, columnWidths: [CC, G, CC], borders: noB,
  rows: [
    new TableRow({ children: [card('Adresse', '[Straße Hausnummer]'), spaceCell(G), card('Ort', '[PLZ Ort]')] }),
    gapRow(),
    new TableRow({ children: [card('Telefon', '[Telefonnummer]'), spaceCell(G), card('E-Mail', '[E-Mail-Adresse]')] }),
  ],
});

const cover = [
  topRow,
  gap(1.1),
  panel,
  gap(1.5),
  foto,
  gap(1.5),
  new Paragraph({ style: 'NameGross', children: [marker('[Vorname Nachname]')] }),
  kontakt,
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.5) } }),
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
      P('Johannes Kepler Universität Linz', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Altenberger Straße 69', { style: 'Anschrift' }),
      P('4040 Linz', { style: 'Anschrift' }),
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
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Programmiersprachen, Software]']),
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

const cvPage = [
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [marker('Lebenslauf')] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [new TextRun({ text: 'Bewerbung · Ferialpraktikum', bold: true, color: INK }), new TextRun('\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [
  new TextRun('Johannes Kepler Universität Linz\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3'),
] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Johannes Kepler Universität Linz', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.8), bottom: cm(1.5), left: ML, right: MR, header: cm(0.8), footer: cm(0.8) }),
      headers: { default: new Header({ children: [empty()] }) }, footers: { default: new Footer({ children: [empty()] }) },
      children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_JKU.docx', buf));

// Bewerbungsmappe Thalia – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: Das Deckblatt ist ein Buchumschlag – Buchrücken links, Titel auf der Vorderseite,
// das Foto als Titelbild, der Name steht wie der Autorenname unten. Der Lebenslauf ist in „Kapitel“ gegliedert.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, TextDirection, TableAnchorType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const BLUE = '0201A1';   // Leitfarbe (aus Logo gemessen)
const GREEN = '01A14B';  // Zweitfarbe (aus Logo gemessen)
const SPINE = '01016E';  // Buchrücken: dunklere Abstufung der Leitfarbe
const INK = '1C1C2E';
const TXT2 = '5E5E6E';
const HEAD = 'Garamond';
const BODY = 'Calibri';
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

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 104, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 60, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 30, bold: true, color: BLUE }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, border: { bottom: line(4, 'C9C9D6') } } },
  },
  paragraphStyles: [
    { id: 'Ruecken', name: 'Buchrücken', basedOn: 'Normal', run: { font: HEAD, size: 26, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 60 } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 22, color: BLUE, smallCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Dachzeile', name: 'Deckblatt Dachzeile', basedOn: 'Normal', run: { font: BODY, size: 17, bold: true, color: '7FE0A8', allCaps: true, characterSpacing: 50 }, paragraph: { spacing: { after: 80 } } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 34, italics: true, color: 'FFFFFF' }, paragraph: { spacing: { after: 280 } } },
    { id: 'Etikett', name: 'Deckblatt Etikett', basedOn: 'Normal', run: { size: 19, color: 'FFFFFF' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Autor', name: 'Name Deckblatt (Autor)', basedOn: 'Normal', run: { font: HEAD, size: 52, bold: true, color: BLUE, allCaps: true, characterSpacing: 60 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 120 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 20, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 50 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 20, italics: true, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: BLUE } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung (Kolumnentitel)', basedOn: 'Normal', run: { font: HEAD, size: 20, color: TXT2, smallCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER, border: { bottom: line(6, BLUE) } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung (Seitenzahl)', basedOn: 'Normal', run: { font: HEAD, size: 22, italics: true, color: BLUE }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kapitel', name: 'Kapitelnummer', basedOn: 'Normal', run: { size: 17, bold: true, color: GREEN, allCaps: true, characterSpacing: 50 }, paragraph: { spacing: { after: 20 }, keepNext: true } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { border: { top: line(6, INK) } } },
  ],
};

// ---------- Seite 1: Buchumschlag ----------
const SP = cm(2.1), FOLD = cm(0.14), FRONT = PAGE_W - SP - FOLD;
const PADL = cm(1.9), PADR = cm(1.9), IN = FRONT - PADL - PADR;     // ≈ 14,9 cm
const logo = fs.readFileSync('logo.png');                          // 613 × 164 px (nur weißer Rand entfernt)
const logoW = Math.round(5.6 / 2.54 * 96), logoH = Math.round(logoW * 164 / 613);

const topRow = new Table({
  width: { size: IN, type: WidthType.DXA }, columnWidths: [cm(8), IN - cm(8)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(8), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo Thalia', description: 'Logo Thalia' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(IN - cm(8), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Grünes Etikett mit Zeitraum, Bereich, Ref.-Nr.
const etikett = new Table({
  width: { size: IN - cm(1.6), type: WidthType.DXA }, columnWidths: [IN - cm(1.6)], borders: noB,
  rows: [new TableRow({ children: [new TableCell({ width: { size: IN - cm(1.6), type: WidthType.DXA }, borders: cNoB, shading: fill(GREEN),
    margins: { left: cm(0.35), right: cm(0.35), top: cm(0.18), bottom: cm(0.18) },
    children: [
      new Paragraph({ style: 'Etikett', children: [new TextRun({ text: 'Zeitraum ', bold: true }), new TextRun('[Juli – August 2027]   '), new TextRun({ text: 'Bereich ', bold: true }), new TextRun('[z. B. Buchhandlung, Filiale]')] }),
      new Paragraph({ style: 'Etikett', children: [new TextRun({ text: 'Ref.-Nr. ', bold: true }), new TextRun('[falls vorhanden]')] }),
    ] })] })],
});

// Blaue Titelfläche (Vorderseite)
const titel = new Table({
  width: { size: IN, type: WidthType.DXA }, columnWidths: [IN], borders: noB,
  rows: [new TableRow({ children: [new TableCell({ width: { size: IN, type: WidthType.DXA }, borders: cNoB, shading: fill(BLUE),
    margins: { left: cm(0.8), right: cm(0.8), top: cm(0.9), bottom: cm(0.9) },
    children: [
      P('Eine Bewerbung in zwei Kapiteln', { style: 'Dachzeile' }),
      new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
      P('um ein Ferialpraktikum bei Thalia', { style: 'Untertitel' }),
      etikett,
    ] })] })],
});

const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F3F3F8'),
      borders: { top: line(8, BLUE), left: line(8, BLUE), right: line(8, BLUE), bottom: line(8, BLUE) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const greenDash = new Paragraph({ indent: { left: Math.round((IN - cm(1.4)) / 2), right: Math.round((IN - cm(1.4)) / 2) }, spacing: { after: 160, line: 20, lineRule: 'exact' }, border: { top: line(24, GREEN) }, children: [] });

const front = [
  topRow,
  gap(0.9),
  titel,
  gap(1.1),
  foto,
  gap(1.1),
  P('[Vorname Nachname]', { style: 'Autor' }),
  greenDash,
  P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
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

// ---------- Seite 3: Lebenslauf in Kapiteln ----------
const L = cm(4.3), R = TW - L;
const b = (t) => new TextRun({ text: t, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  cell(L, [P(left, { style: 'LLLinks' })]),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
let kap = 0;
const rubrik = (t) => { kap += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [
    new Paragraph({ style: 'Kapitel', spacing: { before: kap === 1 ? 0 : 220, after: 0 }, children: [new TextRun(`Kapitel ${kap}`)] }),
    new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 0, after: 80 }, children: [new TextRun(t)] }),
  ], { columnSpan: 2 }),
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

const cvPage = [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }), cv, gap(0.4), sig];

// ---------- Kopf-/Fußzeilen Seite 2 und 3: Kolumnentitel und Seitenzahl wie im Buch ----------
const hdr = () => new Header({ children: [P('Bewerbung · [Vorname Nachname]', { style: 'Kopf' })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [new TextRun('– '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' –')] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Thalia', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.207), bottom: cm(1.0), left: SP + FOLD + PADL, right: PADR }),
      children: [ruecken, ...front] },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Thalia.docx', buf));

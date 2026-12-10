// Bewerbungsmappe G&L Rechtsanwälte – „seriös, ordentlich, professionell“ (A4, 3 Seiten), Version 2
// Schrift: Palatino Linotype – deren kursives „&“ ist wie im Logo ein geschwungenes, mit der Feder
// gezogenes Et-Zeichen. Mehr Dunkelblau: Randstreifen oben, Eckdaten-Spalte, Namensband unten am
// Deckblatt, Rubrik-Balken im Lebenslauf; alles flächig und ruhig, keine Illustrationen.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, TableAnchorType, TableLayoutType, HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom, TextWrappingType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const NAVY = '302F77';   // Leitfarbe (aus Logo gemessen)
const GREY = '8A8A96';   // Zweitfarbe: kühles Grau
const TINT = 'EEEEF5';   // sehr helles Blaugrau (Flächen)
const PALE = 'C9C8E6';   // helles Blau für Text auf Dunkelblau
const FONT = 'Palatino Linotype';
const PAGE_W = 11906, PAGE_H = 16838;
const ADR = ['G&L Rechtsanwälte', 'z. H. [Personalchef*in / Ansprechperson]', '[Straße Hausnummer]', '[PLZ Ort]'];

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color) => ({ style: BorderStyle.SINGLE, size: sz, color });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c), line: 20, lineRule: 'exact' }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const img = (file, wcm, hcm, name) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name } });
const amp = (size, color = NAVY) => new TextRun({ text: '&', italics: true, size, color, font: FONT });

// Dunkelblauer Randstreifen oben (0,5 cm, randabfallend), schwebend hinter dem Text
const strip = () => new Paragraph({ style: 'Bild', children: [new ImageRun({
  type: 'png', data: fs.readFileSync('strip.png'), transformation: { width: px(21.0), height: px(0.5) },
  altText: { name: 'Randstreifen', title: 'Randstreifen', description: 'Dekorativer dunkelblauer Streifen' },
  floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
    verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
    wrap: { type: TextWrappingType.NONE }, behindDocument: true, allowOverlap: true },
})] });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: FONT, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: FONT, size: 100, color: NAVY, characterSpacing: 10 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 60 }, keepNext: true } },
    heading1: { run: { font: FONT, size: 56, color: NAVY }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
    heading2: { run: { font: FONT, size: 24, color: 'FFFFFF', smallCaps: true, characterSpacing: 30 }, paragraph: { spacing: { before: 0, after: 0 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bild', basedOn: 'Normal', run: { size: 2 }, paragraph: { spacing: { line: 20, lineRule: 'exact' } } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { size: 21, color: NAVY, smallCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { size: 30, italics: true, color: '000000' }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'DatenLabel', name: 'Eckdaten Bezeichnung', basedOn: 'Normal', run: { size: 19, color: 'FFFFFF', smallCaps: true, characterSpacing: 30 } },
    { id: 'DatenWert', name: 'Eckdaten Wert', basedOn: 'Normal', run: { size: 22, color: '000000' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: NAVY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { size: 44, color: 'FFFFFF', smallCaps: true, characterSpacing: 50 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 120 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 21, color: 'FFFFFF' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 18, color: PALE, smallCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.35) } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: NAVY }, paragraph: { spacing: { line: cm(0.32), lineRule: 'exact' } } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 }, paragraph: { spacing: { line: cm(0.45), lineRule: 'exact' } } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 }, paragraph: { spacing: { line: 276, lineRule: 'exact' } } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 19 }, paragraph: { spacing: { line: 264, lineRule: 'exact' }, tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: NAVY } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true, color: NAVY } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { size: 19, color: NAVY, smallCaps: true, characterSpacing: 30 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: line(8, NAVY) } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { size: 18, color: NAVY, smallCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 19, color: NAVY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: NAVY }, paragraph: { border: { top: line(8, NAVY) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const MAR = cm(2.5), TW1 = PAGE_W - 2 * MAR;                       // 16 cm
const BAND = cm(5.6);                                               // Namensband unten
// Logo: Original nur 114 × 58 px; Rand beschnitten, geglättet vergrößert, klein gesetzt, auf Weiß
const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [cm(6), TW1 - cm(6)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(6), [new Paragraph({ spacing: { after: 120 }, children: [img('logo.png', 3.2, 3.2 * 180 / 336, 'Logo G&L')] })], { verticalAlign: VerticalAlign.BOTTOM }),
    cell(TW1 - cm(6), [P('Bewerbungsunterlagen', { style: 'Kennung', spacing: { after: 120 } })], { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});
// Doppellinie (kräftig + fein) wie bei einem Kanzleibriefkopf
const doppellinie = [
  new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, border: { top: line(18, NAVY) }, children: [] }),
  new Paragraph({ spacing: { before: 40, line: 20, lineRule: 'exact' }, border: { top: line(4, NAVY) }, children: [] }),
];
// Zierzeile:  ———  &  ———
const zier = (w = cm(2.6), sz = 40) => new Table({
  width: { size: 2 * w + cm(1.2), type: WidthType.DXA }, columnWidths: [w, cm(1.2), w], alignment: AlignmentType.CENTER, borders: noB,
  rows: [new TableRow({ children: [
    cell(w, [new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, border: { bottom: line(6, NAVY) }, children: [] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(cm(1.2), [new Paragraph({ alignment: AlignmentType.CENTER, children: [amp(sz)] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(w, [new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, border: { bottom: line(6, NAVY) }, children: [] })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Eckdaten: dunkelblaue Bezeichnungsspalte, helle Wertspalte, weiße Trennlinien
const DL = cm(3.4), DW = cm(7.6), DT = DL + DW;
const white = line(12, 'FFFFFF');
const drow = (label, wert) => new TableRow({ cantSplit: true, height: { value: cm(0.85), rule: HeightRule.ATLEAST }, children: [
  cell(DL, [P(label, { style: 'DatenLabel' })], { verticalAlign: VerticalAlign.CENTER, shading: fill(NAVY), margins: { top: 0, bottom: 0, left: cm(0.4), right: cm(0.2) }, borders: { ...cNoB, top: white, bottom: white } }),
  cell(DW, [P(wert, { style: 'DatenWert' })], { verticalAlign: VerticalAlign.CENTER, shading: fill(TINT), margins: { top: 0, bottom: 0, left: cm(0.4), right: cm(0.2) }, borders: { ...cNoB, top: white, bottom: white } }),
] });
const daten = new Table({ width: { size: DT, type: WidthType.DXA }, columnWidths: [DL, DW], alignment: AlignmentType.CENTER, borders: noB,
  rows: [drow('Zeitraum', '[Juli – August 2027]'), drow('Bereich', '[z. B. Kanzleiorganisation]'), drow('Ref.-Nr.', '[falls vorhanden]')] });

const FW = cm(4.5);
const foto = new Table({
  width: { size: FW, type: WidthType.DXA }, columnWidths: [FW], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill(TINT),
      borders: { top: line(12, NAVY), left: line(12, NAVY), right: line(12, NAVY), bottom: line(12, NAVY) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

// Namensband: randabfallend in der Fußzeile des Deckblatts (Fußzeilenabstand 0)
const namensband = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], borders: noB, layout: TableLayoutType.FIXED, indent: { size: -MAR, type: WidthType.DXA },
  rows: [new TableRow({ height: { value: BAND, rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, shading: fill(NAVY), borders: cNoB, verticalAlign: VerticalAlign.CENTER,
      margins: { top: 0, bottom: cm(0.2), left: MAR, right: MAR },
      children: [
        P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
        P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
        P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
        P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
      ] }),
  ] })],
});
const coverFooter = new Footer({ children: [namensband, new Paragraph({ style: 'Bild', children: [] })] });

const cover = [
  strip(),
  kopf,
  ...doppellinie,
  gap(2.4),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
  P([new TextRun('um ein Ferialpraktikum bei G'), amp(30), new TextRun('L Rechtsanwälte')], { style: 'Untertitel' }),
  gap(0.45),
  zier(),
  gap(0.55),
  daten,
  gap(1.6),
  foto,
];

// ---------- Seite 2: Bewerbungsschreiben (ÖNORM A 1080) ----------
const LM = cm(2.5), RM = cm(2.0), TW = PAGE_W - LM - RM;     // 16,5 cm
const cL = cm(8.5), cR = cm(6.5), cG = TW - cL - cR;          // rechte Spalte ab 12,5 cm
const bz = (label, wert, opts = {}) => new Paragraph({ style: 'Bezugszeichen', ...opts, children: [new TextRun({ text: label, color: NAVY }), new TextRun(`\t${wert}`)] });

const briefkopf = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [cL, cG, cR], borders: noB,
  rows: [new TableRow({ height: { value: cm(6.5), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(cL, [
      P('[Vorname Nachname] | [Straße Hausnummer] | [PLZ Ort]', { style: 'Kurzabsender' }),            // 4,5 cm
      new Paragraph({ style: 'Vermerk', spacing: { before: cm(0.68) }, children: [new TextRun('Per E-Mail')] }), // 5,5 cm
      new Paragraph({ spacing: { line: cm(0.45), lineRule: 'exact' }, children: [] }),
      ...ADR.map((l) => P(l, { style: 'Anschrift' })),
    ]),
    cell(cG, [empty()]),
    cell(cR, [
      bz('Ihre Anzeige vom:', '[TT.MM.JJJJ]', { spacing: { before: cm(0.5) } }),                       // 5,0 cm
      empty('Bezugszeichen'),
      bz('Name:', '[Vorname Nachname]'),
      bz('Telefon:', '[Telefonnummer]'),
      bz('E-Mail:', '[E-Mail-Adresse]'),
      empty('Bezugszeichen'),
      bz('Datum:', '[TT.MM.JJJJ]'),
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
  cell(L, [P(left, { style: 'LLLinks' })], { margins: { top: 0, bottom: 0, left: cm(0.25), right: 0 } }),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
let rn = 0;
// Rubrik: dunkelblauer Balken mit weißen Kapitälchen
const rubrik = (t) => { rn += 1; return [
  ...(rn === 1 ? [] : [new TableRow({ height: { value: cm(0.38), rule: HeightRule.EXACT }, children: [cell(TW, [empty('Bild')], { columnSpan: 2 })] })]),
  new TableRow({ cantSplit: true, height: { value: cm(0.68), rule: HeightRule.ATLEAST }, children: [
    cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] })],
      { columnSpan: 2, shading: fill(NAVY), verticalAlign: VerticalAlign.CENTER, margins: { top: 0, bottom: 0, left: cm(0.25), right: 0 } }),
  ] }),
  new TableRow({ height: { value: cm(0.18), rule: HeightRule.EXACT }, children: [cell(TW, [empty('Bild')], { columnSpan: 2 })] }),
]; };

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, R], borders: noB,
  rows: [
    ...rubrik('Persönliche Daten'),
    row('Name', ['[Vorname Nachname]']),
    row('Geburtsdatum', ['[TT.MM.JJJJ], [Geburtsort]']),
    row('Adresse', ['[Straße Hausnummer], [PLZ Ort]']),
    row('Telefon', ['[Telefonnummer]']),
    row('E-Mail', ['[E-Mail-Adresse]']),
    row('Staatsbürgerschaft', ['[Staatsbürgerschaft]']),
    ...rubrik('Schulbildung'),
    row('[seit MM/JJJJ]', [[b('[Schule, Ort]')], '[Schwerpunkt/Zweig]', 'Erwarteter Abschluss: [z. B. Reifeprüfung, JJJJ]']),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Mittelschule / AHS-Unterstufe, Ort]')]]),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Volksschule, Ort]')]]),
    ...rubrik('Praktische Erfahrungen'),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[z. B. Schülervertretung, Debattierclub, Projekt]')], '[Aufgabe, Verantwortung]']),
    ...rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Weitere Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    ...rubrik('Engagement und Interessen'),
    row('Engagement', ['[Verein, Funktion, seit JJJJ]']),
    row('Interessen', ['[z. B. Politik und Gesellschaft, Lesen, Sport]']),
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
  new Paragraph({ spacing: { after: 260, line: 20, lineRule: 'exact' }, border: { top: line(12, NAVY) }, indent: { right: TW - cm(2.2) }, children: [] }),
  cv, gap(0.3), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [strip(), new Paragraph({ style: 'Kopf', children: [new TextRun('Bewerbung um ein Ferialpraktikum\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Fuss', children: [new TextRun('Seite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – G&L Rechtsanwälte', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.6), bottom: BAND + cm(0.6), left: MAR, right: MAR, header: cm(0.8), footer: 0 }), footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.4), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.8), bottom: cm(2.4), left: LM, right: RM, header: cm(1.4), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_GL_Rechtsanwaelte.docx', buf));

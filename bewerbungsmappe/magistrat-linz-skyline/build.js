// Bewerbungsmappe Magistrat Linz – optimierte Version „Skyline an der Donau“ (A4, 3 Seiten)
// Gestaltungsidee: Das Bewerbungsfoto steht mitten in einer Silhouette der Linzer Wahrzeichen
// (Pöstlingbergkirche, Schloss, Mariendom | Ars Electronica Center, Lentos, Brucknerhaus) über der Donau.
// Der Unterstrich aus dem Logo „L_nz“ wird zum Cursor: „Bewerbung_“ und „_“ vor jeder Lebenslauf-Rubrik.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const BLUE = '384FAE';   // Leitfarbe (aus Logo gemessen)
const INK = '1F2440';    // Zweitfarbe: dunkles Nachtblau (dunkle Abstufung der Leitfarbe)
const PALE = 'EEF0FA';
const TXT2 = '5A5F78';
const HEAD = 'Trebuchet MS';
const BODY = 'Calibri';
const LIGHT = 'Segoe UI Light';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color) => ({ style: BorderStyle.SINGLE, size: sz, color });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const img = (file, wcm, hcm, name) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name } });
const us = (color = BLUE) => new TextRun({ text: '_', color, bold: true });   // Unterstrich aus dem Logo

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 104, bold: true, color: INK }, paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 0, after: 80, line: 228, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 56, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 26, bold: true, color: BLUE }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, border: { bottom: line(4, 'D5DAF0') } } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bildabsatz', basedOn: 'Normal', run: { size: 2 } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: BLUE, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: LIGHT, size: 30, color: INK }, paragraph: { spacing: { line: 252, lineRule: 'auto' } } },
    { id: 'ChipLabel', name: 'Deckblatt Eckdaten Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 15, bold: true, color: BLUE, allCaps: true, characterSpacing: 30 } },
    { id: 'ChipWert', name: 'Deckblatt Eckdaten Wert', basedOn: 'Normal', run: { font: LIGHT, size: 20, color: INK } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 52, bold: true, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 100 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { font: LIGHT, size: 22, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 40 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 19, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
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
const CM_ = cm(2.0), TW1 = PAGE_W - 2 * CM_;                       // 17 cm
// Logo 302 × 118 px (Hintergrund weiß), 4,6 cm breit
const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [cm(7), TW1 - cm(7)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(7), [new Paragraph({ children: [img('logo.png', 4.6, 4.6 * 118 / 302, 'Logo Linz')] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(TW1 - cm(7), [P('Magistrat der', { style: 'Kennung' }), P('Landeshauptstadt Linz', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Eckdaten als drei Kacheln
const chipW = Math.floor((TW1 - 2 * cm(0.3)) / 3), chipGap = cm(0.3), chipLast = TW1 - 2 * chipW - 2 * chipGap;
const chip = (w, label, wert) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: { top: NONE, bottom: NONE, right: NONE, left: line(24, BLUE) }, shading: fill(PALE),
  margins: { left: cm(0.3), right: cm(0.2), top: cm(0.15), bottom: cm(0.15) }, children: [P(label, { style: 'ChipLabel' }), P(wert, { style: 'ChipWert' })] });
const chips = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [chipW, chipGap, chipW, chipGap, chipLast], borders: noB,
  rows: [new TableRow({ cantSplit: true, children: [
    chip(chipW, 'Zeitraum', '[Juli – August 2027]'), cell(chipGap, [empty()]),
    chip(chipW, 'Bereich', '[z. B. Bürgerservice]'), cell(chipGap, [empty()]),
    chip(chipLast, 'Ref.-Nr.', '[falls vorhanden]'),
  ] })],
});

// Skyline: Wahrzeichen links und rechts, Foto in der Mitte, darunter die Donau
const FW = cm(4.5), sideW = (TW1 - FW) / 2;
const skyline = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [sideW, FW, sideW], borders: noB,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('sky_left.png', 6.2, 5.6, 'Skyline links: Pöstlingberg, Schloss, Mariendom')] })], { verticalAlign: VerticalAlign.BOTTOM }),
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F6F7FC'),
      borders: { top: line(18, BLUE), left: line(18, BLUE), right: line(18, BLUE), bottom: line(18, INK) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
    cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.LEFT, children: [img('sky_right.png', 6.2, 5.6, 'Skyline rechts: Ars Electronica Center, Lentos, Brucknerhaus')] })], { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});

const blueDash = new Paragraph({ indent: { left: Math.round((TW1 - cm(1.2)) / 2), right: Math.round((TW1 - cm(1.2)) / 2) }, spacing: { after: 180, line: 20, lineRule: 'exact' }, border: { top: line(30, BLUE) }, children: [] });

const cover = [
  kopf,
  gap(1.9),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung'), us()] }),
  P('um ein Ferialpraktikum beim', { style: 'Untertitel' }),
  P('Magistrat der Landeshauptstadt Linz', { style: 'Untertitel' }),
  gap(0.6),
  chips,
  gap(1.9),
  skyline,
  new Paragraph({ style: 'Bild', children: [img('donau.png', 17.0, 1.0, 'Donau')] }),
  gap(1.7),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  blueDash,
  P('[Straße Hausnummer]  ·  [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer]  ·  [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.5) } }),
];

const baseBar = new Paragraph({ style: 'Bild', indent: { left: -CM_, right: -CM_ }, children: [img('base_bar.png', 21.0, 0.3, 'blauer Balken')] });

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
      P('Magistrat der Landeshauptstadt Linz', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Hauptstraße 1–5', { style: 'Anschrift' }),
      P('4041 Linz', { style: 'Anschrift' }),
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
const rubrik = (t) => { rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 220, after: 80 }, children: [us(INK), new TextRun(' ' + t)] })], { columnSpan: 2 }),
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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[z. B. Schulsprecher*in, Projekt, Ehrenamt]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Weitere Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Engagement', ['[z. B. Jugendzentrum, Verein, Freiwilligenarbeit in Linz]']),
    row('Interessen', ['[Hobbys mit Bezug zur Stelle]']),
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

const cvPage = [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf'), us(INK)] }), cv, gap(0.4), sig];

// ---------- Kopf-/Fußzeilen Seite 2 und 3: Mini-Skyline oben rechts, blaue Linie unten ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('sky_head.png', 3.6, 3.6 * 382 / 840, 'Linzer Skyline')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Bild', spacing: { after: 80 }, children: [img('line_foot.png', 16.5, 0.05, 'blaue Linie')] }),
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Vorname Nachname]  ·  Bewerbung Magistrat der Landeshauptstadt Linz\tSeite '), new TextRun({ children: [PageNumber.CURRENT] })] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Magistrat der Landeshauptstadt Linz', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.5), bottom: cm(1.2), left: CM_, right: CM_, header: 0, footer: 0 }),
      footers: { default: new Footer({ children: [baseBar] }) }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(3.4), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Magistrat_Linz_Skyline.docx', buf));

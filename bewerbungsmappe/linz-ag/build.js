// Bewerbungsmappe LINZ AG – Ferialpraktikum (A4, 3 Seiten)
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, TextDirection, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const BLUE = '015CA9';   // Leitfarbe (aus Logo gemessen)
const GREY = '65696C';   // Zweitfarbe (aus Logo gemessen)
const TINT = 'E8EFF7';   // helle Abstufung der Leitfarbe
const HEAD = 'Arial';
const BODY = 'Calibri';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const tiny = () => new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, children: [new TextRun({ text: '', size: 2 })] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 92, bold: true, color: BLUE, allCaps: true, characterSpacing: 60 }, paragraph: { spacing: { before: 0, after: 120, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 40, bold: true, color: BLUE, allCaps: true, characterSpacing: 50 }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 18, bold: true, color: BLUE, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { before: 60, after: 60 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Streifen', name: 'Deckblatt Streifen', basedOn: 'Normal', run: { font: HEAD, size: 16, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 80 } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 16, bold: true, color: GREY, allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 28, color: GREY }, paragraph: { spacing: { after: 200 } } },
    { id: 'Chip', name: 'Deckblatt Zeitraum', basedOn: 'Normal', run: { font: HEAD, size: 19, bold: true, color: 'FFFFFF' } },
    { id: 'ChipText', name: 'Deckblatt Bereich', basedOn: 'Normal', run: { font: HEAD, size: 19, color: GREY } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 48, bold: true, color: '2B2D2F' }, paragraph: { spacing: { after: 200 } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 14, bold: true, color: BLUE, allCaps: true, characterSpacing: 40 }, paragraph: { spacing: { after: 40 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: '2B2D2F' }, paragraph: { spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'C8CACC', space: 8 } } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: GREY } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: BLUE } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, bold: true, color: GREY, allCaps: true, characterSpacing: 40 }, paragraph: { indent: { left: 140 }, border: { left: { style: BorderStyle.SINGLE, size: 36, color: BLUE, space: 6 } } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { size: 15, color: GREY }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { top: { style: BorderStyle.SINGLE, size: 4, color: 'C8CACC', space: 4 } } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: GREY }, paragraph: { spacing: { after: 40 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 40 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 17, color: GREY }, paragraph: { border: { top: { style: BorderStyle.SINGLE, size: 6, color: GREY, space: 2 } } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
// Ein Layout-Raster über das ganze Blatt: links ein blauer Streifen, rechts der Inhalt auf Weiß.
const STRIP = cm(2.0);
const COL = PAGE_W - STRIP;
const PADL = cm(2.0), PADR = cm(2.0);
const IN = COL - PADL - PADR;                       // 14,8 cm Inhaltsbreite

const logo = fs.readFileSync('logo.png');            // 1040 × 156 px (nur weißer Rand entfernt)
const logoW = Math.round(7.5 / 2.54 * 96), logoH = Math.round(logoW * 156 / 1040);

const topRow = new Table({
  width: { size: IN, type: WidthType.DXA }, columnWidths: [cm(9), IN - cm(9)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(9), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo LINZ AG', description: 'Logo LINZ AG' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(IN - cm(9), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

const chipW = cm(4.4);
const chips = new Table({
  width: { size: IN, type: WidthType.DXA }, columnWidths: [chipW, IN - chipW], borders: noB,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: chipW, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER,
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: BLUE }, margins: { left: cm(0.3), right: cm(0.3), top: cm(0.15), bottom: cm(0.15) },
      children: [P('[Juli – August 2027]', { style: 'Chip' })] }),
    new TableCell({ width: { size: IN - chipW, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER, margins: { left: cm(0.35), right: 0, top: 0, bottom: 0 },
      children: [P('[Bereich, z. B. Technik] · [Ref.-Nr., falls vorhanden]', { style: 'ChipText' })] }),
  ] })],
});

const fGrey = { style: BorderStyle.DASHED, size: 6, color: '9A9DA0' };
const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      borders: { top: { style: BorderStyle.SINGLE, size: 36, color: BLUE }, left: fGrey, right: fGrey, bottom: fGrey },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const h = IN / 2;
const kontakt = new Table({
  width: { size: IN, type: WidthType.DXA }, columnWidths: [h, h], borders: noB,
  rows: [new TableRow({ children: [
    cell(h, [P('Adresse', { style: 'Label' }), P('[Straße Hausnummer]', { style: 'Kontakt' }), P('[PLZ Ort]', { style: 'Kontakt' })]),
    cell(h, [P('Kontakt', { style: 'Label' }), P('[Telefonnummer]', { style: 'Kontakt' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })]),
  ] })],
});

const coverGrid = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [STRIP, COL], borders: noB,
  rows: [new TableRow({ height: { value: PAGE_H - 60, rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: STRIP, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.BOTTOM,
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: BLUE }, textDirection: TextDirection.BOTTOM_TO_TOP_LEFT_TO_RIGHT,
      margins: { top: cm(1.6), bottom: cm(1.6), left: cm(0.6), right: cm(0.6) },
      children: [P('Bewerbung · Ferialpraktikum · LINZ AG', { style: 'Streifen' })] }),
    new TableCell({ width: { size: COL, type: WidthType.DXA }, borders: cNoB, margins: { left: PADL, right: PADR, top: cm(1.8), bottom: 0 },
      children: [
        // Zone 1
        topRow,
        gap(3.0),
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('um ein Ferialpraktikum bei der LINZ AG', { style: 'Untertitel' }),
        chips,
        // Zone 2
        gap(2.4),
        foto,
        // Zone 3
        gap(2.6),
        P('[Vorname Nachname]', { style: 'NameGross' }),
        kontakt,
        gap(0.9),
        P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
      ] }),
  ] })],
});

// ---------- Seite 2: Bewerbungsschreiben (ÖNORM A 1080) ----------
const LM = cm(2.5), RM = cm(2.0), TW = PAGE_W - LM - RM;     // 16,5 cm
const cL = cm(8.5), cR = cm(6.5), cG = TW - cL - cR;          // rechte Spalte ab 12,5 cm vom Blattrand

const briefkopf = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [cL, cG, cR], borders: noB,
  rows: [new TableRow({ height: { value: cm(6.5), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(cL, [
      P('[Vorname Nachname] | [Straße Hausnummer] | [PLZ Ort]', { style: 'Kurzabsender' }),            // 4,5 cm
      new Paragraph({ style: 'Vermerk', spacing: { before: cm(0.68) }, children: [new TextRun('Per E-Mail')] }), // 5,5 cm
      empty('Anschrift'),
      P('LINZ AG', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Wiener Straße 151', { style: 'Anschrift' }),
      P('4021 Linz', { style: 'Anschrift' }),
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
  briefkopf,                                                   // endet bei 4,5 + 6,5 = 11,0 cm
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
const b = (s) => new TextRun({ text: s, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  new TableCell({ width: { size: L, type: WidthType.DXA }, borders: cNoB, margins: { left: cm(0.25), right: 0, top: 0, bottom: 0 }, children: [P(left, { style: 'LLLinks' })] }),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
const spacer = () => new TableRow({ height: { value: cm(0.25), rule: HeightRule.EXACT }, children: [cell(TW, [empty()], { columnSpan: 2 })] });
const rubrik = (t) => [spacer(), new TableRow({ cantSplit: true, children: [
  new TableCell({ columnSpan: 2, width: { size: TW, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: TINT }, margins: { left: cm(0.25), right: 0, top: cm(0.08), bottom: cm(0.08) },
    children: [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] })] }),
] }), new TableRow({ height: { value: cm(0.15), rule: HeightRule.EXACT }, children: [cell(TW, [empty()], { columnSpan: 2 })] })];

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, R], borders: noB,
  rows: [
    ...rubrik('Persönliche Daten').slice(1),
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
    row('[seit JJJJ]', [[b('[Projekt / Ehrenamt, Organisation]')], '[Aufgabe, Verantwortung]']),
    ...rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Programmiersprachen, Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    ...rubrik('Engagement und Interessen'),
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

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [P('Bewerbung · Ferialpraktikum · [Vorname Nachname]', { style: 'Kopf' })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [
  new TextRun('LINZ AG · Bewerbung [Vorname Nachname]\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3'),
] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – LINZ AG', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: 0, bottom: 0, left: 0, right: 0, header: 0, footer: 0 }),
      headers: { default: new Header({ children: [tiny()] }) }, footers: { default: new Footer({ children: [tiny()] }) },
      children: [coverGrid] },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.0), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.0), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('raw.docx', buf));

// Bewerbungsmappe Österreichische Post AG – Ferialpraktikum (A4, 3 Seiten)
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const YEL = 'F9DE49';    // Leitfarbe (aus Logo gemessen) – nur als Fläche/Balken, Schrift darauf immer schwarz
const INK = '211F20';    // Zweitfarbe (aus Logo gemessen) – Schrift, Linien
const GREY = '5E5C5D';
const HEAD = 'Arial Black';
const BODY = 'Arial';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color = INK) => ({ style: BorderStyle.SINGLE, size: sz, color });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 21, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 112, color: INK }, paragraph: { spacing: { before: 0, after: 80, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 40, color: INK }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
    heading2: { run: { font: BODY, size: 19, bold: true, color: INK }, paragraph: { spacing: { before: 0, after: 0 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { size: 16, bold: true, color: INK, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Dachzeile', name: 'Deckblatt Dachzeile', basedOn: 'Normal', run: { size: 21, bold: true, color: INK }, paragraph: { spacing: { after: 60 } } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { size: 30, color: INK }, paragraph: { spacing: { after: 360 } } },
    { id: 'BoxLabel', name: 'Box Bezeichnung', basedOn: 'Normal', run: { size: 16, bold: true, color: INK }, paragraph: { spacing: { after: 50 } } },
    { id: 'BoxWert', name: 'Box Inhalt', basedOn: 'Normal', run: { size: 22, color: INK } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 44, color: INK }, paragraph: { spacing: { after: 40 } } },
    { id: 'NameZusatz', name: 'Name Zusatz', basedOn: 'Normal', run: { size: 21, color: GREY }, paragraph: { spacing: { after: 360 } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { size: 17, bold: true, color: INK }, paragraph: { spacing: { after: 120 }, indent: { right: cm(6.4) }, border: { bottom: line(18, YEL) } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 21, color: INK }, paragraph: { spacing: { after: 80 } } },
    { id: 'Chip', name: 'Anlagen Chip', basedOn: 'Normal', run: { size: 17, color: INK }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 14, color: GREY } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 19 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 19 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: INK }, paragraph: { indent: { left: 170 }, border: { left: { style: BorderStyle.SINGLE, size: 48, color: YEL, space: 6 } } } },
    { id: 'Brieftext', name: 'Brieftext', basedOn: 'Normal', run: { size: 22 } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 17, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 17 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { size: 15, color: GREY }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: line(24, YEL) } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { size: 15, color: GREY }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { top: line(6) } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: GREY }, paragraph: { border: { top: line(6) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 1122 × 266 px (nur weißer Rand entfernt)
const logoW = Math.round(5.6 / 2.54 * 96), logoH = Math.round(logoW * 266 / 1122);

const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [cm(8), CW - cm(8)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(8), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo Post', description: 'Logo Österreichische Post AG' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(CW - cm(8), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Info-Box: Zeitraum (gelb) | Bereich + Ref.-Nr. (weiß), schwarze Kontur
const bx = cm(5.0);
const boxB = { top: line(12), bottom: line(12), left: line(12), right: line(12) };
const infoBox = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [bx, CW - bx],
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: bx, type: WidthType.DXA }, borders: boxB, verticalAlign: VerticalAlign.CENTER, shading: { type: ShadingType.CLEAR, color: 'auto', fill: YEL },
      margins: { left: cm(0.45), right: cm(0.3), top: cm(0.35), bottom: cm(0.35) },
      children: [P('Zeitraum', { style: 'BoxLabel' }), P([new TextRun({ text: '[Juli – August 2027]', bold: true })], { style: 'BoxWert' })] }),
    new TableCell({ width: { size: CW - bx, type: WidthType.DXA }, borders: boxB, verticalAlign: VerticalAlign.CENTER, shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'FFFFFF' },
      margins: { left: cm(0.45), right: cm(0.3), top: cm(0.35), bottom: cm(0.35) },
      children: [P('Gewünschter Bereich', { style: 'BoxLabel' }), P('[z. B. Logistik und Zustellung, Filiale, Kundenservice]', { style: 'BoxWert' }), P([new TextRun({ text: 'Ref.-Nr.: [falls vorhanden]', size: 18 })], { style: 'BoxWert' })] }),
  ] })],
});

// Gelbe Fläche über die ganze Blattbreite, schwarze Kante unten
const zone1 = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, borders: { top: NONE, left: NONE, right: NONE, bottom: line(36) },
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: YEL }, margins: { left: ML, right: MR, top: cm(1.1), bottom: cm(1.1) },
      children: [
        P('Bewerbung um ein Ferialpraktikum', { style: 'Dachzeile' }),
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('bei der Österreichischen Post AG', { style: 'Untertitel' }),
        infoBox,
      ] }),
  ] })],
});

const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' },
      borders: { top: line(4, 'BFBFBF'), left: line(4, 'BFBFBF'), right: line(4, 'BFBFBF'), bottom: line(24) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const half = CW / 2;
const kontakt = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [half, half], borders: noB,
  rows: [new TableRow({ children: [
    cell(half, [P('Adresse', { style: 'Label' }), P('[Straße Hausnummer]', { style: 'Kontakt' }), P('[PLZ Ort]', { style: 'Kontakt' })]),
    cell(half, [P('Kontakt', { style: 'Label' }), P('[Telefonnummer]', { style: 'Kontakt' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })]),
  ] })],
});

// Anlagen als Zeile mit umrahmten Feldern
const aW = [cm(2.0), cm(4.2), cm(2.7), cm(2.2)], sp = cm(0.25);
const chip = (w, t) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: { top: line(6), bottom: line(6), left: line(6), right: line(6) },
  verticalAlign: VerticalAlign.CENTER, margins: { left: cm(0.15), right: cm(0.15), top: cm(0.1), bottom: cm(0.1) }, children: [P(t, { style: 'Chip' })] });
const spc = () => cell(sp, [empty()]);
const anlagen = new Table({
  width: { size: aW.reduce((a, b) => a + b) + 2 * sp, type: WidthType.DXA }, columnWidths: [aW[0], aW[1], sp, aW[2], sp, aW[3]], borders: noB,
  rows: [new TableRow({ children: [
    cell(aW[0], [P([new TextRun({ text: 'Anlagen:', bold: true })], { style: 'Kontakt', spacing: { after: 0 } })], { verticalAlign: VerticalAlign.CENTER }),
    chip(aW[1], 'Bewerbungsschreiben'), spc(), chip(aW[2], 'Lebenslauf'), spc(), chip(aW[3], 'Zeugnis'),
  ] })],
});

const cover = [
  topRow,
  gap(0.7),
  zone1,
  gap(1.3),
  foto,
  gap(1.2),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  P('Schüler*in, [Schule, Klasse]', { style: 'NameZusatz' }),
  kontakt,
  gap(0.5),
  anlagen,
];

// ---------- Seite 2: Bewerbungsschreiben (ÖNORM A 1080) ----------
const LM = cm(2.5), RM = cm(2.0), TW = PAGE_W - LM - RM;     // 16,5 cm
const cL = cm(8.5), cR = cm(6.5), cG = TW - cL - cR;          // rechte Spalte ab 12,5 cm

const briefkopf = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [cL, cG, cR], borders: noB,
  rows: [new TableRow({ height: { value: cm(6.5), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(cL, [
      P('[Vorname Nachname] | [Straße Hausnummer] | [PLZ Ort]', { style: 'Kurzabsender' }),            // 4,5 cm
      new Paragraph({ style: 'Vermerk', spacing: { before: cm(0.7) }, children: [new TextRun('Per E-Mail')] }), // 5,5 cm
      empty('Anschrift'),
      P('Österreichische Post AG', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Rochusplatz 1', { style: 'Anschrift' }),
      P('1030 Wien', { style: 'Anschrift' }),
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

const T = (t) => P(t, { style: 'Brieftext' });
const E = () => empty('Brieftext');
const letter = [
  briefkopf,                                                   // endet bei 11,0 cm
  P('Bewerbung um ein Ferialpraktikum [im Bereich …]', { style: 'Betreff' }),
  E(), E(),
  T('Sehr geehrte/r [Anrede Titel Nachname]!'),
  E(),
  T('[Einleitung: Wie bin ich auf die Stelle aufmerksam geworden?]'),
  E(),
  T('[Motivation: Warum dieses Unternehmen, warum diese Stelle?]'),
  E(),
  T('[Stärken und Kenntnisse mit Bezug zur Stelle]'),
  E(),
  T('[Schluss: Verfügbarkeit, Bitte um ein persönliches Gespräch]'),
  E(),
  T('Mit freundlichen Grüßen'),
  E(),
  E(), E(), E(),
  T('[Vorname Nachname]'),
  E(), E(),
  P('Beilagen', { style: 'BeilagenTitel' }),
  P('Lebenslauf', { style: 'BeilagenListe' }),
  P('Zeugnis [Schuljahr]', { style: 'BeilagenListe' }),
];

// ---------- Seite 3: Lebenslauf ----------
const L = cm(4.3), R = TW - L;
const b = (t) => new TextRun({ text: t, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  new TableCell({ width: { size: L, type: WidthType.DXA }, borders: cNoB, margins: { left: cm(0.25), right: 0, top: 0, bottom: 0 }, children: [P(left, { style: 'LLLinks' })] }),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
const thin = (h) => new TableRow({ height: { value: cm(h), rule: HeightRule.EXACT }, children: [cell(TW, [empty()], { columnSpan: 2 })] });
const rubrik = (t, first) => [...(first ? [] : [thin(0.3)]), new TableRow({ cantSplit: true, children: [
  new TableCell({ columnSpan: 2, width: { size: TW, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: YEL }, margins: { left: cm(0.25), right: 0, top: cm(0.1), bottom: cm(0.1) },
    children: [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] })] }),
] }), thin(0.15)];

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, R], borders: noB,
  rows: [
    ...rubrik('Persönliche Daten', true),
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

const cvPage = [
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }),
  new Paragraph({ indent: { right: TW - cm(2.2) }, spacing: { after: cm(0.5), line: 20, lineRule: 'exact' }, border: { top: line(48, YEL) }, children: [] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [new TextRun({ text: 'Bewerbung · Ferialpraktikum', bold: true, color: INK }), new TextRun('\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [
  new TextRun('Österreichische Post AG\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3'),
] })] });
// Deckblatt: gelber Streifen am unteren Blattrand (randabfallend)
const coverFooter = new Footer({ children: [new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ height: { value: cm(0.45), rule: HeightRule.EXACT }, children: [new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, borders: cNoB, margins: zero,
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: YEL }, children: [new Paragraph({ children: [new TextRun({ text: '', size: 2 })] })] })] })],
}), new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, children: [new TextRun({ text: '', size: 2 })] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Österreichische Post AG', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.5), bottom: cm(1.4), left: ML, right: MR, header: cm(0.8), footer: 0 }),
      headers: { default: new Header({ children: [empty()] }) }, footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Post.docx', buf));

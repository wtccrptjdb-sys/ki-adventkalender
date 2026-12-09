// Bewerbungsmappe Magistrat der Landeshauptstadt Linz – Ferialpraktikum (A4, 3 Seiten)
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const BLUE = '384FAE';   // Leitfarbe (aus Logo gemessen)
const INK = '1F2440';    // Zweitfarbe: sehr dunkles Blau für Namen/Text-Akzente
const GREY = '6B6F7A';
const HEAD = 'Trebuchet MS';
const BODY = 'Cambria';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
// Unterstrich-Motiv aus dem Logo: kurzer, kräftiger Balken
const bar = (widthCm, totalTw, color = BLUE, align = 'left') => new Paragraph({
  indent: align === 'center' ? { left: Math.round((totalTw - cm(widthCm)) / 2), right: Math.round((totalTw - cm(widthCm)) / 2) } : { right: totalTw - cm(widthCm) },
  spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' },
  border: { top: { style: BorderStyle.SINGLE, size: 36, color, space: 0 } }, children: [],
});

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 100, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 160, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 44, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 24, bold: true, color: BLUE }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 18, color: GREY }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 26, color: 'FFFFFF' }, paragraph: { spacing: { after: 100 } } },
    { id: 'DeckblattZeile', name: 'Deckblatt Zeitraum', basedOn: 'Normal', run: { font: HEAD, size: 20, color: 'DDE2F4' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { font: HEAD, size: 18, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 46, bold: true, color: INK }, paragraph: { spacing: { after: 220 } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 18, bold: true, color: BLUE }, paragraph: { spacing: { after: 70 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: INK }, paragraph: { spacing: { after: 70 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 18, color: GREY } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: GREY } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { font: HEAD, size: 22, bold: true, color: BLUE } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 15, color: GREY }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 15, color: GREY }, paragraph: { spacing: { before: 80 }, tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { font: HEAD, size: 18, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { font: HEAD, size: 16, color: GREY }, paragraph: { border: { top: { style: BorderStyle.SINGLE, size: 6, color: INK, space: 2 } } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 302 × 118 px (nur weißer Rand entfernt)
const logoW = Math.round(4.2 / 2.54 * 96), logoH = Math.round(logoW * 118 / 302);

const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [cm(7), CW - cm(7)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(7), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo Stadt Linz', description: 'Logo Stadt Linz' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(CW - cm(7), [P('Ferialpraktikum', { style: 'Kennung' }), P('[Juli – August 2027]', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Blaue Fläche: links randabfallend, rechts 3 cm vor dem Satzspiegel-Ende
const BLOCK = ML + CW - cm(3.0);
const block = new Table({
  width: { size: BLOCK, type: WidthType.DXA }, columnWidths: [BLOCK], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ height: { value: cm(6.4), rule: HeightRule.ATLEAST }, children: [
    new TableCell({ width: { size: BLOCK, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.BOTTOM,
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: BLUE },
      margins: { left: ML, right: cm(1.0), top: cm(0.8), bottom: cm(0.9) },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('um ein Ferialpraktikum beim Magistrat der Landeshauptstadt Linz', { style: 'Untertitel' }),
        P('[Bereich, z. B. Bürgerservice] · [Ref.-Nr., falls vorhanden]', { style: 'DeckblattZeile' }),
      ] }),
  ] })],
});

const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      borders: { top: { style: BorderStyle.SINGLE, size: 8, color: BLUE }, left: { style: BorderStyle.SINGLE, size: 8, color: BLUE }, right: { style: BorderStyle.SINGLE, size: 8, color: BLUE }, bottom: { style: BorderStyle.SINGLE, size: 8, color: BLUE } },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const LBL = cm(2.6);
const kv = (k, v) => new TableRow({ children: [cell(LBL, [P(k, { style: 'Label' })]), cell(CW - LBL, [P(v, { style: 'Kontakt' })])] });
const kontakt = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [LBL, CW - LBL], borders: noB,
  rows: [kv('Adresse', '[Straße Hausnummer], [PLZ Ort]'), kv('Telefon', '[Telefonnummer]'), kv('E-Mail', '[E-Mail-Adresse]')],
});

const cover = [
  topRow,
  gap(1.2),
  block,
  gap(1.4),
  foto,
  new Paragraph({ spacing: { before: cm(0.25) }, children: [] }),
  bar(1.2, CW, BLUE, 'center'),
  gap(1.2),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  kontakt,
  gap(0.8),
  bar(1.2, CW),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.25) } }),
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
const L = cm(4.0), G = cm(0.5), R = TW - L - G;
const b = (s) => new TextRun({ text: s, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  cell(L, [P(left, { style: 'LLLinks', alignment: AlignmentType.RIGHT })]),
  cell(G, [empty()]),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
const rubrik = (t) => new TableRow({ cantSplit: true, children: [
  cell(L, [new Paragraph({ heading: HeadingLevel.HEADING_2, alignment: AlignmentType.RIGHT, children: [new TextRun(t)] })]),
  cell(G, [empty()]), cell(R, [empty()]),
] });

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, G, R], borders: noB,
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
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }),
  bar(1.2, TW),
  new Paragraph({ spacing: { before: cm(0.2) }, children: [] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [P('Bewerbung · Ferialpraktikum · [Vorname Nachname]', { style: 'Kopf' })] });
const ftr = () => new Footer({ children: [
  bar(1.2, TW),
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Vorname Nachname] · [Telefonnummer] · [E-Mail-Adresse]\t'), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' / 3')] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Magistrat Linz', language: 'de-AT', styles,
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

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Magistrat_Linz.docx', buf));

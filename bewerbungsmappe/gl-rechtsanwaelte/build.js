// Bewerbungsmappe G&L Rechtsanwälte – „seriös, ordentlich, professionell“ (A4, 3 Seiten)
// Gestaltungsidee: zurückhaltend und symmetrisch wie ein Kanzleibriefpapier. Keine Illustrationen;
// Wirkung nur über Typografie (Garamond, Kapitälchen), feine dunkelblaue Linien, viel Weißraum
// und eine Eckdaten-Tabelle mit Haarlinien wie in einem Vertrag.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const NAVY = '302F77';   // Leitfarbe (aus Logo gemessen)
const GREY = '8A8A96';   // Zweitfarbe: kühles Grau für Bezeichnungen und Haarlinien
const HAIR = 'C9C9D3';
const HEAD = 'Garamond';
const BODY = 'Cambria';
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
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
const img = (file, wcm, hcm, name) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name } });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 104, color: NAVY, characterSpacing: 20 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 80 }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 60, color: NAVY }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 28, color: NAVY, smallCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 240, after: 90 }, keepNext: true, border: { bottom: line(4, NAVY) } } },
  },
  paragraphStyles: [
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 22, color: GREY, smallCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 32, italics: true, color: '000000' }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'DatenLabel', name: 'Eckdaten Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 21, color: GREY, smallCaps: true, characterSpacing: 30 } },
    { id: 'DatenWert', name: 'Eckdaten Wert', basedOn: 'Normal', run: { font: HEAD, size: 23, color: '000000' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 48, color: NAVY, smallCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 140 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 22, color: '000000' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 19, color: GREY, smallCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.5) } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: '595966' } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: NAVY } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 20, color: GREY, smallCaps: true, characterSpacing: 30 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: line(4, NAVY) } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 19, color: GREY, smallCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 19, color: '595966' }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: GREY }, paragraph: { border: { top: line(6, '000000') } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const MAR = cm(2.5), TW1 = PAGE_W - 2 * MAR;                       // 16 cm
// Logo: Original nur 114 × 58 px; Rand beschnitten und proportional geglättet vergrößert, klein gesetzt (3,2 cm)
const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [cm(6), TW1 - cm(6)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(6), [new Paragraph({ spacing: { after: 120 }, children: [img('logo.png', 3.2, 3.2 * 180 / 336, 'Logo G&L')] })], { verticalAlign: VerticalAlign.BOTTOM }),
    cell(TW1 - cm(6), [P('Bewerbungsunterlagen', { style: 'Kennung', spacing: { after: 120 } })], { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});
const regel = (c = NAVY, sz = 6) => new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, border: { top: line(sz, c) }, children: [] });
const kurzlinie = new Paragraph({ indent: { left: (TW1 - cm(2.2)) / 2, right: (TW1 - cm(2.2)) / 2 }, spacing: { before: cm(0.5), after: cm(0.5), line: 20, lineRule: 'exact' }, border: { top: line(8, NAVY) }, children: [] });

// Eckdaten wie in einem Vertrag: zwei Spalten, Haarlinien
const DL = cm(3.6), DW = cm(7.4), DT = DL + DW;
const drow = (label, wert, last) => new TableRow({ cantSplit: true, children: [
  cell(DL, [P(label, { style: 'DatenLabel' })], { verticalAlign: VerticalAlign.CENTER, margins: { top: cm(0.12), bottom: cm(0.12), left: 0, right: 0 }, borders: { ...cNoB, top: line(4, HAIR), bottom: last ? line(4, HAIR) : NONE } }),
  cell(DW, [P(wert, { style: 'DatenWert' })], { verticalAlign: VerticalAlign.CENTER, margins: { top: cm(0.12), bottom: cm(0.12), left: 0, right: 0 }, borders: { ...cNoB, top: line(4, HAIR), bottom: last ? line(4, HAIR) : NONE } }),
] });
const daten = new Table({ width: { size: DT, type: WidthType.DXA }, columnWidths: [DL, DW], alignment: AlignmentType.CENTER, borders: noB,
  rows: [drow('Zeitraum', '[Juli – August 2027]'), drow('Bereich', '[z. B. Kanzleiorganisation]'), drow('Ref.-Nr.', '[falls vorhanden]', true)] });

const FW = cm(4.5);
const foto = new Table({
  width: { size: FW, type: WidthType.DXA }, columnWidths: [FW], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F7F7FA'),
      borders: { top: line(6, NAVY), left: line(6, NAVY), right: line(6, NAVY), bottom: line(6, NAVY) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const cover = [
  kopf,
  regel(),
  gap(2.6),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
  P('um ein Ferialpraktikum bei G&L Rechtsanwälte', { style: 'Untertitel' }),
  kurzlinie,
  daten,
  gap(1.5),
  foto,
  gap(1.5),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
];
const coverFooter = new Footer({ children: [regel(NAVY, 6), P('[Vorname Nachname] · Bewerbung', { style: 'Fuss', spacing: { before: 80 } })] });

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
      ...ADR.map((l) => P(l, { style: 'Anschrift' })),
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
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 240, after: 90 }, children: [new TextRun(t)] })], { columnSpan: 2 }),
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
    row('[seit JJJJ]', [[b('[z. B. Schülervertretung, Debattierclub, Projekt]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Weitere Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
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
  new Paragraph({ spacing: { after: 240, line: 20, lineRule: 'exact' }, border: { top: line(8, NAVY) }, indent: { right: TW - cm(2.2) }, children: [] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [new TextRun('Bewerbung um ein Ferialpraktikum\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [regel(HAIR, 4), new Paragraph({ style: 'Fuss', spacing: { before: 80 }, children: [new TextRun('Seite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – G&L Rechtsanwälte', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(2.0), bottom: cm(2.2), left: MAR, right: MAR, header: cm(1.0), footer: cm(1.2) }), footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.4), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.8), bottom: cm(2.4), left: LM, right: RM, header: cm(1.4), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_GL_Rechtsanwaelte.docx', buf));

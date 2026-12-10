// Bewerbungsmappe Fußballschule OÖ – erwachsen, sportlich, im Stil des Logos (A4, 3 Seiten)
// Stilelemente aus dem Logo: Schwarz/Weiß/Rot, fette schmale Großbuchstaben („FUSSBALL“),
// Wortkästen nebeneinander wie „SCHULE | OÖ“ (weißer Kasten + roter Kasten), schwarze Fläche.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const emu = (v) => Math.round(v * 360000);
const RED = 'C91A1C';     // Leitfarbe (Kasten „OÖ“, gemessen)
const BLACK = '000000';   // Zweitfarbe (Kreisfläche)
const GREY = '6B6B6B';
const LIGHT = 'BDBDBD';
const HEAD = 'Arial Narrow';
const BODY = 'Arial';
const PAGE_W = 11906, PAGE_H = 16838;
const ADR = ['Fußballschule OÖ', 'z. H. [Ansprechperson]', '[Straße Hausnummer]', '[PLZ Ort]'];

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
const img = (file, wcm, hcm, name, extra = {}) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name }, ...extra });
const NB = ' ';
// Wortkasten wie im Logo: Text mit Flächenfarbe
const box = (text, bg, fg, extra = {}) => new TextRun({ text: `${NB}${text}${NB}`, shading: fill(bg), color: fg, ...extra });

// Schwarz-rote Leiste am unteren Blattrand (alle Seiten)
const bar = () => new Paragraph({ style: 'Bild', children: [img('bar.png', 21.0, 0.6, 'Leiste', { floating: {
  horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
  verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: emu(29.7 - 0.6) },
  wrap: { type: TextWrappingType.NONE }, behindDocument: true, allowOverlap: true } })] });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 21, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 120, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 10 }, paragraph: { spacing: { before: 0, after: 120, line: 1300, lineRule: 'exact' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 60, bold: true, allCaps: true, color: BLACK }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 26, bold: true, allCaps: true, characterSpacing: 10 }, paragraph: { spacing: { before: 0, after: 0 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bild', basedOn: 'Normal', run: { size: 2 }, paragraph: { spacing: { line: 20, lineRule: 'exact' } } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 22, bold: true, color: GREY, allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Lockup', name: 'Deckblatt Wortkästen', basedOn: 'Normal', run: { font: HEAD, size: 34, bold: true, allCaps: true }, paragraph: { spacing: { line: 440, lineRule: 'exact' } } },
    { id: 'DatenLabel', name: 'Eckdaten Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: RED, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { after: 30 } } },
    { id: 'DatenWert', name: 'Eckdaten Wert', basedOn: 'Normal', run: { font: BODY, size: 21, color: 'FFFFFF' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 17, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 48, bold: true, allCaps: true, characterSpacing: 10 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 100 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 20, color: '333333' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 19, bold: true, allCaps: true, characterSpacing: 20 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.45) } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 14, color: GREY }, paragraph: { spacing: { line: cm(0.32), lineRule: 'exact' } } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 19 }, paragraph: { spacing: { line: cm(0.45), lineRule: 'exact' } } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { line: 276, lineRule: 'exact' } } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 18 }, paragraph: { spacing: { line: 264, lineRule: 'exact' }, tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'Brieftext', name: 'Brieftext', basedOn: 'Normal', run: { size: 22 } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 19, bold: true, allCaps: true, characterSpacing: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], spacing: { line: 300, lineRule: 'exact' } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: GREY, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.LEFT } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { font: HEAD, size: 20, bold: true, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 20 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { font: HEAD, size: 16, bold: true, color: GREY, allCaps: true, characterSpacing: 20 }, paragraph: { border: { top: line(8, BLACK) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const MAR = cm(2.2), TW1 = PAGE_W - 2 * MAR;          // 16,6 cm
const LOGO = 3.4;                                       // Original 320 × 320 px – unverändert, auf Weiß

const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [cm(5), TW1 - cm(5)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(5), [new Paragraph({ children: [img('logo.png', LOGO, LOGO, 'Logo Fußballschule OÖ')] })], { verticalAlign: VerticalAlign.BOTTOM }),
    cell(TW1 - cm(5), [P('Bewerbungsunterlagen', { style: 'Kennung', spacing: { after: 60 } }),
      new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: cm(0.15) }, children: [box('Ferialpraktikum', BLACK, 'FFFFFF', { font: HEAD, bold: true, size: 22, allCaps: true, characterSpacing: 20 }), box('2027', RED, 'FFFFFF', { font: HEAD, bold: true, size: 22 })] })],
      { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});

// Schwarzer Block über die volle Breite – wie die Kreisfläche des Logos
const IN = MAR;
const DC = Math.floor((TW1 - 2 * cm(0.6)) / 3);
const dcell = (label, wert) => cell(DC, [P(label, { style: 'DatenLabel' }), P(wert, { style: 'DatenWert' })], { borders: { ...cNoB, top: line(6, '5A5A5A') }, margins: { top: cm(0.18), bottom: 0, left: 0, right: 0 } });
const sp = () => cell(cm(0.6), [empty()]);
const daten = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [DC, cm(0.6), DC, cm(0.6), TW1 - 2 * DC - cm(1.2)], borders: noB,
  rows: [new TableRow({ children: [
    dcell('Zeitraum', '[Juli – August 2027]'), sp(),
    dcell('Bereich', '[z. B. Trainingsbetrieb / Camp]'), sp(),
    cell(TW1 - 2 * DC - cm(1.2), [P('Ref.-Nr.', { style: 'DatenLabel' }), P('[falls vorhanden]', { style: 'DatenWert' })], { borders: { ...cNoB, top: line(6, '5A5A5A') }, margins: { top: cm(0.18), bottom: 0, left: 0, right: 0 } }),
  ] })],
});
const block = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], borders: noB, indent: { size: -MAR, type: WidthType.DXA },
  rows: [new TableRow({ cantSplit: true, children: [
    new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, shading: fill(BLACK), borders: cNoB,
      margins: { top: cm(1.1), bottom: cm(1.0), left: IN, right: IN },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        // Wortkästen wie „SCHULE | OÖ“: weißer Kasten mit schwarzer Schrift + roter Kasten mit weißer Schrift
        new Paragraph({ style: 'Lockup', children: [box('Ferialpraktikum', 'FFFFFF', BLACK), box('Fussballschule OÖ', RED, 'FFFFFF')] }),
        gap(0.75),
        daten,
      ] }),
  ] })],
});

const FW = cm(4.5);
const foto = new Table({
  width: { size: FW, type: WidthType.DXA }, columnWidths: [FW], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F2F2F2'),
      borders: { top: line(18, BLACK), left: line(18, BLACK), right: line(18, BLACK), bottom: line(36, RED) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const cover = [
  kopf,
  gap(0.5),
  block,
  gap(1.9),
  foto,
  gap(1.5),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
  new Paragraph({ style: 'Anlagen', children: [box('Anlagen', BLACK, 'FFFFFF'), new TextRun({ text: '  Bewerbungsschreiben · Lebenslauf · Zeugnis', color: '333333' })] }),
];
const coverFooter = new Footer({ children: [bar()] });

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

const T = (t) => P(t, { style: 'Brieftext' });
const letter = [
  briefkopf,                                                   // endet bei 11,0 cm
  P('Bewerbung um ein Ferialpraktikum an der Fußballschule OÖ', { style: 'Betreff' }),
  empty('Brieftext'), empty('Brieftext'),
  T('Sehr geehrte/r [Anrede Titel Nachname]!'),
  empty('Brieftext'),
  T('[Einleitung: Wie bin ich auf die Stelle aufmerksam geworden?]'),
  empty('Brieftext'),
  T('[Motivation: Warum dieses Unternehmen, warum diese Stelle?]'),
  empty('Brieftext'),
  T('[Stärken und Kenntnisse mit Bezug zur Stelle]'),
  empty('Brieftext'),
  T('[Schluss: Verfügbarkeit, Bitte um ein persönliches Gespräch]'),
  empty('Brieftext'),
  T('Mit freundlichen Grüßen'),
  empty('Brieftext'),
  empty('Brieftext'), empty('Brieftext'), empty('Brieftext'),
  T('[Vorname Nachname]'),
  empty('Brieftext'), empty('Brieftext'),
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
// Rubrik als Wortkasten-Paar wie im Logo: [ RUBRIK ] schwarz + [ 01 ] rot, darunter feine schwarze Linie
let rn = 0;
const rubrik = (t) => { rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 260, after: 120, line: 330, lineRule: 'exact' }, border: { bottom: line(6, BLACK, ) },
    children: [box(t, BLACK, 'FFFFFF'), box(String(rn).padStart(2, '0'), RED, 'FFFFFF')] })], { columnSpan: 2 }),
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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[z. B. Trainerassistenz Nachwuchs, Verein, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[z. B. Ferienbetreuung, Organisation, Ort]')], '[Aufgaben]']),
    row('[seit JJJJ]', [[b('[z. B. Spieler*in, Verein, Liga]')], '[Position, Mannschaft]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]']),
    row('EDV', ['[z. B. Word, Excel, PowerPoint]']),
    row('Sonstiges', ['[z. B. Erste-Hilfe-Kurs (16 h), JJJJ]', '[z. B. Schiedsrichter- oder Trainerkurs]']),
    rubrik('Engagement und Interessen'),
    row('Engagement', ['[Verein, Funktion, seit JJJJ]']),
    row('Interessen', ['[z. B. Fußball, Athletiktraining, Arbeit mit Kindern und Jugendlichen]']),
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
  new Paragraph({ spacing: { after: 260, line: 20, lineRule: 'exact' }, border: { top: line(36, RED) }, indent: { right: TW - cm(1.6) }, children: [] }),
  cv, gap(0.3), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [
  box('Bewerbung', BLACK, 'FFFFFF'), box('Ferialpraktikum', RED, 'FFFFFF'), new TextRun({ text: '\t[Vorname Nachname]', color: GREY }),
] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Fuss', children: [new TextRun('Fussballschule OÖ · Seite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] }),
  bar(),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Fußballschule OÖ', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.5), bottom: cm(1.6), left: MAR, right: MAR, header: cm(0.5), footer: cm(0.5) }), footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.2) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.2) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Fussballschule_OOE.docx', buf));

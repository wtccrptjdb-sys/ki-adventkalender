// Bewerbungsmappe SPAR – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: zweifarbige Kacheln (Rot groß, Grün klein) wie Balken und Kreis im Logo
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const RED = 'D83631';    // Leitfarbe (aus Logo gemessen)
const GREEN = '38754A';  // Zweitfarbe (aus Logo gemessen)
const TXT2 = '5F5F5F';
const HEAD = 'Candara';
const BODY = 'Tahoma';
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
    document: { run: { font: BODY, size: 21, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 96, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 60, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 48, bold: true, color: RED }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 26, bold: true, color: RED }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, border: { bottom: line(4, 'D0D0D0') } } },
  },
  paragraphStyles: [
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 20, bold: true, color: GREEN }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 28, color: 'FFFFFF' } },
    { id: 'KachelLabel', name: 'Kachel Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 17, color: 'D7E7DC' }, paragraph: { spacing: { after: 20 } } },
    { id: 'KachelWert', name: 'Kachel Inhalt', basedOn: 'Normal', run: { font: HEAD, size: 22, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { after: 160 } } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 52, bold: true, color: '222222' }, paragraph: { spacing: { after: 100 }, border: { bottom: line(12, RED) } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: GREEN }, paragraph: { spacing: { before: 120, after: 40 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 18, color: '222222' } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 16, color: TXT2 } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 14, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 19 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 18 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Brieftext', run: { size: 22, bold: true, color: RED } },
    { id: 'Brieftext', name: 'Brieftext', basedOn: 'Normal', run: { size: 22 } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 17, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 17 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 17, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], spacing: { before: 60 } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 17, color: TXT2 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 19 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 15, color: TXT2 }, paragraph: { border: { top: line(6, '222222') } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 1036 × 200 px (nur weißer Rand entfernt)
const logoW = Math.round(6.8 / 2.54 * 96), logoH = Math.round(logoW * 200 / 1036);

const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [cm(8.5), CW - cm(8.5)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(8.5), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo SPAR', description: 'Logo SPAR' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(CW - cm(8.5), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Zone 1: rote Kachel (randabfallend links) + grüne Kachel (randabfallend rechts), dazwischen ein weißer Spalt
const GREENW = cm(7.4), SLIT = cm(0.25);
const REDW = PAGE_W - GREENW - SLIT;
const tiles = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [REDW, SLIT, GREENW], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ height: { value: cm(7.0), rule: HeightRule.ATLEAST }, children: [
    new TableCell({ width: { size: REDW, type: WidthType.DXA }, borders: cNoB, shading: fill(RED), verticalAlign: VerticalAlign.BOTTOM,
      margins: { left: ML, right: cm(0.8), top: cm(0.8), bottom: cm(1.0) },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('um ein Ferialpraktikum bei SPAR', { style: 'Untertitel' }),
      ] }),
    cell(SLIT, [empty()]),
    new TableCell({ width: { size: GREENW, type: WidthType.DXA }, borders: cNoB, shading: fill(GREEN), verticalAlign: VerticalAlign.BOTTOM,
      margins: { left: cm(0.7), right: MR, top: cm(0.8), bottom: cm(0.85) },
      children: [
        P('Zeitraum', { style: 'KachelLabel' }), P('[Juli – August 2027]', { style: 'KachelWert' }),
        P('Bereich', { style: 'KachelLabel' }), P('[z. B. Filiale, Lager]', { style: 'KachelWert' }),
        P('Ref.-Nr.', { style: 'KachelLabel' }), P('[falls vorhanden]', { style: 'KachelWert', spacing: { after: 0 } }),
      ] }),
  ] })],
});

const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F5F5F5'),
      borders: { top: line(4, 'C8C8C8'), left: line(4, 'C8C8C8'), right: line(4, 'C8C8C8'), bottom: line(36, GREEN) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

// Kontakt: vier Spalten nebeneinander
const q = [cm(4.0), cm(3.4), cm(3.8), CW - cm(11.2)];
const kontakt = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: q, borders: noB,
  rows: [new TableRow({ children: [
    cell(q[0], [P('Straße', { style: 'Label' }), P('[Straße Hausnummer]', { style: 'Kontakt' })]),
    cell(q[1], [P('Ort', { style: 'Label' }), P('[PLZ Ort]', { style: 'Kontakt' })]),
    cell(q[2], [P('Telefon', { style: 'Label' }), P('[Telefonnummer]', { style: 'Kontakt' })]),
    cell(q[3], [P('E-Mail', { style: 'Label' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })]),
  ] })],
});

const cover = [
  topRow,
  gap(1.1),
  tiles,
  gap(1.6),
  foto,
  gap(1.7),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  kontakt,
  gap(1.0),
  P([new TextRun({ text: 'Anlagen: ', bold: true, color: GREEN }), new TextRun('Bewerbungsschreiben · Lebenslauf · Zeugnis')], { style: 'Anlagen' }),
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
      P('SPAR Österreichische Warenhandels-AG', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Europastraße 3', { style: 'Anschrift' }),
      P('5015 Salzburg', { style: 'Anschrift' }),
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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben, z. B. Kundenkontakt, Kassa, Regalbetreuung]']),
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
    cell(TW - sigW, [P('[Ort], [Datum]', { style: 'Brieftext' })], { verticalAlign: VerticalAlign.BOTTOM }),
    cell(sigW, [P('Unterschrift', { style: 'Unterschrift' })], { verticalAlign: VerticalAlign.BOTTOM }),
  ] })],
});

const cvPage = [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }), cv, gap(0.4), sig];

// ---------- Kopf-/Fußzeilen Seite 2 und 3: zweifarbiger schmaler Balken ----------
const hR = TW - cm(3.5), hG = cm(3.5) - cm(0.12), hS = cm(0.12);
const twoTone = () => new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [hR, hS, hG], borders: noB,
  rows: [new TableRow({ height: { value: cm(0.14), rule: HeightRule.EXACT }, children: [
    cell(hR, [tiny()], { shading: fill(RED) }), cell(hS, [tiny()]), cell(hG, [tiny()], { shading: fill(GREEN) }),
  ] })],
});
const hdr = () => new Header({ children: [twoTone(), new Paragraph({ style: 'Kopf', children: [new TextRun({ text: 'Bewerbung · Ferialpraktikum', bold: true, color: '222222' }), new TextRun('\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [new TextRun('Seite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – SPAR', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.8), bottom: cm(1.5), left: ML, right: MR, header: cm(0.8), footer: cm(0.8) }),
      headers: { default: new Header({ children: [empty()] }) }, footers: { default: new Footer({ children: [empty()] }) }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_SPAR.docx', buf));

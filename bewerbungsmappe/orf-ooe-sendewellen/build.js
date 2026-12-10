// Bewerbungsmappe ORF-Landesstudio Oberösterreich – optimierte Version „Sendewellen“ (A4, 3 Seiten)
// Gestaltungsidee: Der Titel ist wie das Logo aufgebaut: roter Kasten mit weißer, gesperrter Schrift, daneben schwarze fette Schrift.
// Das Bewerbungsfoto steht im Zentrum von Sendewellen, darunter läuft eine Audio-Pegelanzeige.
// Brief und Lebenslauf: kleine Pegelanzeige oben rechts, Play-Symbole vor den Rubriken, schwarz-rote Linie unten.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const RED = 'C2392F';    // Leitfarbe (aus Logo gemessen)
const INK = '1E1E1E';    // Zweitfarbe: Schwarz der Logoschrift (leicht abgetönt)
const TXT2 = '6E6E6E';
const HEAD = 'Arial Black';
const SUB = 'Arial';
const BODY = 'Calibri';
const LIGHT = 'Segoe UI Light';
const PAGE_W = 11906, PAGE_H = 16838;
const ADR = JSON.parse(fs.readFileSync('address.json', 'utf8'));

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
    title: { run: { font: HEAD, size: 44, color: 'FFFFFF', allCaps: true, characterSpacing: 70 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 48, color: RED }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 22, color: RED, characterSpacing: 10 }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, border: { bottom: line(4, 'DDDDDD') } } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bildabsatz', basedOn: 'Normal', run: { size: 2 } },
    { id: 'TitelZusatz', name: 'Deckblatt Titelzusatz', basedOn: 'Normal', run: { font: SUB, size: 24, bold: true, color: INK, allCaps: true, characterSpacing: 10 }, paragraph: { spacing: { line: 252, lineRule: 'auto' } } },
    { id: 'Eckdaten', name: 'Deckblatt Eckdaten', basedOn: 'Normal', run: { font: LIGHT, size: 21, color: INK }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 48, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 120 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { font: LIGHT, size: 22, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 40 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 19, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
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
// Logo 622 × 132 px, 6,5 cm breit (auf Weiß, da Logo-Hintergrund weiß)
const logoP = new Paragraph({ children: [img('logo.png', 6.5, 6.5 * 132 / 622, 'Logo ORF')] });

// Titel im Aufbau des Logos: roter Kasten + schwarze fette Schrift daneben
const bW = cm(8.4), bG = cm(0.5), bR = TW1 - bW - bG;
const lockup = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [bW, bG, bR], borders: noB,
  rows: [new TableRow({ height: { value: cm(2.2), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(bW, [new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] })], { shading: fill(RED), verticalAlign: VerticalAlign.CENTER, margins: { left: cm(0.3), right: cm(0.3), top: 0, bottom: 0 } }),
    cell(bG, [empty()]),
    cell(bR, [P('um ein Ferialpraktikum', { style: 'TitelZusatz' }), P('im ORF-Landesstudio', { style: 'TitelZusatz' }), P('Oberösterreich', { style: 'TitelZusatz' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

const sq = new TextRun({ text: '   ■   ', color: RED, size: 14 });
const eckdaten = P([new TextRun({ text: 'Zeitraum: ', bold: true, font: BODY }), new TextRun('[Juli – August 2027]'), sq,
  new TextRun({ text: 'Bereich: ', bold: true, font: BODY }), new TextRun('[z. B. Redaktion]'), sq,
  new TextRun({ text: 'Ref.-Nr.: ', bold: true, font: BODY }), new TextRun('[falls vorhanden]')], { style: 'Eckdaten' });

// Foto im Zentrum der Sendewellen
const FW = cm(4.5), sideW = (TW1 - FW) / 2;
const sender = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [sideW, FW, sideW], borders: noB,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('waves_left.png', 6.1, 5.9, 'Sendewellen links')] })], { verticalAlign: VerticalAlign.CENTER }),
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F5F5F5'),
      borders: { top: line(18, RED), left: line(18, RED), right: line(18, RED), bottom: line(18, RED) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
    cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.LEFT, children: [img('waves_right.png', 6.1, 5.9, 'Sendewellen rechts')] })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

const cover = [
  logoP,
  gap(2.0),
  lockup,
  gap(0.6),
  eckdaten,
  gap(2.0),
  sender,
  new Paragraph({ style: 'Bild', alignment: AlignmentType.CENTER, spacing: { before: cm(0.35) }, children: [img('meter_cover.png', 17.0, 0.9, 'Audio-Pegelanzeige')] }),
  gap(2.0),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  new Paragraph({ style: 'Bild', alignment: AlignmentType.CENTER, spacing: { after: 160 }, children: [img('meter_mini.png', 2.4, 0.45, 'kleine Pegelanzeige')] }),
  P('[Straße Hausnummer]  ·  [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer]  ·  [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.5) } }),
];

// randloser roter Balken am unteren Blattrand
const baseBar = new Paragraph({ style: 'Bild', indent: { left: -CM_, right: -CM_ }, children: [img('base_bar.png', 21.0, 0.3, 'roter Balken')] });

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
const rubrik = (t) => { const k = rn % 5; rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 220, after: 80 }, children: [img(`play_${k}.png`, 0.42, 0.42, 'Play-Symbol'), new TextRun('  ' + t)] })], { columnSpan: 2 }),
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
    row('[seit JJJJ]', [[b('[Projekt, z. B. Schul-Podcast, Schülerzeitung]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Video-/Audioschnitt, Kamera, Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Vereine', ['[Verein, Funktion, seit JJJJ]']),
    row('Sport und Hobbys', ['[z. B. Film, Musik, Fotografie, Sport]']),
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
  new Paragraph({ style: 'Bild', spacing: { after: 220 }, children: [img('line_cv.png', 4.0, 0.1, 'rot-schwarze Linie')] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('meter_head.png', 4.2, 1.0, 'kleine Pegelanzeige')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Bild', spacing: { after: 80 }, children: [img('line_foot.png', 16.5, 0.05, 'schwarz-rote Linie')] }),
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Vorname Nachname]  ·  Bewerbung ORF-Landesstudio Oberösterreich\tSeite '), new TextRun({ children: [PageNumber.CURRENT] })] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – ORF-Landesstudio Oberösterreich', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.6), bottom: cm(1.2), left: CM_, right: CM_, header: 0, footer: 0 }),
      footers: { default: new Footer({ children: [baseBar] }) }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.8), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_ORF_OOE_Sendewellen.docx', buf));

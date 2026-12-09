// Bewerbungsmappe ORF Landesstudio Oberösterreich – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: Fernsehen – „On Air“-Marke, Bildschirm mit Foto, Bauchbinde (Lower Third) mit dem Namen,
// Lebenslauf als Programmübersicht mit Sendezeiten
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const ADDR = JSON.parse(fs.readFileSync('address.json', 'utf8'));

const cm = (v) => Math.round(v * 566.929);
const RED = 'C2392F';    // Leitfarbe (aus Logo gemessen)
const BLK = '000000';    // Zweitfarbe (aus Logo gemessen)
const SCREEN = '1E1E1E'; // Bildschirm (dunkle Abstufung der Zweitfarbe)
const TXT2 = '5E5E5E';
const HEAD = 'Arial Black';
const BODY = 'Calibri';
const MONO = 'Consolas';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color, style = BorderStyle.SINGLE) => ({ style, size: sz, color });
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
    title: { run: { font: HEAD, size: 84, color: BLK }, paragraph: { spacing: { before: 0, after: 40, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 40, color: BLK }, paragraph: { spacing: { before: 0, after: 80 }, keepNext: true } },
    heading2: { run: { font: BODY, size: 20, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { before: 0, after: 0 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'OnAir', name: 'On-Air-Marke', basedOn: 'Normal', run: { font: BODY, size: 17, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { size: 28, color: BLK }, paragraph: { spacing: { after: 100 } } },
    { id: 'Sendezeit', name: 'Sendezeit', basedOn: 'Normal', run: { font: MONO, size: 19, color: RED } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Screen', name: 'Bildschirm Einblendung', basedOn: 'Normal', run: { font: MONO, size: 15, color: '9A9A9A' } },
    { id: 'BauchName', name: 'Bauchbinde Name', basedOn: 'Normal', run: { font: HEAD, size: 34, color: 'FFFFFF' } },
    { id: 'BauchZeile', name: 'Bauchbinde Zeile', basedOn: 'Normal', run: { size: 20, color: BLK } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: MONO, size: 16, color: RED }, paragraph: { spacing: { after: 40 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 21, color: BLK }, paragraph: { spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 18, color: TXT2 } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5 - 1.2) }] } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: MONO, size: 15, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { top: line(4, 'BBBBBB') } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { font: MONO, size: 18, color: RED }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { border: { top: line(6, BLK) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 622 × 132 px (nur weißer Rand entfernt)
const logoW = Math.round(7.0 / 2.54 * 96), logoH = Math.round(logoW * 132 / 622);

// Zone 1: Logo links, „On Air“-Marke rechts; darunter Sendungstitel
const ONAIR = cm(3.0);
const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [CW - ONAIR, ONAIR], borders: noB,
  rows: [new TableRow({ children: [
    cell(CW - ONAIR, [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo ORF', description: 'Logo ORF – Für alle' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    new TableCell({ width: { size: ONAIR, type: WidthType.DXA }, borders: cNoB, verticalAlign: VerticalAlign.CENTER, shading: fill(RED), margins: { left: cm(0.1), right: cm(0.1), top: cm(0.18), bottom: cm(0.18) },
      children: [P('● On Air', { style: 'OnAir' })] }),
  ] })],
});

// Zone 2: Bildschirm (16:9-Fläche) mit Foto in der Mitte und Einblendungen in den Ecken
const SCR_H = cm(9.4);
const fotoB = line(8, 'FFFFFF');
const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F2F2F2'), borders: { top: fotoB, left: fotoB, right: fotoB, bottom: fotoB },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});
const screen = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], borders: noB,
  rows: [new TableRow({ height: { value: SCR_H, rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: CW, type: WidthType.DXA }, borders: cNoB, shading: fill(SCREEN), margins: { left: cm(0.5), right: cm(0.5), top: cm(0.35), bottom: 0 },
      children: [
        new Paragraph({ style: 'Screen', tabStops: [{ type: TabStopType.RIGHT, position: CW - cm(1.0) }], children: [new TextRun('LIVE · OÖ'), new TextRun('\t[Juli – August 2027]')] }),
        new Paragraph({ spacing: { before: cm(0.9) }, children: [] }),
        foto,
      ] }),
  ] })],
});

// Zone 3: Bauchbinde – roter Namensbalken, darunter weiße Zeile mit Funktion
const bauch = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [cm(11.5), CW - cm(11.5)], borders: noB,
  rows: [
    new TableRow({ children: [
      new TableCell({ width: { size: cm(11.5), type: WidthType.DXA }, borders: cNoB, shading: fill(RED), margins: { left: cm(0.5), right: cm(0.3), top: cm(0.25), bottom: cm(0.25) }, children: [P('[Vorname Nachname]', { style: 'BauchName' })] }),
      cell(CW - cm(11.5), [empty()]),
    ] }),
    new TableRow({ children: [
      new TableCell({ width: { size: cm(11.5), type: WidthType.DXA }, borders: { top: NONE, left: NONE, right: NONE, bottom: line(18, BLK) }, shading: fill('FFFFFF'), margins: { left: cm(0.5), right: cm(0.3), top: cm(0.15), bottom: cm(0.15) },
        children: [P('Schüler*in · [Schule, Klasse]', { style: 'BauchZeile' })] }),
      cell(CW - cm(11.5), [empty()]),
    ] }),
  ],
});

const q = [cm(4.4), cm(3.6), cm(3.9), CW - cm(11.9)];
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
  gap(1.3),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
  P('um ein Ferialpraktikum im ORF-Landesstudio Oberösterreich', { style: 'Untertitel' }),
  P('[Juli – August 2027] · [Bereich, z. B. Redaktion] · [Ref.-Nr.]', { style: 'Sendezeit' }),
  gap(1.0),
  screen,
  gap(1.0),
  bauch,
  gap(1.0),
  kontakt,
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.7) } }),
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
      ...ADDR.map((l) => P(l, { style: 'Anschrift' })),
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

// ---------- Seite 3: Lebenslauf als Programmübersicht ----------
const L = cm(4.3), R = TW - L;
const b = (t) => new TextRun({ text: t, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  new TableCell({ width: { size: L, type: WidthType.DXA }, borders: cNoB, margins: { left: cm(0.25), right: 0, top: 0, bottom: 0 }, children: [P(left, { style: 'LLLinks' })] }),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
const spacer = (h) => new TableRow({ height: { value: cm(h), rule: HeightRule.EXACT }, children: [cell(TW, [tiny()], { columnSpan: 2 })] });
// Rubrik als „Sendungsbalken“: rote Fläche mit weißer Schrift
const rubrik = (t, first) => [...(first ? [] : [spacer(0.3)]), new TableRow({ cantSplit: true, children: [
  new TableCell({ columnSpan: 2, width: { size: TW, type: WidthType.DXA }, borders: cNoB, shading: fill(RED), verticalAlign: VerticalAlign.CENTER,
    margins: { left: cm(0.25), right: cm(0.25), top: cm(0.08), bottom: cm(0.08) },
    children: [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] })] }),
] }), spacer(0.15)];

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
    row('[MM/JJJJ–MM/JJJJ]', [[b('[Mittelschule / AHS-Unterstufe, Ort]')]]),
    row('[MM/JJJJ–MM/JJJJ]', [[b('[Volksschule, Ort]')]]),
    ...rubrik('Praktische Erfahrungen'),
    row('[MM/JJJJ–MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[Projekt, z. B. Schul-Podcast / Ehrenamt]')], '[Aufgabe, Verantwortung]']),
    ...rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Video-/Audioschnitt, Kamera, Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    ...rubrik('Engagement und Interessen'),
    row('Vereine', ['[Verein, Funktion, seit JJJJ]']),
    row('Sport und Hobbys', ['[Sport, Hobbys mit Bezug zur Stelle, z. B. Film, Musik]']),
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
  P('Programmübersicht · [Vorname Nachname]', { style: 'Sendezeit', spacing: { after: cm(0.4) } }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const sq = cm(0.9);
const hdr = () => new Header({ children: [new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [sq, cm(0.3), TW - sq - cm(0.3)], borders: noB,
  rows: [new TableRow({ height: { value: cm(0.38), rule: HeightRule.EXACT }, children: [
    cell(sq, [tiny()], { shading: fill(RED) }), cell(cm(0.3), [tiny()]),
    cell(TW - sq - cm(0.3), [new Paragraph({ style: 'Kopf', children: [new TextRun({ text: 'Bewerbung · Ferialpraktikum', bold: true, color: BLK }), new TextRun('\t[Vorname Nachname]')] })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
}), tiny()] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [
  new TextRun('[Telefonnummer] · [E-Mail-Adresse]\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun('/3'),
] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – ORF-Landesstudio Oberösterreich', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.6), bottom: cm(1.4), left: ML, right: MR, header: cm(0.8), footer: cm(0.8) }),
      headers: { default: new Header({ children: [empty()] }) }, footers: { default: new Footer({ children: [empty()] }) }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_ORF_OOE.docx', buf));

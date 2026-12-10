// Bewerbungsmappe Gutenberg (Druckerei) – „Bleisatz / Holzlettern“ (A4, 3 Seiten)
// Gestaltungsidee: Wie im Website-Bild liegen Holzlettern verstreut um das Bewerbungsfoto (links rot, rechts petrol, teils spiegelverkehrt
// wie echte Drucklettern). Der Titel „BEWERBUNG“ ist als Reihe gesetzter Letternblöcke im Farbverlauf Rot → Petrol aufgebaut
// (jeder Buchstabe bleibt bearbeitbarer Text). Untertitel in gesperrten Versalien wie der Website-Slogan.
// Lebenslauf: jede Rubrik beginnt mit einer Holzletter ihres Anfangsbuchstabens.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const RED = 'BA2F2F';    // Leitfarbe (aus Logo gemessen)
const TEAL = '8AACAE';   // Zweitfarbe (aus Logo gemessen)
const GREY = '3A3938';   // Logoschrift
const TXT2 = '6A6866';
const HEAD = 'Arial';
const BODY = 'Calibri';
const PAGE_W = 11906, PAGE_H = 16838;
const ADR = ['Gutenberg-Werbering GmbH', 'z. H. [Personalchef*in / Ansprechperson]', 'Anastasius-Grün-Straße 6', '4020 Linz'];

// Farbverlauf Rot → Petrol (wie gen.py)
const h2r = (h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
const r2h = (c) => c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (a, b, t) => r2h(h2r(a).map((v, i) => v + (h2r(b)[i] - v) * t));
const grad = (t) => (t < 0.5 ? mix(RED, '7A6672', t / 0.5) : mix('7A6672', '5E8A8D', (t - 0.5) / 0.5));   // fließend Rot → Grauviolett → Petrol (für weiße Schrift etwas abgedunkelt)
const shade = (h, f) => r2h(h2r(h).map((v) => v * (1 - f)));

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
    title: { run: { font: HEAD, size: 60, bold: true, color: 'FFFFFF' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 } } },
    heading1: { run: { font: HEAD, size: 48, bold: true, color: RED }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 22, bold: true, color: RED, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, border: { bottom: line(4, 'DDDBD8') } } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bildabsatz', basedOn: 'Normal', run: { size: 2 } },
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: RED, allCaps: true, characterSpacing: 60 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Slogan', name: 'Deckblatt Untertitel (gesperrt)', basedOn: 'Normal', run: { font: HEAD, size: 21, color: GREY, allCaps: true, characterSpacing: 70 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 40 } } },
    { id: 'Eckdaten', name: 'Deckblatt Eckdaten', basedOn: 'Normal', run: { font: HEAD, size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.35) } } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 50, bold: true, color: GREY }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 120 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 20, color: GREY }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 40 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 15, color: TXT2, allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: TXT2, allCaps: true, characterSpacing: 30 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { border: { top: line(6, GREY) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const CM_ = cm(2.0), TW1 = PAGE_W - 2 * CM_;                       // 17 cm
// Logo 332 × 98 px (Rand beschnitten, fast-weißer Hintergrund auf Weiß gesetzt), 5,4 cm breit
const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [cm(8), TW1 - cm(8)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(8), [new Paragraph({ children: [img('logo.png', 5.4, 5.4 * 98 / 332, 'Logo Gutenberg')] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(TW1 - cm(8), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Titel als gesetzte Letternblöcke im Verlauf Rot → Petrol
const WORD = 'BEWERBUNG'.split('');
const LW = cm(1.55), LG = cm(0.14), n = WORD.length, satzW = n * LW + (n - 1) * LG;
const cols = []; WORD.forEach((_, i) => { cols.push(LW); if (i < n - 1) cols.push(LG); });
const satzCells = [];
WORD.forEach((ch, i) => {
  const c = grad(i / (n - 1));
  satzCells.push(new TableCell({ width: { size: LW, type: WidthType.DXA }, shading: fill(c), verticalAlign: VerticalAlign.CENTER,
    borders: { top: NONE, left: NONE, right: NONE, bottom: line(36, shade(c, 0.35)) }, margins: zero,
    children: [new Paragraph({ heading: i === 0 ? HeadingLevel.TITLE : undefined, style: i === 0 ? undefined : 'Title', children: [new TextRun(ch)] })] }));
  if (i < n - 1) satzCells.push(cell(LG, [empty()]));
});
const satz = new Table({ width: { size: satzW, type: WidthType.DXA }, columnWidths: cols, alignment: AlignmentType.CENTER, borders: noB,
  rows: [new TableRow({ height: { value: cm(2.0), rule: HeightRule.EXACT }, cantSplit: true, children: satzCells })] });

const sep = (c) => new TextRun({ text: '   ■   ', color: c, size: 12 });
const eckdaten = P([new TextRun({ text: 'Zeitraum ', bold: true }), new TextRun('[Juli – August 2027]'), sep(RED),
  new TextRun({ text: 'Bereich ', bold: true }), new TextRun('[z. B. Druckvorstufe]'), sep(TEAL),
  new TextRun({ text: 'Ref.-Nr. ', bold: true }), new TextRun('[falls vorhanden]')], { style: 'Eckdaten' });

// Foto zwischen verstreuten Holzlettern
const FW = cm(4.5), sideW = (TW1 - FW) / 2;
const setzkasten = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [sideW, FW, sideW], borders: noB,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('type_left.png', 6.1, 5.9, 'Holzlettern links')] })], { verticalAlign: VerticalAlign.CENTER }),
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F7F6F5'),
      borders: { top: line(18, GREY), bottom: line(18, GREY), left: line(30, RED), right: line(30, TEAL) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
    cell(sideW, [new Paragraph({ style: 'Bild', alignment: AlignmentType.LEFT, children: [img('type_right.png', 6.1, 5.9, 'Holzlettern rechts')] })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

const cover = [
  kopf,
  gap(2.4),
  satz,
  gap(0.45),
  P('um ein Ferialpraktikum bei Gutenberg', { style: 'Slogan' }),
  eckdaten,
  gap(2.1),
  setzkasten,
  gap(2.1),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  new Paragraph({ style: 'Bild', alignment: AlignmentType.CENTER, spacing: { after: 180 }, children: [img('grad_cv.png', 3.0, 0.08, 'Farbverlaufslinie')] }),
  P('[Straße Hausnummer]  ·  [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer]  ·  [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.5) } }),
];

const baseBar = new Paragraph({ style: 'Bild', indent: { left: -CM_, right: -CM_ }, children: [img('grad_bar.png', 21.0, 0.35, 'Farbverlauf Rot–Petrol')] });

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
const rubrik = (t) => { const k = rn; rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 220, after: 80 }, children: [img(`rub_${k}.png`, 0.46, 0.6, 'Holzletter'), new TextRun('  ' + t)] })], { columnSpan: 2 }),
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
    row('[seit JJJJ]', [[b('[z. B. Schülerzeitung, Plakat- oder Grafikprojekt]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Grafik/Layout, z. B. Canva, InDesign, Photoshop]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Vereine', ['[Verein, Funktion, seit JJJJ]']),
    row('Interessen', ['[z. B. Fotografie, Zeichnen, Typografie]']),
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
  new Paragraph({ style: 'Bild', spacing: { after: 240 }, children: [img('grad_cv.png', 4.0, 0.1, 'Farbverlaufslinie')] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Bild', alignment: AlignmentType.RIGHT, children: [img('type_head.png', 2.6, 2.6 * 149 / 399, 'Holzlettern G U T')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Bild', spacing: { after: 80 }, children: [img('grad_line.png', 16.5, 0.05, 'Farbverlaufslinie')] }),
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Vorname Nachname]  ·  Bewerbung Gutenberg\tSeite '), new TextRun({ children: [PageNumber.CURRENT] })] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Gutenberg', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.5), bottom: cm(1.3), left: CM_, right: CM_, header: 0, footer: 0 }),
      footers: { default: new Footer({ children: [baseBar] }) }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.9), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Gutenberg.docx', buf));

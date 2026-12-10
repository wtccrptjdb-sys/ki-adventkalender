// Bewerbungsmappe ANDRITZ – professionell, modern, umweltbewusst (A4, 3 Seiten)
// Stil der Website: großes Luftbild (Wald mit geschwungener Straße) mit kleiner, gesperrter Kennzeile
// und großer weißer Überschrift; darunter ein dunkelblaues Panel mit hellblauen Auswahlfeldern und
// einem weiß umrandeten Feld. Geometrische Groteskschrift, Blau als Hauptfarbe, Grün nur im Bild.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const emu = (v) => Math.round(v * 360000);
const BLUE = '3E6CAB';    // Leitfarbe (Logo, gemessen)
const NAVY = '203A6C';    // Zweitfarbe (Panel der Website, gemessen)
const GREY = '5F6B7A';
const PALE = 'C8D6EA';
const HEAD = 'Century Gothic';
const BODY = 'Calibri';
const PAGE_W = 11906, PAGE_H = 16838;
const ADR = ['ANDRITZ AG', 'z. H. [Ansprechperson / HR]', 'Stattegger Straße 18', '8045 Graz'];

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
const img = (file, wcm, hcm, name, extra = {}) => new ImageRun({ type: file.endsWith('.jpg') ? 'jpg' : 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name }, ...extra });
const floatPage = (x, y) => ({ floating: {
  horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: emu(x) },
  verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: emu(y) },
  wrap: { type: TextWrappingType.NONE }, behindDocument: true, allowOverlap: true } });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 96, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 140 }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 52, bold: true, color: NAVY }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 26, bold: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 0 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bild', basedOn: 'Normal', run: { size: 2 }, paragraph: { spacing: { line: 20, lineRule: 'exact' } } },
    { id: 'Kennzeile', name: 'Kennzeile', basedOn: 'Normal', run: { font: HEAD, size: 18, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 40 }, paragraph: { spacing: { after: 200 } } },
    { id: 'KennzeileBlau', name: 'Kennzeile blau', basedOn: 'Kennzeile', run: { color: BLUE }, paragraph: { spacing: { after: 60 } } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: BODY, size: 28, color: 'FFFFFF' } },
    { id: 'FeldLabel', name: 'Feld Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 13, bold: true, color: PALE, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { after: 30 } } },
    { id: 'FeldWert', name: 'Feld Wert', basedOn: 'Normal', run: { font: BODY, size: 19, bold: true, color: 'FFFFFF' } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 17, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 44, bold: true, color: NAVY }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 100 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 21, color: '333333' }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 15, bold: true, color: BLUE, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.4) } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: GREY }, paragraph: { spacing: { line: cm(0.32), lineRule: 'exact' } } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 }, paragraph: { spacing: { line: cm(0.45), lineRule: 'exact' } } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 }, paragraph: { spacing: { line: 276, lineRule: 'exact' } } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 19 }, paragraph: { spacing: { line: 264, lineRule: 'exact' }, tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: BLUE } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, bold: true, color: BLUE, allCaps: true, characterSpacing: 40 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: GREY, allCaps: true, characterSpacing: 30 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { font: HEAD, size: 13, color: GREY, allCaps: true, characterSpacing: 30 }, paragraph: { border: { top: line(6, NAVY) } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const MAR = cm(2.0), TW1 = PAGE_W - 2 * MAR;          // 17 cm
const HERO_Y = 2.4, HERO_H = 12.5;
const LOGO_W = 4.2, LOGO_H = LOGO_W * 48 / 229;       // Original 258 × 67 px, nur Weißrand beschnitten

// weißer Kopf wie die Navigationsleiste der Website: Logo links, Kennzeile rechts
const kopf = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [cm(6), TW1 - cm(6)], borders: noB,
  rows: [new TableRow({ height: { value: cm(1.5), rule: HeightRule.EXACT }, children: [
    cell(cm(6), [new Paragraph({ children: [img('logo.png', LOGO_W, LOGO_H, 'Logo ANDRITZ')] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(TW1 - cm(6), [P('Bewerbungsunterlagen 2027', { style: 'KennzeileBlau', alignment: AlignmentType.RIGHT, spacing: { after: 0 } })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Titelbild randabfallend, schwebend hinter dem Text
const hero = new Paragraph({ style: 'Bild', children: [img('hero.jpg', 21.0, HERO_H, 'Luftbild Wald mit Straße', floatPage(0, HERO_Y))] });

// Panel wie auf der Website: dunkelblaue Fläche, hellblaue „Auswahlfelder“ mit Pfeil, weiß umrandetes Feld
const PADX = cm(0.7), GAPF = cm(0.3), CHEV = cm(0.6);
const FW_ = Math.floor((TW1 - 2 * PADX - 3 * GAPF) / 4);
const feld = (label, wert) => [
  cell(FW_ - CHEV, [P(label, { style: 'FeldLabel' }), P(wert, { style: 'FeldWert' })], { shading: fill(BLUE), verticalAlign: VerticalAlign.CENTER, margins: { top: cm(0.15), bottom: cm(0.15), left: cm(0.3), right: cm(0.1) } }),
  cell(CHEV, [new Paragraph({ alignment: AlignmentType.CENTER, children: [img('chevron.png', 0.35, 0.35, 'Pfeil')] })], { shading: fill(BLUE), verticalAlign: VerticalAlign.CENTER, borders: { ...cNoB, left: line(4, '35609D') } }),
];
const sp = () => cell(GAPF, [empty()]);
const lastW = TW1 - 2 * PADX - 3 * GAPF - 3 * FW_;
const felder = new Table({
  width: { size: TW1 - 2 * PADX, type: WidthType.DXA }, borders: noB,
  columnWidths: [FW_ - CHEV, CHEV, GAPF, FW_ - CHEV, CHEV, GAPF, FW_ - CHEV, CHEV, GAPF, lastW],
  rows: [new TableRow({ height: { value: cm(1.45), rule: HeightRule.EXACT }, children: [
    ...feld('Zeitraum', '[Juli – Aug. 2027]'), sp(),
    ...feld('Bereich', '[z. B. Technik]'), sp(),
    ...feld('Standort', '[z. B. Graz]'), sp(),
    cell(lastW, [P('Ref.-Nr.', { style: 'FeldLabel', alignment: AlignmentType.CENTER }), P('[falls vorhanden]', { style: 'FeldWert', alignment: AlignmentType.CENTER })],
      { verticalAlign: VerticalAlign.CENTER, borders: { top: line(12, 'FFFFFF'), bottom: line(12, 'FFFFFF'), left: line(12, 'FFFFFF'), right: line(12, 'FFFFFF') } }),
  ] })],
});
const panel = new Table({
  width: { size: TW1, type: WidthType.DXA }, columnWidths: [TW1], borders: noB,
  rows: [new TableRow({ cantSplit: true, children: [
    cell(TW1, [felder], { shading: fill(NAVY), margins: { top: cm(0.7), bottom: cm(0.7), left: PADX, right: PADX } }),
  ] })],
});

const FW = cm(4.5);
const foto = new Table({
  width: { size: FW, type: WidthType.DXA }, columnWidths: [FW], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F1F4F9'),
      borders: { top: line(6, BLUE), left: line(6, BLUE), right: line(6, BLUE), bottom: line(6, BLUE) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const cover = [
  hero,
  kopf,
  gap(2.6),
  P('ANDRITZ · Ferialpraktikum', { style: 'Kennzeile' }),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
  P('um ein Ferialpraktikum bei ANDRITZ –', { style: 'Untertitel' }),
  P('Technik, die Zukunft nachhaltig gestaltet.', { style: 'Untertitel' }),
  gap(1.55),
  panel,
  gap(2.0),
  foto,
  gap(1.1),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  P('[Straße Hausnummer] · [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
];
const barFooter = () => new Paragraph({ style: 'Bild', children: [img('bar.png', 21.0, 0.4, 'Leiste', floatPage(0, 29.7 - 0.4))] });
const coverFooter = new Footer({ children: [barFooter()] });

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
// Rubrik wie auf der Website: kleine gesperrte Nummer über der Überschrift, feine blaue Linie
let rn = 0;
const rubrik = (t) => { rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [
    P(String(rn).padStart(2, '0'), { style: 'KennzeileBlau', spacing: { before: rn === 1 ? 0 : 220, after: 0 } }),
    new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { after: 110 }, border: { bottom: line(4, PALE) }, children: [new TextRun(t)] }),
  ], { columnSpan: 2 }),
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
    row('[seit MM/JJJJ]', [[b('[Schule, Ort]')], '[Schwerpunkt/Zweig, z. B. Maschinenbau, Elektrotechnik]', 'Erwarteter Abschluss: [z. B. Reife- und Diplomprüfung, JJJJ]']),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Mittelschule / AHS-Unterstufe, Ort]')]]),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Volksschule, Ort]')]]),
    rubrik('Praktische Erfahrungen'),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialpraxis, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage / Projekt, Unternehmen, Ort]')], '[Einblick in …]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. MS Office, CAD (Inventor/SolidWorks), Programmierung]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Engagement', ['[Verein, Funktion, seit JJJJ]']),
    row('Interessen', ['[z. B. Technik, erneuerbare Energie, Umwelt, Sport]']),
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
  P('Bewerbung · Ferialpraktikum', { style: 'KennzeileBlau' }),
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }),
  cv, gap(0.3), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3: schmaler Waldstreifen oben, Navy-Leiste unten ----------
const hdr = () => new Header({ children: [
  new Paragraph({ style: 'Bild', children: [img('forest_strip.jpg', 21.0, 0.8, 'Waldstreifen', floatPage(0, 0))] }),
  new Paragraph({ style: 'Kopf', children: [new TextRun('Bewerbung um ein Ferialpraktikum'), new TextRun({ text: '\t[Vorname Nachname]', color: GREY })] }),
] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Fuss', children: [new TextRun('ANDRITZ'), new TextRun('\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] }),
  barFooter(),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – ANDRITZ', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(0.45), bottom: cm(1.4), left: MAR, right: MAR, header: cm(0.3), footer: cm(0.3) }), footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.5), footer: cm(1.2) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.8), bottom: cm(2.4), left: LM, right: RM, header: cm(1.5), footer: cm(1.2) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_ANDRITZ.docx', buf));

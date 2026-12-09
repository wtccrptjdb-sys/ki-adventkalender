// Bewerbungsmappe Kepler Universitätsklinikum – Ferialpraktikum (A4, 3 Seiten)
// Gestaltung nach Vorlage (Screenshot): hellgraues Titelband, kurze rote Linie, Doppelrahmen-Foto,
// zweifarbiger Abschlussbalken (Rot/Grau) wie die Flächen im Logo
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const DATA = JSON.parse(fs.readFileSync('data.json', 'utf8'));

const cm = (v) => Math.round(v * 566.929);
const RED = 'D93830';    // Leitfarbe (aus Logo gemessen)
const GREY = 'BCBDBF';   // Zweitfarbe (aus Logo gemessen)
const LOGO_BG = 'FAFAFA';// Hintergrund der Logodatei (exakt) – Fläche dahinter in genau dieser Farbe
const BAND = 'F0F0F0';   // hellgraues Titelband
const INK = '3A3A3C';
const TXT2 = '666669';   // Schriftgrau aus dem Logo
const HEAD = 'Calibri Light';
const BODY = 'Calibri';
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
const shortRed = (total, w = 1.5, after = 0) => new Paragraph({ indent: { right: total - cm(w) }, spacing: { after, line: 20, lineRule: 'exact' }, border: { top: line(24, RED) }, children: [] });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 100, color: INK }, paragraph: { spacing: { before: 0, after: 160, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 52, color: INK }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
    heading2: { run: { font: BODY, size: 22, bold: true, color: RED }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, border: { bottom: line(4, GREY) } } },
  },
  paragraphStyles: [
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { size: 28, color: INK }, paragraph: { spacing: { before: 260, after: 200 } } },
    { id: 'Info', name: 'Deckblatt Info', basedOn: 'Normal', run: { size: 20, color: TXT2 } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { size: 46, bold: true, color: INK }, paragraph: { spacing: { after: 160 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 21, color: TXT2 }, paragraph: { spacing: { after: 80 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { spacing: { before: 120 } } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }] } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], spacing: { before: 80 } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { border: { top: line(6, INK) } } },
  ],
};

// Zweifarbiger Balken (Rot lang, Grau kurz) – auf dem Deckblatt randabfallend, sonst im Satzspiegel
const twoTone = (total, indent, h, greyW) => new Table({
  width: { size: total, type: WidthType.DXA }, columnWidths: [total - greyW - cm(0.15), cm(0.15), greyW], indent: { size: indent, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ height: { value: h, rule: HeightRule.EXACT }, children: [
    cell(total - greyW - cm(0.15), [tiny()], { shading: fill(RED) }), cell(cm(0.15), [tiny()]), cell(greyW, [tiny()], { shading: fill(GREY) }),
  ] })],
});

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 648 × 242 px, Hintergrund #FAFAFA
const logoW = Math.round(5.6 / 2.54 * 96), logoH = Math.round(logoW * 242 / 648);

const full = (fillColor, children, margins) => new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ children: [new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, borders: cNoB, shading: fill(fillColor), margins, children })] })],
});

// Zone 1a: Logo auf Fläche in Logo-Hintergrundfarbe
const logoStrip = full(LOGO_BG, [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo Kepler Universitätsklinikum', description: 'Logo Kepler Universitätsklinikum' } })] })],
  { left: ML, right: MR, top: cm(1.2), bottom: cm(0.8) });

// Zone 1b: hellgraues Titelband
const lbl = (t) => new TextRun({ text: `${t} `, bold: true, color: RED });
const band = full(BAND, [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
  shortRed(CW, 1.6),
  P(`um ein ${DATA.stelle} am Kepler Universitätsklinikum Linz`, { style: 'Untertitel' }),
  new Paragraph({ style: 'Info', children: [lbl('Zeitraum'), new TextRun('[Juli – August 2027]      '), lbl('Bereich'), new TextRun(DATA.bereich)] }),
  new Paragraph({ style: 'Info', spacing: { before: 60 }, children: [lbl('Ref.-Nr.'), new TextRun(DATA.ref)] }),
], { left: ML, right: MR, top: cm(1.1), bottom: cm(1.1) });

// Zone 2: Foto mit Doppelrahmen (äußerer heller Rahmen, innerer Rahmen)
const fotoIn = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F2F2F2'),
      borders: { top: line(6, GREY), left: line(6, GREY), right: line(6, GREY), bottom: line(6, GREY) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});
const FO = cm(4.5) + cm(0.5);
const foto = new Table({
  width: { size: FO, type: WidthType.DXA }, columnWidths: [FO], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ children: [new TableCell({ width: { size: FO, type: WidthType.DXA }, margins: { left: cm(0.25), right: cm(0.25), top: cm(0.25), bottom: cm(0.25) },
    borders: { top: line(4, 'DDDDDD'), left: line(4, 'DDDDDD'), right: line(4, 'DDDDDD'), bottom: line(4, 'DDDDDD') }, children: [fotoIn, tiny()] })] })],
});

const half = CW / 2;
const kontakt = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [half, half], borders: noB,
  rows: [new TableRow({ children: [
    cell(half, [P('[Straße Hausnummer]', { style: 'Kontakt' }), P('[PLZ Ort]', { style: 'Kontakt' })]),
    cell(half, [P('[Telefonnummer]', { style: 'Kontakt' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })]),
  ] })],
});

const cover = [
  logoStrip,
  band,
  gap(1.8),
  foto,
  gap(1.8),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  kontakt,
  new Paragraph({ spacing: { before: 160, line: 20, lineRule: 'exact' }, border: { top: line(4, GREY) }, children: [] }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
];
const coverFooter = new Footer({ children: [twoTone(PAGE_W, -ML, cm(0.5), cm(8.0)), tiny()] });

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
      ...DATA.lines.map((l) => P(l, { style: 'Anschrift' })),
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
  P(`Bewerbung um ein ${DATA.stelle} [im Bereich …]`, { style: 'Betreff' }),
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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Einrichtung, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[Ehrenamt, z. B. Rotes Kreuz / Jugendgruppe]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Weitere Software]']),
    row('Weitere', ['[z. B. Erste-Hilfe-Kurs (JJJJ)]']),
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
  shortRed(TW, 1.6, 120),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [new TextRun({ text: 'Bewerbung · Ferialpraktikum', bold: true, color: INK }), new TextRun('\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [
  twoTone(TW, 0, cm(0.12), cm(3.5)),
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Telefonnummer] · [E-Mail-Adresse]\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] }),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Kepler Universitätsklinikum', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: 0, bottom: cm(1.6), left: ML, right: MR, header: 0, footer: 0 }),
      headers: { default: new Header({ children: [tiny()] }) }, footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(0.9) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(0.9) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_Kepler_Uniklinikum.docx', buf));

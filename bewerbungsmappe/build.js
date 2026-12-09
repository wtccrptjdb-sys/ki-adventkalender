const fs = require('fs');
const d = require('docx');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, PageBreak,
  PageBorderDisplay, PageBorderOffsetFrom, PageBorderZOrder, HeadingLevel, SectionType,
} = d;

const cm = (v) => Math.round(v * 566.929);
const RED = 'D82F21';     // Leitfarbe (aus Logo gemessen)
const DARK = '231E22';    // Zweitfarbe (Schriftzug im Logo)
const GREY = '6E6A6D';
const SERIF = 'Georgia';
const SANS = 'Calibri';
const PAGE_W = 11906;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cellNoBorders = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zeroMargins = { top: 0, bottom: 0, left: 0, right: 0 };

const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });

// ---------- Styles ----------
const styles = {
  default: {
    document: { run: { font: SANS, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: SERIF, size: 88, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 80, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: SERIF, size: 48, color: RED, bold: false }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
    heading2: { run: { font: SANS, size: 22, bold: true, color: RED, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 200, after: 60 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RED, space: 2 } } } },
  },
  paragraphStyles: [
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { size: 27, color: 'FFFFFF' }, paragraph: { spacing: { after: 80 } } },
    { id: 'DeckblattZeile', name: 'Deckblatt Zeitraum', basedOn: 'Normal', run: { size: 21, bold: true, color: 'FFFFFF', characterSpacing: 10 } },
    { id: 'Rubrikklein', name: 'Kopfzeile Kennung', basedOn: 'Normal', run: { size: 17, bold: true, color: DARK, allCaps: true, characterSpacing: 30 } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: SERIF, size: 56, color: DARK }, paragraph: { spacing: { after: 100 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: DARK }, paragraph: { spacing: { after: 60 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 19, color: GREY } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: GREY } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { size: 16, color: GREY }, paragraph: { alignment: AlignmentType.RIGHT, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: RED, space: 4 } } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { size: 16, color: GREY }, paragraph: { alignment: AlignmentType.CENTER, border: { top: { style: BorderStyle.SINGLE, size: 12, color: RED, space: 4 } } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 21, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 17, color: GREY }, paragraph: { border: { top: { style: BorderStyle.SINGLE, size: 6, color: DARK, space: 2 } } } },
  ],
};

// ---------- Seite 1: Deckblatt ----------
const logo = fs.readFileSync('logo.png');
const LOGO_W_CM = 6.6;
const logoW = Math.round(LOGO_W_CM / 2.54 * 96);           // px @96 dpi
const logoH = Math.round(logoW * 252 / 1147);              // Seitenverhältnis exakt beibehalten

const coverML = cm(2.5), coverMR = cm(2.5);
const coverTW = PAGE_W - coverML - coverMR;

const logoRow = new Table({
  width: { size: coverTW, type: WidthType.DXA }, columnWidths: [cm(9), coverTW - cm(9)], borders: noBorders,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: cm(9), type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { title: 'Logo Bank Austria', description: 'Logo Bank Austria', name: 'Logo' } })] })] }),
    new TableCell({ width: { size: coverTW - cm(9), type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({ style: 'Rubrikklein', alignment: AlignmentType.RIGHT, children: [new TextRun('Ferialpraktikum')] })] }),
  ] })],
});

const band = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], indent: { size: -coverML, type: WidthType.DXA }, borders: noBorders,
  rows: [new TableRow({ height: { value: cm(5.6), rule: HeightRule.ATLEAST }, children: [
    new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, borders: cellNoBorders, verticalAlign: VerticalAlign.CENTER,
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: RED },
      margins: { left: coverML, right: coverMR, top: cm(0.6), bottom: cm(0.6) },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('um ein Ferialpraktikum bei der UniCredit Bank Austria AG', { style: 'Untertitel' }),
        P('[Juli – August 2027] · [Bereich, z. B. Filiale und Kundenservice] · [Ref.-Nr., falls vorhanden]', { style: 'DeckblattZeile' }),
      ] }),
  ] })],
});

// Fotoplatzhalter 4,5 × 6 cm, zentriert
const fotoGrey = { style: BorderStyle.SINGLE, size: 6, color: 'BFBFBF' };
const fotoRed = { style: BorderStyle.SINGLE, size: 36, color: RED };
const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      borders: { top: fotoGrey, left: fotoGrey, bottom: fotoRed, right: fotoRed },
      shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const half = coverTW / 2;
const kontakt = new Table({
  width: { size: coverTW, type: WidthType.DXA }, columnWidths: [half, half], borders: noBorders,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: half, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins,
      children: [P('[Straße Hausnummer]', { style: 'Kontakt' }), P('[PLZ Ort]', { style: 'Kontakt' })] }),
    new TableCell({ width: { size: half, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins,
      children: [P('[Telefonnummer]', { style: 'Kontakt' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })] }),
  ] })],
});

const cover = [
  logoRow,
  new Paragraph({ spacing: { after: cm(0.5) }, children: [] }),
  band,
  new Paragraph({ spacing: { before: cm(2.6) }, children: [] }),
  foto,
  new Paragraph({ spacing: { before: cm(2.8) }, children: [] }),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  new Paragraph({ indent: { right: coverTW - cm(1.6) }, spacing: { after: cm(0.35) }, border: { top: { style: BorderStyle.SINGLE, size: 18, color: RED, space: 1 } }, children: [] }),
  kontakt,
  new Paragraph({ spacing: { before: cm(0.3), after: cm(0.25) }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D9D9D9', space: 1 } }, children: [] }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
];

// ---------- Seite 2: Bewerbungsschreiben (ÖNORM A 1080) ----------
const LM = cm(2.5), RM = cm(2.0);
const TW = PAGE_W - LM - RM;                      // 16,5 cm
const cL = cm(8.5), cR = cm(6.5), cG = TW - cL - cR;   // rechte Spalte beginnt bei 2,5 + 8,5 + 1,5 = 12,5 cm

const kopfLetter = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [cL, cG, cR], borders: noBorders,
  rows: [new TableRow({ height: { value: cm(6.5), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cL, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, children: [
      P('[Vorname Nachname] | [Straße Hausnummer] | [PLZ Ort]', { style: 'Kurzabsender' }),                // 4,5 cm
      new Paragraph({ style: 'Vermerk', spacing: { before: cm(0.68) }, children: [new TextRun('Per E-Mail')] }), // 5,5 cm
      empty('Anschrift'),
      P('UniCredit Bank Austria AG', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Rothschildplatz 1', { style: 'Anschrift' }),
      P('1020 Wien', { style: 'Anschrift' }),
    ] }),
    new TableCell({ width: { size: cG, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, children: [empty()] }),
    new TableCell({ width: { size: cR, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, children: [
      new Paragraph({ style: 'Bezugszeichen', spacing: { before: cm(0.5) }, children: [new TextRun('Ihre Anzeige vom:\t[TT.MM.JJJJ]')] }), // 5,0 cm
      empty('Bezugszeichen'),
      P('Name:\t[Vorname Nachname]', { style: 'Bezugszeichen' }),
      P('Telefon:\t[Telefonnummer]', { style: 'Bezugszeichen' }),
      P('E-Mail:\t[E-Mail-Adresse]', { style: 'Bezugszeichen' }),
      empty('Bezugszeichen'),
      P('Datum:\t[TT.MM.JJJJ]', { style: 'Bezugszeichen' }),
    ] }),
  ] })],
});

const letter = [
  kopfLetter,                                                     // endet exakt bei 4,5 + 6,5 = 11,0 cm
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
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  new TableCell({ width: { size: L, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, children: [P(left, { style: 'LLLinks' })] }),
  new TableCell({ width: { size: R, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins,
    children: rights.map((r) => Array.isArray(r) ? P(r, { style: 'LLRechts' }) : P(r, { style: 'LLRechts' })) }),
] });
const rubrik = (t) => new TableRow({ cantSplit: true, children: [
  new TableCell({ columnSpan: 2, width: { size: TW, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins,
    children: [new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] })] }),
] });
const b = (t) => new TextRun({ text: t, bold: true });
const t = (s) => new TextRun(s);

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, R], borders: noBorders,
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
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben, z. B. Kundenkontakt, Kassa, Ablage]']),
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
  width: { size: TW, type: WidthType.DXA }, columnWidths: [TW - sigW, sigW], borders: noBorders,
  rows: [new TableRow({ height: { value: cm(1.3), rule: HeightRule.ATLEAST }, children: [
    new TableCell({ width: { size: TW - sigW, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, verticalAlign: VerticalAlign.BOTTOM,
      children: [P('[Ort], [Datum]')] }),
    new TableCell({ width: { size: sigW, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins, verticalAlign: VerticalAlign.BOTTOM,
      children: [P('Unterschrift', { style: 'Unterschrift' })] }),
  ] })],
});

const cvPage = [
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }),
  cv,
  new Paragraph({ spacing: { before: cm(0.5) }, children: [] }),
  sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [P('Bewerbung · Ferialpraktikum · [Vorname Nachname]', { style: 'Kopf' })] });
const ftr = () => new Footer({ children: [P('[Vorname Nachname] · [Telefonnummer] · [E-Mail-Adresse]', { style: 'Fuss' })] });
const bar = () => new Table({ width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], indent: { size: -coverML, type: WidthType.DXA }, borders: noBorders,
  rows: [new TableRow({ height: { value: cm(0.32), rule: HeightRule.EXACT }, children: [new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, borders: cellNoBorders, margins: zeroMargins,
    shading: { type: ShadingType.CLEAR, color: 'auto', fill: RED }, children: [new Paragraph({ children: [new TextRun({ text: '', size: 2 })] })] })] })] });
const redBar = { style: BorderStyle.SINGLE, size: 72, color: RED, space: 0 };

const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – UniCredit Bank Austria AG', language: 'de-AT',
  styles,
  sections: [
    { properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: cm(1.9), bottom: cm(1.4), left: coverML, right: coverMR, header: 0, footer: 0 },
        } },
      headers: { default: new Header({ children: [bar()] }) }, footers: { default: new Footer({ children: [bar()] }) },
      children: cover },
    { properties: { type: SectionType.NEXT_PAGE, page: { size: { width: PAGE_W, height: 16838 }, margin: { top: cm(4.5), bottom: cm(2.0), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) } } },
      headers: { default: hdr() }, footers: { default: ftr() },
      children: letter },
    { properties: { type: SectionType.NEXT_PAGE, page: { size: { width: PAGE_W, height: 16838 }, margin: { top: cm(2.6), bottom: cm(2.0), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) } } },
      headers: { default: hdr() }, footers: { default: ftr() },
      children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync('Bewerbungsmappe_Bank_Austria.docx', buf); console.log('ok'); });

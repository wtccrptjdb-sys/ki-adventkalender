// Bewerbungsmappe OÖNachrichten – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: Zeitung – Titelseite mit Zeitungskopf, Eilmeldungs-Balken, Schlagzeile, Bildunterschrift, Spaltenlinien
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const BLUE = '4B7196';   // Leitfarbe (aus Logo gemessen)
const RED = 'C82C2D';    // Zweitfarbe (aus Logo gemessen)
const INK = '1A1A1A';
const TXT2 = '5A5A5A';
const HEAD = 'Arial Narrow';
const BODY = 'Georgia';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const zero = { top: 0, bottom: 0, left: 0, right: 0 };
const line = (sz, color, style = BorderStyle.SINGLE) => ({ style, size: sz, color });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: zero, children, ...extra });
// Zeitungs-Doppellinie (dick über dünn)
const rule = (extra = {}) => new Paragraph({ spacing: { line: 20, lineRule: 'exact' }, border: { top: line(12, INK, BorderStyle.THICK_THIN_SMALL_GAP) }, children: [], ...extra });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 21, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 112, bold: true, italics: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 56, bold: true, italics: true, color: BLUE }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 22, bold: true, color: BLUE, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 220, after: 80 }, keepNext: true, border: { top: line(18, INK) } } },
  },
  paragraphStyles: [
    { id: 'Datumszeile', name: 'Zeitung Datumszeile', basedOn: 'Normal', run: { font: HEAD, size: 17, color: TXT2, allCaps: true, characterSpacing: 20 } },
    { id: 'Spitzmarke', name: 'Spitzmarke', basedOn: 'Normal', run: { font: HEAD, size: 20, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Vorspann', name: 'Vorspann', basedOn: 'Normal', run: { size: 26, italics: true, color: INK }, paragraph: { spacing: { before: 200, after: 100 } } },
    { id: 'Infozeile', name: 'Infozeile', basedOn: 'Normal', run: { font: HEAD, size: 21, bold: true, color: RED } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { font: HEAD, size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Bildtext', name: 'Bildunterschrift', basedOn: 'Normal', run: { size: 16, italics: true, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 100 } } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 56, bold: true, italics: true, color: INK }, paragraph: { spacing: { after: 140 } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: RED, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 20, color: INK }, paragraph: { spacing: { after: 40 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 19, color: INK } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 14, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 19 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 21 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 18 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Brieftext', run: { size: 22, bold: true, color: BLUE } },
    { id: 'Brieftext', name: 'Brieftext', basedOn: 'Normal', run: { size: 22 } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 17, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 17 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 17, color: TXT2, allCaps: true, characterSpacing: 20 }, paragraph: { tabStops: [{ type: TabStopType.CENTER, position: cm(8.25) }, { type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: line(12, BLUE, BorderStyle.THICK_THIN_SMALL_GAP) } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 16, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER, border: { top: line(4, '999999') } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { font: HEAD, size: 20, color: TXT2 }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 20 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { font: HEAD, size: 16, color: TXT2 }, paragraph: { border: { top: line(6, INK) } } },
  ],
};

// ---------- Seite 1: Titelseite ----------
const ML = cm(2.0), MR = cm(2.0), CW = PAGE_W - ML - MR;   // 17,0 cm
const logo = fs.readFileSync('logo.png');                 // 1105 × 232 px (weißer Rand/Grauverlauf entfernt)
const logoW = Math.round(12.5 / 2.54 * 96), logoH = Math.round(logoW * 232 / 1105);

// Datumszeile über dem Zeitungskopf
const third = cm(6.5);
const dateline = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [third, CW - 2 * third, third], borders: noB,
  rows: [new TableRow({ children: [
    cell(third, [P('Ausgabe [Juli – August 2027]', { style: 'Datumszeile' })]),
    cell(CW - 2 * third, [P('Ferialpraktikum', { style: 'Datumszeile', alignment: AlignmentType.CENTER })]),
    cell(third, [P('[Ort]', { style: 'Datumszeile', alignment: AlignmentType.RIGHT })]),
  ] })],
});

const masthead = new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, after: 160 },
  children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo OÖNachrichten', description: 'Logo OÖNachrichten' } })] });

// Eilmeldungs-Balken: rote Spitzmarke + blaue Schlagzeilenfläche (randabfallend rechts)
const TAG = cm(3.2), BAR = CW + MR - TAG;
const banner = new Table({
  width: { size: CW + MR, type: WidthType.DXA }, columnWidths: [TAG, BAR], borders: noB,
  rows: [new TableRow({ height: { value: cm(3.6), rule: HeightRule.ATLEAST }, children: [
    new TableCell({ width: { size: TAG, type: WidthType.DXA }, borders: cNoB, shading: fill(RED), verticalAlign: VerticalAlign.CENTER, margins: { left: cm(0.2), right: cm(0.2), top: 0, bottom: 0 },
      children: [P('Aktuell', { style: 'Spitzmarke' })] }),
    new TableCell({ width: { size: BAR, type: WidthType.DXA }, borders: cNoB, shading: fill(BLUE), verticalAlign: VerticalAlign.CENTER, margins: { left: cm(0.6), right: MR, top: cm(0.3), bottom: cm(0.3) },
      children: [new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] })] }),
  ] })],
});

const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('EFEFEF'),
      borders: { top: line(6, INK), left: line(6, INK), right: line(6, INK), bottom: line(6, INK) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

// Kontakt in zwei Zeitungsspalten mit Spaltenlinie
const half = Math.round(CW / 2);
const kontakt = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [half, CW - half], borders: noB,
  rows: [new TableRow({ children: [
    cell(half, [P('Adresse', { style: 'Label' }), P('[Straße Hausnummer]', { style: 'Kontakt' }), P('[PLZ Ort]', { style: 'Kontakt' })],
      { borders: { top: NONE, bottom: NONE, left: NONE, right: line(4, '999999') } }),
    new TableCell({ width: { size: CW - half, type: WidthType.DXA }, borders: cNoB, margins: { left: cm(0.5), right: 0, top: 0, bottom: 0 },
      children: [P('Kontakt', { style: 'Label' }), P('[Telefonnummer]', { style: 'Kontakt' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })] }),
  ] })],
});

const cover = [
  dateline,
  rule({ spacing: { before: 80, line: 20, lineRule: 'exact' } }),
  masthead,
  rule(),
  gap(0.5),
  banner,
  P('um ein Ferialpraktikum bei den OÖNachrichten', { style: 'Vorspann' }),
  P('[Juli – August 2027] · [Ressort, z. B. Lokalredaktion, Online] · [Ref.-Nr., falls vorhanden]', { style: 'Infozeile' }),
  gap(1.5),
  foto,
  P('Im Bild: [Vorname Nachname], [Schule, Klasse]', { style: 'Bildtext' }),
  gap(1.3),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  kontakt,
  gap(0.5),
  rule(),
  P([new TextRun({ text: 'Anlagen: ', bold: true }), new TextRun('Bewerbungsschreiben · Lebenslauf · Zeugnis')], { style: 'Anlagen', spacing: { before: 100 } }),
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
      P('Wimmer Medien GmbH & Co. KG', { style: 'Anschrift' }),
      P('OÖNachrichten', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Promenade 23', { style: 'Anschrift' }),
      P('4010 Linz', { style: 'Anschrift' }),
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

// ---------- Seite 3: Lebenslauf (Ressort-Überschriften mit Zeitungslinie) ----------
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
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[Projekt, z. B. Schülerzeitung / Ehrenamt]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Bildbearbeitung, Social Media, Software]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Vereine', ['[Verein, Funktion, seit JJJJ]']),
    row('Sport und Hobbys', ['[Sport, Hobbys mit Bezug zur Stelle, z. B. Schreiben, Fotografie]']),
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

const cvPage = [
  new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }),
  new Paragraph({ spacing: { after: 160, line: 20, lineRule: 'exact' }, border: { top: line(12, INK, BorderStyle.THICK_THIN_SMALL_GAP) }, children: [] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [
  new TextRun('Bewerbung · Ferialpraktikum · [Vorname Nachname]\t\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }),
] })] });
const ftr = () => new Footer({ children: [P('[Telefonnummer] · [E-Mail-Adresse]', { style: 'Fuss' })] });
const coverFtr = new Footer({ children: [new Paragraph({ style: 'Fuss', children: [new TextRun('Seite 1 · Bewerbungsmappe [Vorname Nachname]')] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – OÖNachrichten', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.4), bottom: cm(1.8), left: ML, right: MR, header: cm(0.8), footer: cm(0.9) }),
      headers: { default: new Header({ children: [empty()] }) }, footers: { default: coverFtr }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_OOENachrichten.docx', buf));

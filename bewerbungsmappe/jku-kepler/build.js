// Bewerbungsmappe JKU – Version „Hochschule / Kepler“ im Stil des Logos (A4, 3 Seiten)
// Typografie wie das Logo: geometrische, fette Groteskschrift in Versalien, ausschließlich Schwarz und Grau.
// Gestaltungsidee: Das Deckblatt ist wie das Titelblatt einer wissenschaftlichen Arbeit gesetzt
// (zentrierte Serifenschrift, Kapitälchen, Doppellinie, „eingereicht von“).
// Das Bewerbungsfoto steht im Brennpunkt von Planetenbahnen (Keplersche Gesetze, inkl. „gleiche Flächen in gleichen Zeiten“).
// Im Hintergrund ein sehr blasser Schattenriss eines Gelehrten um 1600 (Halskrause, Spitzbart) als Anspielung auf Johannes Kepler.
// Lebenslauf mit römisch nummerierten Kapiteln wie in einer Abschlussarbeit.
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber, HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const px = (v) => Math.round(v / 2.54 * 96);
const emu = (v) => Math.round(v * 360000);
const INK = '1A1A18';    // Leitfarbe: Schwarz der Logoschrift (gemessen)
const GOLD = '8A8A87';   // Zweitfarbe: neutrales Grau (Logo ist rein schwarz)
const GREY = '6B6B68';
const HEAD = 'Century Gothic';
const BODY = 'Calibri';
const PAGE_W = 11906, PAGE_H = 16838;

const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const cNoB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const line = (sz, color, style = BorderStyle.SINGLE) => ({ style, size: sz, color });
const fill = (c) => ({ type: ShadingType.CLEAR, color: 'auto', fill: c });
const P = (text, opts = {}) => new Paragraph({ ...opts, children: Array.isArray(text) ? text : [new TextRun(text)] });
const empty = (style) => new Paragraph({ style, children: [] });
const gap = (c) => new Paragraph({ spacing: { before: cm(c) }, children: [] });
const cell = (w, children, extra = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: cNoB, margins: { top: 0, bottom: 0, left: 0, right: 0 }, children, ...extra });
const img = (file, wcm, hcm, name, extra = {}) => new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: px(wcm), height: px(hcm) }, altText: { name, title: name, description: name }, ...extra });
const floatImg = (file, wcm, hcm, name, x, y, yRel) => img(file, wcm, hcm, name, { floating: {
  horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: emu(x) },
  verticalPosition: { relative: yRel, offset: emu(y) },
  wrap: { type: TextWrappingType.NONE }, behindDocument: true, allowOverlap: true } });

// ---------- Formatvorlagen ----------
const styles = {
  default: {
    document: { run: { font: BODY, size: 22, color: '000000' }, paragraph: { spacing: { before: 0, after: 0, line: 240, lineRule: 'auto' } } },
    title: { run: { font: HEAD, size: 72, bold: true, color: INK, allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 160 }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 44, bold: true, color: INK, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 21, bold: true, color: INK, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 240, after: 90 }, keepNext: true, border: { bottom: line(12, INK) } } },
  },
  paragraphStyles: [
    { id: 'Bild', name: 'Bildabsatz', basedOn: 'Normal', run: { size: 2 } },
    { id: 'Anker', name: 'Anker Deckblatt', basedOn: 'Normal', run: { size: 2 }, paragraph: { spacing: { line: 20, lineRule: 'exact' } } },
    { id: 'Kopfband', name: 'Deckblatt Kopfband', basedOn: 'Normal', run: { font: HEAD, size: 17, bold: true, color: INK, allCaps: true, characterSpacing: 60 }, paragraph: { alignment: AlignmentType.CENTER, border: { top: line(24, INK) }, spacing: { before: cm(0.5) } } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 28, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 40 } } },
    { id: 'Eckdaten', name: 'Deckblatt Eckdaten', basedOn: 'Normal', run: { font: HEAD, size: 17, color: GREY }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.35) } } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Eingereicht', name: 'Deckblatt eingereicht von', basedOn: 'Normal', run: { font: HEAD, size: 15, bold: true, color: GREY, allCaps: true, characterSpacing: 60 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 80 } } },
    { id: 'NameDeckblatt', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 40, bold: true, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 120 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 19, color: INK }, paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 30 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 15, color: GREY, allCaps: true, characterSpacing: 30 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: cm(0.45) } } },
    { id: 'Zitat', name: 'Deckblatt Zitat', basedOn: 'Normal', run: { font: HEAD, size: 19, color: GREY }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: GREY } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: INK } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 15, bold: true, color: INK, allCaps: true, characterSpacing: 40 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: line(18, INK) }, spacing: { after: 0 } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 14, color: GREY, allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 19, color: GREY }, paragraph: { spacing: { after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: GREY }, paragraph: { border: { top: line(6, INK) } } },
  ],
};

// ---------- Seite 1: Deckblatt (Titelblatt) ----------
const MAR = cm(2.5), TW1 = PAGE_W - 2 * MAR;                    // 16 cm
// Schattenriss: frei positioniert hinter dem Text, rechts unten an der Blattkante
const shadow = floatImg('kepler_shadow.png', 8.6, 8.6 * 1.3, 'Schattenriss eines Gelehrten um 1600', 21.0 - 8.6, 29.7 - 8.6 * 1.3, VerticalPositionRelativeFrom.PAGE);
// Logo 770 × 125 px (Hintergrund weiß), 8,5 cm breit, zentriert
const logoP = new Paragraph({ alignment: AlignmentType.CENTER, children: [img('logo.png', 8.5, 8.5 * 125 / 770, 'Logo Johannes Kepler Universität Linz'), shadow] });

const dot = new TextRun({ text: '   |   ', color: INK, bold: true });
const eckdaten = P([new TextRun('Zeitraum: [Juli – August 2027]'), dot, new TextRun('Bereich: [Institut]'), dot, new TextRun('Ref.-Nr.: [falls vorhanden]')], { style: 'Eckdaten' });

// Planetenbahnen: 19 × 9 cm, Brennpunkt in der Bildmitte = Fotomitte.
// Verankert im Absatz direkt über dem Fototabelle, damit sie in Word und LibreOffice immer mit dem Foto mitwandern.
const orbits = floatImg('orbits.png', 19.0, 9.0, 'Planetenbahnen nach Kepler', 1.0, -(4.5 - 3.0 - 0.035), VerticalPositionRelativeFrom.PARAGRAPH);
const anker = new Paragraph({ style: 'Anker', children: [orbits] });

const FW = cm(4.5);
const foto = new Table({
  width: { size: FW, type: WidthType.DXA }, columnWidths: [FW], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: FW, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F6F6F4'),
      borders: { top: line(24, INK), left: line(24, INK), right: line(24, INK), bottom: line(24, INK) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const cover = [
  logoP,
  P('Bewerbungsunterlagen', { style: 'Kopfband' }),
  gap(1.3),
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
  P('um ein Ferialpraktikum', { style: 'Untertitel' }),
  P('an der Johannes Kepler Universität Linz', { style: 'Untertitel' }),
  eckdaten,
  gap(1.9),
  anker,
  foto,
  gap(1.9),
  P('eingereicht von', { style: 'Eingereicht' }),
  P('[Vorname Nachname]', { style: 'NameDeckblatt' }),
  P('[Straße Hausnummer]  ·  [PLZ Ort]', { style: 'Kontakt' }),
  P('[Telefonnummer]  ·  [E-Mail-Adresse]', { style: 'Kontakt' }),
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen' }),
  gap(1.0),
  new Paragraph({ style: 'Zitat', indent: { left: cm(5), right: cm(5) }, border: { top: line(18, INK) }, spacing: { before: 0 }, children: [new TextRun('„Ubi materia, ibi geometria.“')] }),
  P([new TextRun({ text: 'Johannes Kepler (1571–1630)', bold: true, allCaps: true, characterSpacing: 30, size: 14 })], { style: 'Zitat' }),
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
      P('Johannes Kepler Universität Linz', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Altenberger Straße 69', { style: 'Anschrift' }),
      P('4040 Linz', { style: 'Anschrift' }),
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

// ---------- Seite 3: Lebenslauf mit römisch nummerierten Kapiteln ----------
const L = cm(4.3), R = TW - L;
const b = (t) => new TextRun({ text: t, bold: true });
const row = (left, rights) => new TableRow({ cantSplit: true, children: [
  cell(L, [P(left, { style: 'LLLinks' })]),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
const ROM = ['I.', 'II.', 'III.', 'IV.', 'V.'];
let rn = 0;
const rubrik = (t) => { const n = ROM[rn]; rn += 1; return new TableRow({ cantSplit: true, children: [
  cell(TW, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: rn === 1 ? 0 : 240, after: 90 }, children: [new TextRun({ text: '\u00A0' + n + '\u00A0', color: 'FFFFFF', shading: { type: ShadingType.CLEAR, color: 'auto', fill: INK } }), new TextRun(' ' + t)] })], { columnSpan: 2 }),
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
    row('[seit JJJJ]', [[b('[z. B. Vorwissenschaftliche Arbeit / Projekt]')], '[Thema, Methode]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]']),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Weitere Software, z. B. Python, GeoGebra]']),
    row('Führerschein', ['[Klasse, falls vorhanden]']),
    rubrik('Engagement und Interessen'),
    row('Wissenschaft', ['[z. B. Olympiaden, Kinderuni, Science-Camp, Wettbewerbe]']),
    row('Vereine, Hobbys', ['[Verein, Funktion], [Hobbys mit Bezug zur Stelle]']),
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
  new Paragraph({ spacing: { after: 240 }, border: { top: line(36, INK) }, indent: { right: TW - cm(2.5) }, children: [] }),
  cv, gap(0.4), sig,
];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [new TextRun('Bewerbung · [Vorname Nachname]\t'), img('orbit_icon.png', 1.4, 0.8, 'Planetenbahn')] })] });
const ftr = () => new Footer({ children: [new Paragraph({ style: 'Fuss', children: [new TextRun('Johannes Kepler Universität Linz · Seite '), new TextRun({ children: [PageNumber.CURRENT] })] })] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – Johannes Kepler Universität Linz', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: cm(1.8), bottom: cm(1.3), left: MAR, right: MAR, header: cm(0.8), footer: cm(0.8) }), children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.8), bottom: cm(2.4), left: LM, right: RM, header: cm(1.2), footer: cm(1.0) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_JKU_Kepler.docx', buf));

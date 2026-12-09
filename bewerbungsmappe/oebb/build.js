// Bewerbungsmappe ÖBB – Ferialpraktikum (A4, 3 Seiten)
// Gestaltungsidee: Bahn – Fahrkarte auf dem Deckblatt, Gleis als Fuß, Lebenslauf als Streckenplan mit Haltestellen
const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, VerticalAlign, HeightRule, Header, Footer, TabStopType, HeadingLevel,
  SectionType, PageNumber,
} = require('docx');

const cm = (v) => Math.round(v * 566.929);
const RED = 'E2002A';    // Leitfarbe = Hintergrund des Logos (exakt aus der Datei)
const DARK = '3C3C3C';   // Zweitfarbe: Anthrazit (Gleis, Schrift)
const TXT2 = '6A6A6A';
const LIGHT = 'BDBDBD';
const HEAD = 'Bahnschrift';
const BODY = 'Calibri';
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
    title: { run: { font: HEAD, size: 104, bold: true, color: 'FFFFFF' }, paragraph: { spacing: { before: 0, after: 60, line: 240, lineRule: 'auto' }, keepNext: true } },
    heading1: { run: { font: HEAD, size: 46, bold: true, color: RED }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true } },
    heading2: { run: { font: HEAD, size: 22, bold: true, color: RED, allCaps: true, characterSpacing: 20 }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
  },
  paragraphStyles: [
    { id: 'Kennung', name: 'Deckblatt Kennung', basedOn: 'Normal', run: { font: HEAD, size: 18, bold: true, color: 'FFFFFF', allCaps: true, characterSpacing: 40 }, paragraph: { alignment: AlignmentType.RIGHT } },
    { id: 'Untertitel', name: 'Deckblatt Untertitel', basedOn: 'Normal', run: { font: HEAD, size: 26, color: 'FFFFFF' }, paragraph: { spacing: { after: 320 } } },
    { id: 'TicketKopf', name: 'Fahrkarte Kopf', basedOn: 'Normal', run: { font: HEAD, size: 16, bold: true, color: RED, allCaps: true, characterSpacing: 40 }, paragraph: { spacing: { after: 140 } } },
    { id: 'TicketLabel', name: 'Fahrkarte Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 13, color: TXT2, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { after: 30 } } },
    { id: 'TicketWert', name: 'Fahrkarte Inhalt', basedOn: 'Normal', run: { font: HEAD, size: 21, bold: true, color: DARK } },
    { id: 'Foto', name: 'Fotoplatzhalter', basedOn: 'Normal', run: { size: 18, color: TXT2 }, paragraph: { alignment: AlignmentType.CENTER } },
    { id: 'NameGross', name: 'Name Deckblatt', basedOn: 'Normal', run: { font: HEAD, size: 50, bold: true, color: DARK }, paragraph: { spacing: { after: 200 } } },
    { id: 'Label', name: 'Kontakt Bezeichnung', basedOn: 'Normal', run: { font: HEAD, size: 15, bold: true, color: RED, allCaps: true, characterSpacing: 30 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Kontakt', name: 'Kontakt Deckblatt', basedOn: 'Normal', run: { size: 22, color: DARK }, paragraph: { spacing: { after: 40 } } },
    { id: 'Anlagen', name: 'Anlagen Deckblatt', basedOn: 'Normal', run: { size: 18, color: TXT2 } },
    { id: 'Kurzabsender', name: 'Kurzabsender', basedOn: 'Normal', run: { size: 15, color: TXT2 } },
    { id: 'Vermerk', name: 'Beförderungsvermerk', basedOn: 'Normal', run: { size: 20 } },
    { id: 'Anschrift', name: 'Anschrift', basedOn: 'Normal', run: { size: 22 } },
    { id: 'Bezugszeichen', name: 'Bezugszeichen', basedOn: 'Normal', run: { size: 20 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(6.5) }] } },
    { id: 'Betreff', name: 'Betreff', basedOn: 'Normal', next: 'Normal', run: { size: 22, bold: true, color: RED } },
    { id: 'BeilagenTitel', name: 'Beilagen', basedOn: 'Normal', run: { size: 18, bold: true } },
    { id: 'BeilagenListe', name: 'Beilagen Liste', basedOn: 'Normal', run: { size: 18 } },
    { id: 'Kopf', name: 'Kopfzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 16, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], border: { bottom: line(12, RED) } } },
    { id: 'Fuss', name: 'Fußzeile Bewerbung', basedOn: 'Normal', run: { font: HEAD, size: 15, color: TXT2 }, paragraph: { tabStops: [{ type: TabStopType.RIGHT, position: cm(16.5) }], spacing: { after: 80 } } },
    { id: 'LLLinks', name: 'Lebenslauf Zeitraum', basedOn: 'Normal', run: { size: 20, color: TXT2 }, paragraph: { alignment: AlignmentType.RIGHT, spacing: { after: 50 } } },
    { id: 'Halt', name: 'Lebenslauf Haltestelle', basedOn: 'Normal', run: { size: 16, color: RED }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 20, after: 50 } } },
    { id: 'LLRechts', name: 'Lebenslauf Inhalt', basedOn: 'Normal', run: { size: 21 }, paragraph: { spacing: { after: 50 } } },
    { id: 'Unterschrift', name: 'Unterschriftslinie', basedOn: 'Normal', run: { size: 16, color: TXT2 }, paragraph: { border: { top: line(6, DARK) } } },
  ],
};

// Gleis: zwei Schienen (obere/untere Tabellenlinie) mit Schwellen (gefüllte schmale Zellen)
const track = (totalW, sleeperW, gapW, h, railSz, sleeperColor, railColor) => {
  const widths = [];
  let used = 0;
  while (used + sleeperW + gapW <= totalW) { widths.push(gapW, sleeperW); used += sleeperW + gapW; }
  widths.push(totalW - used);
  return widths.map((w, i) => ({ w, sleeper: i % 2 === 1 })).filter((c) => c.w > 0);
};
const trackTable = (totalW, indent, opts) => {
  const cols = track(totalW, opts.sleeper, opts.gap, opts.h, opts.rail, opts.sc, opts.rc);
  return new Table({
    width: { size: totalW, type: WidthType.DXA }, columnWidths: cols.map((c) => c.w), indent: { size: indent, type: WidthType.DXA },
    borders: { top: line(opts.rail, opts.rc), bottom: line(opts.rail, opts.rc), left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE },
    rows: [new TableRow({ height: { value: opts.h, rule: HeightRule.EXACT }, children: cols.map((c) => new TableCell({
      width: { size: c.w, type: WidthType.DXA }, margins: zero, borders: { top: line(opts.rail, opts.rc), bottom: line(opts.rail, opts.rc), left: NONE, right: NONE },
      shading: c.sleeper ? fill(opts.sc) : undefined, children: [tiny()],
    })) })],
  });
};

// ---------- Seite 1: Deckblatt ----------
const ML = cm(2.2), MR = cm(2.2), CW = PAGE_W - ML - MR;   // 16,6 cm
const logo = fs.readFileSync('logo.png');                 // 884 × 346 px, roter Hintergrund – steht auf exakt derselben Farbe
const logoW = Math.round(5.2 / 2.54 * 96), logoH = Math.round(logoW * 346 / 884);

const topRow = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [cm(8), CW - cm(8)], borders: noB,
  rows: [new TableRow({ children: [
    cell(cm(8), [new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: logoW, height: logoH }, altText: { name: 'Logo', title: 'Logo ÖBB', description: 'Logo ÖBB' } })] })], { verticalAlign: VerticalAlign.CENTER }),
    cell(CW - cm(8), [P('Ferialpraktikum', { style: 'Kennung' })], { verticalAlign: VerticalAlign.CENTER }),
  ] })],
});

// Fahrkarte: weißer Schein mit perforiertem Abriss
const STUB = cm(4.2), MAIN = CW - STUB;
const f = (label, value) => [P(label, { style: 'TicketLabel' }), P(value, { style: 'TicketWert' })];
const tW = [Math.round(MAIN * 0.38), Math.round(MAIN * 0.38)]; tW.push(MAIN - tW[0] - tW[1]);
const ticketMain = new Table({
  width: { size: MAIN - cm(1.0), type: WidthType.DXA }, columnWidths: tW.map((w) => Math.round(w * (MAIN - cm(1.0)) / MAIN)), borders: noB,
  rows: [
    new TableRow({ children: [
      cell(Math.round(tW[0] * (MAIN - cm(1.0)) / MAIN), f('Zeitraum', '[Juli – August 2027]')),
      cell(Math.round(tW[1] * (MAIN - cm(1.0)) / MAIN), f('Bereich', '[z. B. Technik]')),
      cell(Math.round(tW[2] * (MAIN - cm(1.0)) / MAIN), f('Ref.-Nr.', '[falls vorh.]')),
    ] }),
  ],
});
const ticket = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [MAIN, STUB],
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: MAIN, type: WidthType.DXA }, shading: fill('FFFFFF'), margins: { left: cm(0.5), right: cm(0.5), top: cm(0.4), bottom: cm(0.45) },
      borders: { top: NONE, left: NONE, bottom: NONE, right: line(12, LIGHT, BorderStyle.DASHED) },
      children: [P('Fahrkarte · Ferialpraktikum · 1 Person', { style: 'TicketKopf' }), ticketMain] }),
    new TableCell({ width: { size: STUB, type: WidthType.DXA }, shading: fill('FFFFFF'), margins: { left: cm(0.5), right: cm(0.4), top: cm(0.4), bottom: cm(0.45) }, verticalAlign: VerticalAlign.BOTTOM,
      borders: { top: NONE, right: NONE, bottom: NONE, left: line(12, LIGHT, BorderStyle.DASHED) },
      children: [P('Strecke', { style: 'TicketLabel' }), P('[Schule] → ÖBB', { style: 'TicketWert' })] }),
  ] })],
});

const zone1 = new Table({
  width: { size: PAGE_W, type: WidthType.DXA }, columnWidths: [PAGE_W], indent: { size: -ML, type: WidthType.DXA }, borders: noB,
  rows: [new TableRow({ children: [
    new TableCell({ width: { size: PAGE_W, type: WidthType.DXA }, borders: cNoB, shading: fill(RED), margins: { left: ML, right: MR, top: cm(1.3), bottom: cm(1.2) },
      children: [
        topRow,
        gap(1.3),
        new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Bewerbung')] }),
        P('um ein Ferialpraktikum bei den Österreichischen Bundesbahnen', { style: 'Untertitel' }),
        ticket,
      ] }),
  ] })],
});

const foto = new Table({
  width: { size: cm(4.5), type: WidthType.DXA }, columnWidths: [cm(4.5)], alignment: AlignmentType.CENTER,
  rows: [new TableRow({ height: { value: cm(6), rule: HeightRule.EXACT }, cantSplit: true, children: [
    new TableCell({ width: { size: cm(4.5), type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: fill('F4F4F4'),
      borders: { top: line(6, LIGHT), left: line(6, LIGHT), right: line(6, LIGHT), bottom: line(36, RED) },
      children: [P('[Bewerbungsfoto]', { style: 'Foto' }), P('ca. 4,5 × 6 cm', { style: 'Foto' })] }),
  ] })],
});

const half = CW / 2;
const kontakt = new Table({
  width: { size: CW, type: WidthType.DXA }, columnWidths: [half, half], borders: noB,
  rows: [new TableRow({ children: [
    cell(half, [P('Adresse', { style: 'Label' }), P('[Straße Hausnummer]', { style: 'Kontakt' }), P('[PLZ Ort]', { style: 'Kontakt' })]),
    cell(half, [P('Kontakt', { style: 'Label' }), P('[Telefonnummer]', { style: 'Kontakt' }), P('[E-Mail-Adresse]', { style: 'Kontakt' })]),
  ] })],
});

const cover = [
  zone1,
  gap(1.8),
  foto,
  gap(1.7),
  P('[Vorname Nachname]', { style: 'NameGross' }),
  kontakt,
  P('Anlagen: Bewerbungsschreiben · Lebenslauf · Zeugnis', { style: 'Anlagen', spacing: { before: cm(0.7) } }),
];

// Deckblatt-Fuß: Gleis über die ganze Blattbreite
const coverFooter = new Footer({ children: [
  trackTable(PAGE_W, -ML, { sleeper: cm(0.28), gap: cm(0.42), h: cm(0.42), rail: 18, sc: '9A9A9A', rc: DARK }),
  tiny(),
] });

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
      P('Österreichische Bundesbahnen (ÖBB)', { style: 'Anschrift' }),
      P('z. H. [Personalchef*in / Ansprechperson]', { style: 'Anschrift' }),
      P('Am Hauptbahnhof 2', { style: 'Anschrift' }),
      P('1100 Wien', { style: 'Anschrift' }),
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

// ---------- Seite 3: Lebenslauf als Streckenplan ----------
const L = cm(3.9), D = cm(0.8), R = TW - L - D;
const b = (t) => new TextRun({ text: t, bold: true });
// Eintrag mit Haltestelle (●) zwischen Zeitraum und Inhalt
const row = (left, rights, halt = true) => new TableRow({ cantSplit: true, children: [
  cell(L, [P(left, { style: 'LLLinks' })]),
  cell(D, [P(halt ? '●' : '', { style: 'Halt' })]),
  cell(R, rights.map((r) => P(r, { style: 'LLRechts' }))),
] });
const rubrik = (t, first) => new TableRow({ cantSplit: true, children: [
  cell(L, [empty()]),
  cell(D, [new Paragraph({ style: 'Halt', spacing: { before: first ? 0 : 200, after: 60 }, children: [new TextRun({ text: '◉', size: 24 })] })]),
  cell(R, [new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: first ? 0 : 200, after: 60 }, children: [new TextRun(t)] })]),
] });

const cv = new Table({
  width: { size: TW, type: WidthType.DXA }, columnWidths: [L, D, R], borders: noB,
  rows: [
    rubrik('Persönliche Daten', true),
    row('Name', ['[Vorname Nachname]'], false),
    row('Geburtsdatum', ['[TT.MM.JJJJ], [Geburtsort]'], false),
    row('Adresse', ['[Straße Hausnummer], [PLZ Ort]'], false),
    row('Telefon', ['[Telefonnummer]'], false),
    row('E-Mail', ['[E-Mail-Adresse]'], false),
    row('Staatsbürgerschaft', ['[Staatsbürgerschaft]'], false),
    rubrik('Schulbildung'),
    row('[seit MM/JJJJ]', [[b('[Schule, Ort]')], '[Schwerpunkt/Zweig]', 'Erwarteter Abschluss: [z. B. Reifeprüfung, JJJJ]']),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Mittelschule / AHS-Unterstufe, Ort]')]]),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Volksschule, Ort]')]]),
    rubrik('Praktische Erfahrungen'),
    row('[MM/JJJJ – MM/JJJJ]', [[b('[Ferialjob, Unternehmen, Ort]')], '[Aufgaben]']),
    row('[MM/JJJJ]', [[b('[Schnuppertage, Unternehmen, Ort]')], '[Einblick in …]']),
    row('[seit JJJJ]', [[b('[Projekt / Ehrenamt, Organisation]')], '[Aufgabe, Verantwortung]']),
    rubrik('Kenntnisse'),
    row('Sprachen', ['Deutsch: [Muttersprache / Niveau]', 'Englisch: [Niveau, z. B. B2 nach GER]', '[Weitere Sprache]: [Niveau A1–C2 nach GER]'], false),
    row('EDV', ['[z. B. ICDL Standard; Word, Excel, PowerPoint]', '[Programmiersprachen, Software]'], false),
    row('Führerschein', ['[Klasse, falls vorhanden]'], false),
    rubrik('Engagement und Interessen'),
    row('Vereine', ['[Verein, Funktion, seit JJJJ]'], false),
    row('Sport und Hobbys', ['[Sport, Hobbys mit Bezug zur Stelle]'], false),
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

const cvPage = [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('Lebenslauf')] }), cv, gap(0.4), sig];

// ---------- Kopf-/Fußzeilen Seite 2 und 3 ----------
const hdr = () => new Header({ children: [new Paragraph({ style: 'Kopf', children: [new TextRun({ text: 'Bewerbung · Ferialpraktikum', bold: true, color: DARK }), new TextRun('\t[Vorname Nachname]')] })] });
const ftr = () => new Footer({ children: [
  new Paragraph({ style: 'Fuss', children: [new TextRun('[Telefonnummer] · [E-Mail-Adresse]\tSeite '), new TextRun({ children: [PageNumber.CURRENT] }), new TextRun(' von 3')] }),
  trackTable(TW, 0, { sleeper: cm(0.14), gap: cm(0.26), h: cm(0.2), rail: 6, sc: LIGHT, rc: '9A9A9A' }),
  tiny(),
] });

const pg = (m) => ({ page: { size: { width: PAGE_W, height: PAGE_H }, margin: m } });
const doc = new Document({
  creator: '[Vorname Nachname]', title: 'Bewerbung Ferialpraktikum – ÖBB', language: 'de-AT', styles,
  sections: [
    { properties: pg({ top: 0, bottom: cm(1.6), left: ML, right: MR, header: 0, footer: 0 }),
      headers: { default: new Header({ children: [tiny()] }) }, footers: { default: coverFooter }, children: cover },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(4.5), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(0.9) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: letter },
    { properties: { type: SectionType.NEXT_PAGE, ...pg({ top: cm(2.6), bottom: cm(2.2), left: LM, right: RM, header: cm(1.25), footer: cm(0.9) }) },
      headers: { default: hdr() }, footers: { default: ftr() }, children: cvPage },
  ],
});

Packer.toBuffer(doc).then((buf) => fs.writeFileSync('Bewerbungsmappe_OEBB.docx', buf));

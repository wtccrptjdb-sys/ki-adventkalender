import sys, zipfile, shutil
src, dst = sys.argv[1], sys.argv[2]
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
for it in zin.infolist():
    if it.filename.endswith('/'): continue
    data = zin.read(it.filename)
    if it.filename == 'word/document.xml':
        x = data.decode()
        old = '<w:p><w:pPr><w:sectPr'
        assert x.count(old) >= 1
        # Abschnittsumbruch-Absatz nach der ganzseitigen Deckblatt-Tabelle auf 1 Twip Höhe setzen
        x = x.replace(old, '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/><w:szCs w:val="2"/></w:rPr><w:sectPr', 1)
        data = x.encode()
    zout.writestr(it, data)
zout.close()

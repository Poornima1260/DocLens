"""Copy only pinned reader runtime files and their licensing notices."""
import sys,shutil
from pathlib import Path
root=Path(__file__).resolve().parent
node=root/"node_modules"
public=root/"public"
files={
"pdf.min.mjs":"pdfjs-dist/build/pdf.min.mjs",
"pdf.worker.min.mjs":"pdfjs-dist/build/pdf.worker.min.mjs",
"tesseract.min.js":"tesseract.js/dist/tesseract.min.js",
"worker.min.js":"tesseract.js/dist/worker.min.js",
"tesseract-core-lstm.js":"tesseract.js-core/tesseract-core-lstm.js",
"eng.traineddata.gz":"@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz"}
for name,path in files.items():
    shutil.copyfile(node/path,public/name)
for prefix,source in [("engine",node/"tesseract.js-core/tesseract-core-lstm.wasm"),("english",public/"eng.traineddata.gz")]:
    data=source.read_bytes()
    for i in range(4):
        (public/f"{prefix}{i}.bin").write_bytes(data[i*750000:(i+1)*750000])
licenses=[]
for path in ["pdfjs-dist/LICENSE","tesseract.js/LICENSE.md","tesseract.js-core/LICENSE","tesseract.js/dist/tesseract.min.js.LICENSE.txt","tesseract.js/dist/worker.min.js.LICENSE.txt"]:
    if (node/path).exists():
        licenses.append(path+"\n"+(node/path).read_text(encoding="utf8"))
(public/"licenses.txt").write_text("PDF.js, Tesseract.js, Tesseract.js-core, tessdata English (Apache 2.0)\n"+"\n".join(licenses),encoding="utf8")

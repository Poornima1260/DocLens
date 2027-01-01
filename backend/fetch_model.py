"""Explicit download, no document access."""
from urllib.request import urlopen
from tempfile import NamedTemporaryFile
from shutil import copyfileobj
from pathlib import Path
from backend.semantic import ROOT, FILES, REV, verify

if __name__=="__main__":
    ROOT.mkdir(parents=True,exist_ok=True)
    for name,digest in FILES.items():
        dest=ROOT/name
        if dest.exists():
            verify(dest,digest)
            continue
        remote="onnx/model.onnx" if name.endswith(".onnx") else name
        url=f"https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/{REV}/{remote}"
        with NamedTemporaryFile(dir=ROOT,delete=False) as out:
            tmp=Path(out.name)
            with urlopen(url,timeout=120) as response:
                copyfileobj(response,out)
        verify(tmp,digest)
        tmp.rename(dest)

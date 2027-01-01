"""Optional local MiniLM ranking. No document cache or network requests."""
from functools import lru_cache
from pathlib import Path
import hashlib, os
import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

ROOT = Path(os.environ.get("DOCLENS_MINILM", Path.home()/".doclens"/"minilm"))
REV = "1110a243fdf4706b3f48f1d95db1a4f5529b4d41"
FILES = {
    "model.onnx": "6fd5d72fe4589f189f8ebc006442dbb529bb7ce38f8082112682524616046452",
    "tokenizer.json": "be50c3628f2bf5bb5e3a7f17b1f74611b2561a3a27eeab05e5aa30f411572037",
}

def verify(path, expected):
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != expected:
            raise ValueError("model file mismatch")

class Encoder:
    def __init__(self, root=ROOT):
        for name, digest in FILES.items():
            verify(root/name, digest)
        self.tok = Tokenizer.from_file(str(root/"tokenizer.json"))
        self.tok.no_truncation()
        self.tok.no_padding()
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 2
        self.session = ort.InferenceSession(str(root/"model.onnx"), opts,
                                           providers=["CPUExecutionProvider"])

    def windows(self, text):
        ids = self.tok.encode(text, add_special_tokens=False).ids
        for start in range(0, len(ids), 222):
            yield [101] + ids[start:start+254] + [102]
            if start+254 >= len(ids):
                break

    def encode(self, batch):
        ids = np.zeros((len(batch),max(map(len,batch))),dtype=np.int64)
        for i,row in enumerate(batch):
            ids[i,:len(row)] = row
        mask = (ids != 0).astype(np.int64)
        hidden = self.session.run(None,dict(input_ids=ids,attention_mask=mask,
                                            token_type_ids=np.zeros_like(ids)))[0]
        out = (hidden * mask[:,:,None].astype("float32")).sum(axis=1)
        if out.shape != (len(batch),384) or not np.isfinite(out).all():
            raise ValueError("invalid encoder output")
        out /= np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-9)
        return out


@lru_cache(maxsize=1)
def encoder():
    return Encoder()

def embed(rows):
    """Pool every token window, including the end of dense OCR rows."""
    model=encoder()
    windows=[list(model.windows(text)) for text in rows]
    tokens=[window for row in windows for window in row]
    vectors=np.vstack([model.encode(tokens[i:i+12]) for i in range(0,len(tokens),12)])
    offsets=np.cumsum([0]+[len(row) for row in windows[:-1]])
    pooled=np.add.reduceat(vectors,offsets,axis=0)
    pooled/=np.maximum(np.linalg.norm(pooled,axis=1,keepdims=True),1e-9)
    return pooled


def rank(question, rows):
    vectors=embed([question,*rows])
    scores=vectors[1:] @ vectors[0]
    return [int(i) for i in np.argsort(-scores)[:12] if scores[i] >= .32]

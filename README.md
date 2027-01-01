# DocLens

[Open the browser reader](https://doclens-lab-50757b.pages.dev/). Open privately to search, compare files, inspect pages and read chapter excerpts. Use the numbered source links to check the evidence. The original single-file Worker remains below.

## Repository layout

| Location | Purpose |
| --- | --- |
| [frontend/](frontend/) | Browser code, desktop bridge, npm dependencies and asset build |
| [backend/](backend/) | Python server, Gemini integration, evidence checks and narrative summaries |
| [tests/](tests/) | Offline Python regression tests |
| [docs/](docs/) | Book evaluation criteria |
| [doclens.mjs](doclens.mjs) | Original standalone Cloudflare Worker, retained for compatibility |

## Run the current reader

Use Windows, Python 3.12 and Node.js 22. From a clean checkout in PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
npm ci --prefix frontend --ignore-scripts
.\.venv\Scripts\python.exe frontend/vendor.py
.\.venv\Scripts\python.exe -m unittest discover -s tests
.\.venv\Scripts\python.exe -m backend.server
```

This serves the reader on http://127.0.0.1:8744/. The build copies pinned PDF.js and English OCR files and license notices. For a static deployment publish frontend/public after the build. The optional local language model requires separate weights.

## Check the build

After installing the dependencies and building the assets, run the browser check with Google Chrome installed.

```powershell
.\.venv\Scripts\python.exe frontend/test_browser.py
```

The test starts a temporary loopback server and compares three synthetic files. It requires no API key. The Python tests also check that the backend serves the frontend from the expected paths.

The [Linguist rules](.gitattributes) identify the bundled third-party runtime, lockfile and generated dependencies. They leave handwritten application files in their native languages.

## Privacy and evidence

Google access is optional. Only configure a Gemini project with billing disabled. Run `python -m backend.gemini_setup` locally to save the credential in Windows Credential Manager. The application cannot verify billing status. The standalone checkout limits requests to 20 attempts per UTC day using a local SQLite counter. This is separate from the provider quota and from other installations.

Public file + Gemini sends the whole selected file again with subsequent questions after browser consent. Use public, non-sensitive material only. Link imports require separate approval and may follow one extra level on the selected origin. The public site cannot directly read your credential.

The chapter digest samples evidence across sections. If model citations are too concentrated or unsupported, the reader returns distributed original excerpts. Quote, name, number and negation checks can miss reasoning errors. Different figures may reflect amendments. Pen marks and visual observations require manual verification and cannot authenticate a signer.

## Narrative summaries

[Offline validation and book comparison criteria](docs/book-evaluation.md)

For a chapter digest, the reader requests chronological sentences with short verbatim evidence. It accepts a corrected source number only if a sufficiently long quotation occurs in exactly one supplied passage. A partial digest preserves supported sentences and fills gaps with labeled original excerpts. In full PDF mode, missing thirds are marked explicitly. Opening, middle and closing describe positions in readable material, not proof that every event or theme was covered.

The offline tests replay wrong source numbering, repeated excerpts, switched actors, negation and missing evidence. These are regression checks, not a measure of live model accuracy.

## Original Worker


[Open DocLens](https://doclens.doclens-50757b.workers.dev/) and select **Try example** to find the Orion depot on page 2.

This repository contains the Cloudflare Worker serving the browser edition of DocLens. PDF.js loads from jsDelivr. The browser extracts text and ranks matching lines with BM25. PDF contents stay in the tab.

## Searching a PDF

Choose a trusted, non-sensitive digital PDF up to 10 MB and 100 pages. Enter terms that appear together on one line. Check the returned excerpts against the original page, since extracted text can differ from what is visible.

This edition does not include OCR or the Python semantic search pipeline.

## Development

Run `node --check doclens.mjs` to check syntax. To preview locally with Node.js 20 or newer, run the following command from the repository root and visit http://localhost:8787.

```sh
node --input-type=module -e "import worker from './doclens.mjs'; import http from 'node:http'; http.createServer(async (req,res)=>{const r=await worker.fetch(req); res.writeHead(r.status,Object.fromEntries(r.headers)); res.end(await r.text())}).listen(8787,'127.0.0.1')"
```

The Worker entry point is `doclens.mjs`. It requires no bindings or secrets. GitHub pushes do not automatically update the live Worker.

## Optional local semantic search

Run these commands in the same activated Python environment after the normal frontend build.

    python -m pip install -r backend/requirements-semantic.txt
    python -m backend.fetch_model
    python -m backend.server

The explicit download verifies the pinned all-MiniLM-L6-v2 model and tokenizer under ~/.doclens/minilm. Set DOCLENS_MINILM to reuse a verified local copy. Set DOCLENS_LEDGER to the existing SQLite path if sharing a request counter with another installation.

For ordinary questions, the Windows reader searches all readable passages with MiniLM and keyword ranking. Page-local chunks are at most 380 characters. The reader indexes batches of up to 96 distinct passages and caches vectors in the open browser session. The first search on large files takes longer. Closing the files releases the session. If the model is unavailable, search falls back to keywords. The static website performs browser retrieval and can open the Windows connection for optional review.

Open privately in the Windows reader, ask a question and inspect the sources. Choose Review for Gemini to preview the evidence before sharing. Ordinary text questions send at most eight retrieved sources after confirmation. Full-file Gemini mode and book overviews are separate. Use public or synthetic material for Gemini.

To exercise PDF retrieval, OCR, HTML import and mocked generation, stop any server using port 8744 and run `python -B -m frontend.test_rag` with the local model installed. Set DOCLENS_LIVE_LINK=1 to also import the public CPython README.

See [retrieval validation and limitations](docs/retrieval-validation.md).

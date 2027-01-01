# DocLens

[Open the browser reader](https://doclens-lab-50757b.pages.dev/)

Choose a PDF or image, ask a question, then open the numbered sources to check the answer. The public site works without an API key. Opening the link alone gives you browser search and excerpts. Semantic retrieval and Gemini require a local Windows setup.

| Capability | Public site on its own | Windows reader |
| --- | --- | --- |
| Read PDFs, PNG, JPEG and WebP images | PDF text extraction and English OCR | Same |
| Find evidence and compare files | Keyword search and source links | Optional MiniLM semantic search |
| Review a book | Chapter excerpts | Excerpts and optional Gemini summaries |
| Ask about a diagram or photo | Search text detected by OCR | Optional Gemini analysis of eligible files |
| Import a public HTTPS page | Requires approval and browser access to the page | Same browser restrictions apply |

The reader accepts up to five files, 80 MB combined and 600 pages. Some websites block browser imports. Links inside a document do not automatically give the reader access to their contents.

## How answers work

The browser uses PDF.js and Tesseract.js to extract text. With MiniLM installed, the local reader can retrieve passages by meaning. For ordinary text questions, you can review up to eight passages before sending evidence and your question to Gemini for a generated answer. This is the retrieval-augmented generation (RAG) workflow.

Whole-book summaries are experimental. In the [recorded benchmark](docs/retrieval-validation.md), none of the eight generated claims passed the evidence checks. If citation checks fail, the reader may show original excerpts instead. Check names, numbers and conclusions against the source pages. A visible mark cannot establish who signed a document.

## Run locally on Windows

Use Python 3.12 and Node.js 22 with npm. Run these commands in PowerShell from the repository root.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
npm ci --prefix frontend --ignore-scripts
.\.venv\Scripts\python.exe frontend/vendor.py
```

For optional local semantic search, install the extra dependencies and download the MiniLM model.

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-semantic.txt
.\.venv\Scripts\python.exe -m backend.fetch_model
```

For optional Gemini access, use your own project with billing disabled. DocLens cannot verify billing status. The setup dialog saves your key in Windows Credential Manager. Keep keys out of source files and Git.

```powershell
.\.venv\Scripts\python.exe -m backend.gemini_setup
```

Start the local reader.

```powershell
.\.venv\Scripts\python.exe -m backend.server
```

## What leaves your device

Browser file extraction runs in your tab. Importing a link contacts the destination website. Gemini receives the content you approve. **Public file + Gemini** can resend the entire selected file with subsequent questions until you turn Gemini off. Use only public, non-sensitive material with this mode.

## Verification

After building the frontend, run the Python tests and the browser check. The browser check requires Google Chrome. Neither command requires a Gemini key.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests
.\.venv\Scripts\python.exe frontend/test_browser.py
```

See the [retrieval validation notes](docs/retrieval-validation.md) and [book evaluation criteria](docs/book-evaluation.md).

The [frontend](frontend/) contains the reader and asset build. The [Python backend](backend/) runs locally. The [legacy Worker](doclens.mjs) is separate from the public reader.

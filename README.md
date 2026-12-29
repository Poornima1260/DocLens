# DocLens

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

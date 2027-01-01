# Retrieval validation, January 1, 2027

On a three-passage synthetic set, local MiniLM ranked the correct passage first for three paraphrases about authorship, admission cost and a railway departure. This small English check cannot establish general accuracy. Chrome exercised both static and loopback readers. It separated a third budget from two relevant records, flagged incomplete comparison coverage, associated values with year columns, and preserved article image descriptions and table boundaries. These tests do not validate handwriting or arbitrary diagrams.

Two Gemini requests repeated the fixed 122-passage and 370-page benchmark. The full response parsed under the new schema, but all eight candidate claims failed the evidence checks. The digest returned eight original excerpts and zero accepted generated sentences. Neither path supports a narrative accuracy score. These fixed inputs do not measure the new browser sampling heuristic.

One additional free diagnostic request used a stricter extraction prompt. Of seven candidate statements, one passed the previous checks. Its page 369 quotation described retaining the right to visit Pemberley. The answer claimed visits continued. The updated verifier rejects that inference on replay, leaving no accepted sentences. The guard may reject valid paraphrases. The final revised prompt has not been evaluated live.

Chapter scoring now favors decisions and outcomes. The reader spreads up to 160 passages across longer digests. Sparse samples can still miss critical events. Book comprehension remains unresolved. No generated content or private document is included here.

With DOCLENS_BOOK pointing to the 370-page fixture, the Chrome test detected all 61 chapters. After trimming incomplete tails the two selected chapter XXXIV excerpts end in complete sentences. The second records objections about Wickham, but neither quotes the rejection itself. Detection and coverage are separate metrics.

## Reading guide and sentence review

For English page text, the browser selects up to eight sentences in source order. The guide uses recurring subjects and event words, with buttons to inspect each page. It can miss context, including events split across pages. Scanned pages may need OCR and are excluded from the sentence guide.

For long single documents, optional Windows Gemini review can use up to 160 sentences. The server retrieves the original sentence by ID and checks the wording of each claim. Missing coverage is filled with labeled excerpts. A draft still requires human review.

Chrome detected 61 chapters in the 370-page fixture. Independent PyMuPDF extraction matched all eight guide selections and all 160 review inputs on their cited pages. A separate synthetic transport record retained the negative decision and subsequent alternative in order.

The first live sentence-pool review yielded no accepted claims. With sentence IDs, three claims passed and were checked against pages 4, 10 and 348. Mr. Bennet visited Mr. Bingley early, Mrs. Bennet saw admiration for her eldest daughter, and Bingley suggested a group walk. No middle claim survived. This is a partial result with poor plot coverage. Matching quotations alone cannot establish comprehension. These tests used two free Gemini calls, without a new full-PDF upload.

## Middle-event validation

The browser now reserves four of eight positions for the middle third when enough sentences are available. Opening and closing each receive two. The sectioned Gemini prompt uses thirds of the supplied sentence list, which can differ from physical page thirds. Both the Cloudflare preview and production reader passed Chrome checks for the novel and a separate nine-page synthetic bridge journal. The latter retained both the discovery of a fracture and the decision reversal.

All eight displayed selections and 160 review inputs matched the corresponding PDF pages using independent PyMuPDF extraction. The reader detected all 61 chapters. The displayed selections on pages 185 and 197 identify the offer and the change in judgment. Neither excerpt alone explains the rejection or the letter. This book guided tuning and is not a blind benchmark.

### Reference narrative for the middle, checked separately from Gemini

Elizabeth rejects Darcy's proposal and tells him how strongly she has opposed marrying him (page 185). He gives her a letter (186). As she examines his account and reconsiders Wickham, her confidence in her own judgment gives way to shame (191–197). By their later conversation Darcy still wants to marry her, but explicitly asks whether her feelings have changed (349). The final chapter identifies her as Mrs. Darcy (367). Page numbers refer only to the local 370-page edition.

Two free Gemini calls tested the revised inputs. The first retained only opening statements. The grouped run also produced no supported middle paraphrase. Two initially accepted opening claims lost a prediction qualifier and a condition. Offline replay rejected both after the fix. The reader labels missing-stage evidence as excerpts. The final qualifier checks have not been retested live. A reliable generated whole-book narrative remains unverified.

## Chapter-first review

The browser groups eligible sentences by detected heading, ranks within each chapter and preserves selected whole-document turning points. It allocates one sentence per readable section before filling the remaining review budget. If more than 160 sections are available it samples them. Chapter and page labels are separate from source text. Review uses one optional Gemini request per submission. The private Windows server groups the selected evidence by chapter and then by thirds of the chapter list. A short quote must match its cited passage or uniquely locate a passage. Claims are checked against the sentence. Missing stages use labeled originals, never invented transitions.

### Validation and limits

* Chrome on preview and production preserved the six stages of a separate rail safety report, including a prohibition before repairs. The bridge journal, transport, table, link and multi-file checks also passed.
* The 370-page public-domain fixture produced 61 chapters. Independent PDF extraction matched all 160 candidate sentences and eight guide excerpts to the indicated pages. Chapter 34 preserved the proposal on page 185 and chapter 36 the reassessment on page 197. This novel was used during tuning.
* Three free Gemini trials used the same chapter pool. Numeric IDs were confused with list positions. Distinct source labels plus quotations improved alignment. In the last run a fear about Scotland on page 258 became a categorical statement. The final uncertainty guard rejected it in offline replay. No subsequent live call was made.
* Replay retained generated statements on pages 4 and 348, with original evidence in the middle. A further guard removed the page 289 compression because it omitted what the hope concerned. The draft still misses central events and the ending. Retrieval coverage is not a whole-book comprehension score. The earlier full-PDF path was not re-evaluated.

## Paired model evaluation on Pride and Prejudice

Both models received the same 160 sentences covering 61 chapters of the 370-page fixture, with the same chronological summary question, chapter outline, medium reasoning setting and 5,200-token ceiling. These settings were confined to the evaluation. One attempt with Gemini 3.8 Flash failed at the provider and yielded no summary. Gemini 3.6 Flash served as the alternative. No full PDF was uploaded. One successful sample per model is insufficient to establish a general ranking.

| Measure | Gemini 3.1 Flash-Lite | Gemini 3.6 Flash |
| --- | --- | --- |
| Approximate elapsed seconds | 3.4 | 32.9 |
| Quotes located on cited pages | 8 of 8 | 8 of 8 |
| Statements retained originally | 3 | 5 |
| Statements retained on offline replay | 4 | 6 |
| Pages retained after fix | 4, 67, 218, 369 | 4, 37, 117, 218, 348, 369 |

### Independent source review

I checked every quotation against the input and the PDF. Original fallback excerpts were excluded. Both drafts preserved Mr. Bennet's visit, Lydia's Brighton invitation and Miss Bingley's reaction to Darcy's marriage. The last fact was recovered on replay by allowing an exact opening clause when a separate clause discusses access rights. Permission still does not establish that a visit occurred.

Flash-Lite also retained Denny's request to introduce Wickham. Its raw draft incorrectly attributed the first-person statement on page 286 to Darcy. The signature on page 287 identifies Edward Gardiner. The verifier excluded that claim. The draft mentioned Darcy's offer, but the isolated sentence did not identify the recipient or demonstrate the rejection.

Flash retained Mrs. Bennet's arrival, the Lucases being asked for consent, and Bingley bringing Darcy to Longbourn. Its other details included a departure and a decision to travel, neither explaining Elizabeth's change in judgment. The extra retained statements improve breadth but do not make a coherent account.

Against the eight preselected landmarks, both retained drafts only partially represent the opening and ending. Neither retained Darcy's assembly slight, Elizabeth's rejection, Darcy's explanatory letter, Lydia's flight, Mrs. Gardiner's explanation or the renewed proposal. An invitation to Brighton does not establish the later flight. Chapter coverage and quotation matches cannot substitute for plot coverage. Keep the current default pending a wider evaluation.

The Pages reader now reports how many supplied sections are cited by generated statements and warns if the final supplied section is missing. Chrome verified the warning with and without fallback excerpts on preview and production. The Python verifier remains local.

## Full-text book overview

The Windows reader can send page-numbered text in the existing consented full-file overview path. This applies to PDFs of at least 30 pages with at least three numbered chapter headings, at most 800,000 extracted characters and at least 300 characters on 90% of pages. The text path excludes illustrations. Explicit image, chart and diagram questions keep the original upload path. The private browser guide remains local.

On the 370-page novel, one live Flash-Lite response produced eight proposed claims. None passed the original citation checks. A second request with revised instructions hit the provider quota. Offline replay recovered six original quotations on pages 1, 8, 66, 117, 181 and 260–261. This includes the corrected location of a passage originally attributed to page 139. These are excerpts, not verified paraphrases. The revised instructions remain untested live.

The local reading guide now reserves its final position for the final readable chapter when eight selections are available. The fixture ends its guide in chapter LXI on page 368. Each of the eight selections matched the PDF independently. The browser check also covers the middle events on pages 185 and 197. The fixture informed development, so these checks cannot establish accuracy on other books.

## Full-passage retrieval

Ordinary local questions now rank all readable passages. New fixtures were generated independently of the novel and checked against predetermined facts.

* A 211-page PDF placed a departure time on page 104, outside the former 96-position sample. A paraphrased query retrieved the two adjacent lines together. The browser encoded batches of 96, 96 and 19 passages, then one query. The next question needed one new query vector. Only the matching passage went into the model request.
* English OCR on a generated PNG recovered the museum price of 37 euros. An invoice-only rule had intercepted the cost question and was corrected.
* A controlled HTTPS article supplied a pier closing time of 18:35. Text from an unrelated script was excluded. Importing the live public CPython README also located the documentation URL.
* Two real free Flash-Lite calls used the synthetic railway question. The initial check returned no accepted answer. The revised prompt produced the correct time of 22:47 with an exact quote, but lexical validation rejected the paraphrase. The final browser test replayed that response together with a deliberately wrong time of 23:59. It displayed only the literal source sentence, clearly labeled. No additional live generation was used for the fallback.
* Chrome checks passed on Cloudflare preview and production, including a reason split across two lines. The static site uses lexical search. MiniLM and consented Gemini generation require the Windows reader. No accuracy rate is implied for arbitrary documents or visual reasoning.

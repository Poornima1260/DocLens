# Offline narrative validation · December 31, 2026

Run `python -m unittest test_reader18 test_book19 test_offline20` with the reader dependencies installed. No credential is required. The 15-page fictional PDF is constructed in memory. Mocked replies exercise the actual digest and full-document parsing paths, including shuffled source numbers. Expected outcomes are fixed in the test. The checks cover altered quantities, missing uncertainty, clipped negations, attribution, chapter metadata and incomplete source coverage. They measure filtering and citation recovery, not Gemini's reasoning quality.

## Criteria for the next live comparison

Use the same prompt for each input. The 370-page benchmark is a local reflow of Project Gutenberg edition 1342, so page numbers below apply only to this fixture. Check the text in the cited passage and surrounding chapter for each generated claim, including the actor, action, timing and any inferred motive. Review these landmarks independently of the generated summaries.

| Chapter | Starting page | Event to check |
|---|---:|---|
| I | 1 | Bingley's arrival and Mrs. Bennet's hopes |
| III | 7 | Darcy's slight at the assembly |
| XXXIV | 180 | Elizabeth rejects Darcy's first proposal |
| XXXV | 186 | Darcy's letter gives his account of events |
| XLVI | 257 | News of Lydia's flight with Wickham |
| LII | 305 | Mrs. Gardiner explains Darcy's involvement |
| LVIII | 348 | Elizabeth's changed feelings and the renewed proposal |
| LXI | 367 | The marriages and the family relationships that follow |

Mark each landmark as supported, omitted, contradicted or uncertain. A brief summary may reasonably omit some events. Record when a digest lacks the relevant evidence. Distinguish that limitation from a model overlooking evidence it received. Exclude fallback excerpts from generated narrative coverage. Do not rank two methods using quotation matches alone. If a call fails or no supported sentences remain, report that rather than inferring a result.

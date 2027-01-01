# January 1, 2027 book evaluation

Two single attempts used Gemini 3.1 Flash Lite with the same chronological summary prompt on Pride and Prejudice. No retries.

The 122-passage digest produced zero accepted narrative sentences. All eight fallback excerpts independently matched the PDF on pages 1, 39, 95, 144, 190, 245, 317 and 369. These are source selections and receive no narrative credit. Chapter XXXIV selections on pages 180 and 185 omit the declaration on page 181 and the specific rejection wording on page 185. This limits the evidence available to the digest.

The 370-page PDF path returned JSONDecodeError. The report cannot distinguish the provider envelope from the generated JSON or establish the cause. Neither path yielded a scoreable summary. All eight predefined events in [the checklist](book-evaluation.md) are unassessable for both paths. No accuracy ranking or factual correction is justified.

The parser now distinguishes decode failures, combines non-thought text parts and accepts a single JSON code fence. Broken JSON remains rejected. Offline regressions cover these cases. Live effectiveness remains unverified.

# Optional Local Worker Backend Plan

The default app remains browser-local and zero-install. A local worker backend is a future optional path for users who need stronger OCR/table recognition and accept local setup.

## Candidate backends

| Backend | Strength | Tradeoff |
|---|---|---|
| img2table | Good table extraction API, OpenCV-based workflow, Excel/DataFrame outputs | Python setup and OCR backend configuration |
| PaddleOCR / PP-Structure | Strong multilingual OCR and document structure ecosystem | Heavy model/runtime footprint |
| Surya | OCR, layout, reading order, and table recognition across many languages | Model-centric Python workflow |

## Design constraints

- disabled by default
- local machine only
- no cloud OCR
- no account or sync layer
- explicit user opt-in
- same CSV/XLSX export and review grid contract as the browser path

## Proposed interface

The browser app should send an image to a local-only worker endpoint selected by the user. The worker should return:

```json
{
  "text": "recognized text",
  "tokens": [
    {
      "text": "cell or word",
      "confidence": 87,
      "bbox": { "x0": 0, "y0": 0, "x1": 10, "y1": 10 }
    }
  ],
  "tables": [
    {
      "rows": [["date", "description", "amount"]]
    }
  ]
}
```

The browser should still require user review before export.

## Not in current release

- automatic cloud fallback
- hosted inference
- real financial screenshots
- full PDF batch extraction

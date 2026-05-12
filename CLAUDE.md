# yaml-2-pdf-resume-builder

TypeScript CLI that converts a YAML-formatted CV into a styled PDF using pdfkit.

## Usage

```bash
npm start                                           # reads cv.yaml → output/resume.pdf
npm start -- --input my.yaml --output out.pdf       # custom paths
```

## Project structure

```
src/
  index.ts     — CLI entry point, parses --input / --output args
  parser.ts    — reads YAML file, returns typed CV object (js-yaml)
  types.ts     — TypeScript interfaces mirroring the YAML schema
  renderer.ts  — all pdfkit drawing logic (header, sections, layout)
cv.yaml        — sample input file
output/        — generated PDFs land here (git-ignored)
```

## CV YAML schema

Top-level key is `cv`. Sections: `summary`, `experience`, `education`, `skills`.
See `cv.example.yaml` for a full example.

## Key dependencies

- `pdfkit` — PDF generation (A4, Helvetica, manual x/y layout)
- `js-yaml` — YAML parsing
- `ts-node` — run TypeScript directly without a build step

# A2 progress dashboard (teacher, local only)

Builds a bilingual (English / Arabic) A2 progress page and an Excel workbook from a
read-only snapshot of the online class. **The output names students: keep it in
`private-class-files`, never in this repo or `public/`.** Nothing here contains student data.

```
python build_a2_dashboard.py <normalised-input.json> <out-dir> <stamp>
```

- `a2-structure.json`: the A2 course's units, lessons and parts (ids, skill), exported from `src/data/a2`.
- `template.html`: the page; data is embedded at build time, so the file works offline.
- Input format: see the docstring at the top of `build_a2_dashboard.py`.

# Share-card fonts

Read at build time by `lib/og.tsx` to render the Open Graph images. **Not**
served to browsers — the pages themselves load their fonts through
`next/font/google` (`lib/fonts.ts`), which is a separate pipeline.

They exist as files here because Satori, which renders the cards, cannot read
woff2, and woff2 is the only format `next/font` emits. Reading them from disk
also means a Google Fonts outage cannot fail a deploy that had nothing to do
with fonts.

| File | Family | Why this one |
|---|---|---|
| `og-latin.ttf` | Archivo, instanced at `wght=800`, `wdth=100` | The `.display` weight. Google Fonts ships Archivo only as a variable font and Satori renders a variable font at its default instance — 400 — so the axis had to be baked in with `fontTools.varLib.instancer`. |
| `og-arabic.ttf` | IBM Plex Sans Arabic Bold (700) | 700 is Plex Arabic's ceiling and what `:lang(ar) .display` already steps down to, so the card matches the page. |

Both are subset to the characters the cards actually use (Latin, Arabic, and
the punctuation in between), which is why they are ~29 KB and ~103 KB rather
than 121 KB and 247 KB. Regenerate with:

```sh
# Latin
python -m fontTools.varLib.instancer "Archivo[wdth,wght].ttf" wght=800 wdth=100 -o Archivo-800.ttf
python -m fontTools.subset Archivo-800.ttf --output-file=og-latin.ttf \
  --unicodes="U+0020-007E,U+00A0,U+00B7,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2026" \
  --layout-features='*' --no-hinting --desubroutinize

# Arabic
python -m fontTools.subset IBMPlexSansArabic-Bold.ttf --output-file=og-arabic.ttf \
  --unicodes="U+0020-007E,U+00A0,U+00B7,U+060C,U+061B,U+061F,U+0620-06FF,U+FB50-FDFF,U+FE70-FEFF,U+2013,U+2014,U+2026" \
  --layout-features='*' --no-hinting
```

Sources are `ofl/archivo` and `ofl/ibmplexsansarabic` in
[google/fonts](https://github.com/google/fonts).

## Licence

Both families are under the SIL Open Font License 1.1, reproduced in
`OFL.txt`. The licence permits subsetting and redistribution; it requires the
notice to travel with the files, which is what this file and `OFL.txt` are for.

- Archivo — Copyright 2020 The Archivo Project Authors
  (https://github.com/Omnibus-Type/Archivo)
- IBM Plex Sans Arabic — Copyright © 2017 IBM Corp., with Reserved Font Name
  "Plex"

Note the Reserved Font Name on Plex: a modified version may not be distributed
under the name "Plex". Subsetting alone does not rename anything, and these
files keep their original internal names.

# Board file

One JSON file. With two or more `directions` the page compares them; with one it shows the full guide. See `examples/coffee.json` for a complete file.

```json
{
  "project": "name", "lang": "ar",
  "directions": [{
    "name": "short name", "idea": "the one sentence", "why": "why it fits",
    "colors": [{"id": "ink", "name": "حبر", "hex": "#1C2B2A", "job": "text", "share": 20}],
    "ground": "paper", "ink": "ink",
    "type": {
      "display": {"family": "Lalezar", "weight": 400, "note": "Google Fonts"},
      "text": {"family": "IBM Plex Sans Arabic", "weight": 400, "note": "Google Fonts"},
      "sample": "a headline in the brand's voice"
    },
    "composition": "the rule", "imagery": "the rule", "motion": "the rule",
    "voice": ["headline", "headline"], "do": ["..."], "avoid": ["..."],
    "layouts": [{"name": "Story", "ratio": "9:16", "ground": "paper", "blocks": []}]
  }]
}
```

- `share` values are percentages and must total 100. The palette is drawn at those widths.
- `ground` and `ink` are color ids. Ids are used everywhere instead of hex values.
- Families load from Google Fonts by name; check the name exists there. For a commercial face, name it in `note` and use the closest Google face in `family`.

**Layouts** are the applied pieces and matter most, so design them properly. `blocks` are drawn in order. `x`, `y`, `w`, `h` are percentages of the piece:

| kind | fields |
|---|---|
| `text` | `text`, `size` (percent of the piece's width), `color`, `on` (id of the color behind it), `face`: `display` or `text`, `align`: `start`, `center`, `end`, `rotate` |
| `rect` | `color`, `radius` (0 to 50), `rotate` |
| `circle` | `color` (`w` is the diameter, `h` is ignored) |
| `path` | `d` in a 0 0 100 100 box, `color`, `stroke` (line thickness; leave out to fill) |
| `image` | `src` (a data URI or https link), or `label` to describe the photo that goes there |

`text` breaks at `\n`. Pieces may bleed off the edge; they are clipped. Ratios are any `w:h`.

Draw the idea with `path` when there are no photos yet. A gray box labelled "photo" on every piece tells the client nothing.

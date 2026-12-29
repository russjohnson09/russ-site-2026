# Dependency pins

Pins with non-obvious constraints. Link each package's project or release
page (see `AGENTS.md` documentation conventions).

| Package | Pinned | Why |
|---|---|---|
| [katex](https://github.com/KaTeX/KaTeX/releases) | `0.18.10` | `marked-katex-extension` peer range is `>=0.16 <0.19`. `0.18.11` was deprecated upstream ("accidentally published with breaking changes"); `0.19.x` is out of range. |
| [marked](https://github.com/markedjs/marked/releases) | `18.4.4` | `18.4.5` was published the day it was installed - repo convention is >=7-day-old releases. |
| [marked-katex-extension](https://github.com/UziTech/marked-katex-extension/releases) | `5.1.13` | Constrains katex as above; requires `marked >=4 <19`. |

General rule: prefer dependency versions published at least 7 days ago.

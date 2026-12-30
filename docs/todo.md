# TODO

Outstanding tasks. Remove items as they are completed.

- [ ] Write real copy in `content/` (hero, about, highlights) - current
      text is resume-derived draft material.
- [ ] Disable the under-construction banner when the site is ready
      (`enabled: false` in `content/banner.md`).
- [ ] katex low-severity advisory
      [GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7):
      fix needs katex >=0.18.2, but `rehype-katex@7` requires `^0.16`.
      Low risk - all markdown input is owner-authored. Revisit when
      `rehype-katex` widens its range.
- [ ] 2 moderate `postcss-selector-parser` advisories via
      `@tailwindcss/typography` - dev-only, build-time.
- [ ] Generate `-linux.png` visual baselines; committed baselines are
      `-win32` only, so the `visual` CI job fails until these exist.
      Either run the `CI` workflow manually with `update-snapshots`
      checked, or `npm run test:visual:docker -- --update-snapshots`
      locally once the Docker daemon is available.

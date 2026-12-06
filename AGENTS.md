## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Formatting

When running a prod server with `npm run dev` as part of a task, always ensure the server is closed before completing said task. When writing comments as part of the code, use `/*...*/` for multi-line comments. Don't add inline comments to CSS/SCSS unless they clarify what a CSS selector is targeting. When doing so, use "mobile" instead of "phone". When writing JavaScript/TypeScript(default to JavaScript where possible) make sure all variables are at least three letters long and than variable names have meaning.

Use curly braces when writing `if-else` statements, `for` loops and arrow functions, even those that are one line long. Always name HTML classes and IDs descriptively.

For Astro pages and components, import the global.scss stylesheet first, then the specific stylesheet for the .astro file in question, then other components and/or images in order of appearance.

## Standardizing Margins and Padding

Follow the rules below when setting margin and padding in CSS/SCSS unless otherwise specified:
- Between paragraphs: $spacing_small
- Between H1 and Breadcrumb Trail: $spacing_small
- Below Breadcrumb Trail: only $spacing_grid
- Below H2: only $spacing_large
- Below H3: only $spacing_medium
- Above H1: only $spacing_page-margin
- Between a ul/ol and the paragraph or list next to it: $spacing_small (no space below the last list item in a section)
- Markdown files follow the same rules as regular pages
- Between cards, both vertically and horizontally: $spacing_grid

### Exceptions

H1, H2, H3, and body paragraph styles may apply inside of an Astro component. In this case, the above-mentioned rules do not apply and are set on a case-by-case basis persuant to the design specifications.

Spacing between body paragraphs when one acts as a subtitle or caption is set on a case-by-case basis.
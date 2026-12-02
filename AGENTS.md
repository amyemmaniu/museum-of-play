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
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Formatting

When running a prod server with `npm run dev` as part of a task, always ensure the server is closed before completing said task. When writing comments as part of the code, use `/*...*/` for multi-line comments. Don't add inline comments to CSS/SCSS unless they clarify what a CSS selector is targeting.

Use curly braces when writing `if-else` statements, `for` loops and arrow functions, even those that are one line long. Always name HTML classes and IDs descriptively.

For Astro pages and components, import the global.scss stylesheet first, then the specific stylesheet for the .astro file in question, then other components and/or images in order of appearance.
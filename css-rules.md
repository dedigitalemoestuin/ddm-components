# CSS Rules

The goal of this project is a set of independent components that can be reused in other projects.
Those projects use different technologies (plain HTML/CSS, Astro, React), so components are written in plain HTML and CSS, with JS only where needed. There is no build step.

## Files

```
index.html                  page to view all components
shell.html                  example of a whole page, shown in index.html
src/index.css               entry point: layer order and imports
src/tokens.css              raw values
src/design.css              design choices, made with the tokens
src/reset.css
src/base.css
src/layouts/<name>.css
src/components/<name>/      <name>.css, and <name>.js if needed
```

A project always includes the whole library through `src/index.css`. Components may rely on `tokens`, `design`, `reset` and `base` being there.

## Layers

```css
@layer tokens, design, reset, base, layouts, components, project;
```

- `tokens`: raw values, as custom properties
- `design`: design choices, as custom properties that point to tokens
- `reset`: removes browser defaults
- `base`: default style for bare elements (`h1`, `a`)
- `layouts`: spacing and arrangement between components
- `components`: the components
- `project`: empty in the library. Each project puts its own CSS here, so it always wins over the library

Every file wraps its own rules in the right `@layer`. Variants and states are nested in their component; they don't get a layer.

Avoid unlayered CSS in projects, because it beats every layer. Scoped styles in Astro and most React solutions are unlayered unless you wrap them in `@layer project`.

## Naming

Based on [RSCSS](https://ricostacruz.com/rscss/), with a prefix on the root class.

| What | Rule | Example |
|---|---|---|
| Library component or layout | `ui-` prefix | `.ui-card`, `.ui-stack` |
| Project component | no prefix, at least two words | `.product-card` |
| Element in a component | one word, child selector | `.ui-card > .title` |
| Variant or option | data attribute | `data-variant="primary"` |
| State | native or ARIA | `:disabled`, `[aria-pressed="true"]` |
| Token | no prefix | `--space-4`, `--flexoki-blue-600` |
| Design variable | no prefix, named after its purpose | `--color-primary` |
| Private property | `--_` | `--_bg` |
| JS hook | `data-js` | `data-js="menu"` |

- Always reach elements with `>`, so a component never styles the elements of another component nested inside it. Write out the path for deeper elements: `> .header > .title`.
- Never style a bare one-word class (`.title { }`). It would leak into every component.
- Never use a `data-js` hook for styling, or a class as a JS hook.

## Variants and states

The component reads private properties. Variants and states change those properties instead of repeating the styles.

## No outer margin

A component never positions itself in its parent. Its root has no outer margin, fixed outer width, `align-self`, `grid-column`, or `position` that moves it. The parent or a layout (`.ui-stack`, `.ui-row`, `.ui-grid`, `.ui-shell`) decides this.

The exception is a component in the top layer, such as `.ui-dialog`. It has no parent to position it, so it sets its own width and centers itself.

## Tokens

`tokens.css` is a large set of raw values that the library and all projects can use: fonts, text sizes, weights, spacing, breakpoints, radii, and the Flexoki and Tailwind palettes. A token says what a value is, not what it is for. Not every token has to be in use.

## Style and Design Language

The design language is not decided yet. It needs more research, and in the end each project implements its own.

What the library provides is `design.css`: a small base set of variables that decide what the components look like, such as colors, radii and fonts. They mostly copy a token:

```css
--color-primary: light-dark(var(--tailwind-blue-700), var(--tailwind-blue-300));
--radius-control: var(--radius-lg);
```

- Components take colors, radii and fonts from `design.css`, never straight from a palette or the radius scale. Otherwise a project can't restyle them.
- Components may use the spacing, text size and weight tokens directly.
- Add a design variable when a component needs it, not in advance.

A project sets its own design language by overriding these variables on `:root`:

```css
@layer project {
  :root {
    --color-primary: light-dark(var(--flexoki-green-700), var(--flexoki-green-300));
    --color-on-primary: light-dark(var(--flexoki-paper), var(--flexoki-green-950));
    --radius-control: var(--radius-full);
  }
}
```

Colors use `light-dark()`, so they follow `color-scheme`. A single value applies to both modes. When changing a color, also check the `on-` color that is used on top of it.

## Browser support

Use features that are Baseline Widely Available.

## JavaScript

Use what the browser offers first (`<dialog>`, `<details>`, form validation), and add JS only for what is missing.

- JS finds its elements through `data-js`, with extra values in their own data attribute: `data-js="dialog-open" data-dialog="rename"`.
- Listen on `document` instead of on each element. Then there is nothing to initialize, and it also works for HTML that Astro or React adds later.
- Files are plain scripts without imports or exports. They work with `<script defer src>` (also when opening `index.html` without a server) and with `import ".../dialog.js"`.
- Guard with `typeof document !== 'undefined'`, because Astro and React can load the file on the server.

## Example

A shortened version of `src/components/card/card.css`:

```html
<article class="ui-card" data-variant="highlight">
  <h3 class="title">Title</h3>
  <div class="body">Text</div>
</article>
```

```css
@layer components {
  .ui-card {
    --_bg: var(--color-surface);
    --_border: var(--color-border);

    padding: var(--space-5);
    background: var(--_bg);
    border: 1px solid var(--_border);
    border-radius: var(--radius-surface);

    > .title { font-size: var(--text-lg); }

    &[data-variant="highlight"] {
      --_bg: var(--color-primary-subtle);
      --_border: var(--color-primary);
    }
  }
}
```

## Background

Some ideas come from [How I write CSS in 2024](https://jacobb.nyc/writing/how-i-write-css-in-2024): no build tooling, building up in layers, attributes for variants, and layouts as reusable presets.

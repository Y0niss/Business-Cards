# Business Card — Younis Ibrahim

One page, 15 themes. Arrows (or ← → keys / swipe) switch the theme; the palette button opens a theme picker.
Link to a theme directly with a hash, e.g. `index.html#vintage`.

```
index.html            card markup (one copy for all themes)
css/base.css          structure shared by every theme
css/themes/*.css      one file per theme (look only)
css/responsive.css    shared breakpoints
css/ui.css            page layout, arrows, theme button, picker popup
js/app.js             theme list + switching logic
*.html (old names)    redirect to index.html#theme so old links still work
```

Add a theme: create `css/themes/<id>.css`, add its `<link>` in `index.html`, its UI colours in `css/ui.css`, and one entry in `THEMES` in `js/app.js`.

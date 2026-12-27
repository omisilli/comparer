# comparer

Choose a few, see them side by side. A button on each card, a tray with
what is chosen, and a table: only the differences if you like, the names on
top as it scrolls, and a link that opens the same comparison for someone
else.

For watches, sofas, hotel rooms, plans — in this page each one is an
**item**. No dependencies.

```sh
npm install @plusguard/comparer
```

```ts
import { initComparer } from "@plusguard/comparer";
import "@plusguard/comparer/index.css";

initComparer(); // the whole page, parts rendered later too
```

Without a build step:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/comparer@1.1.2/index.css" />
<script type="module">
    import { initComparer } from "https://cdn.jsdelivr.net/npm/@plusguard/comparer@1.1.2/dist/index.js";
    initComparer();
</script>
```

## What it was made from

Two sites and a piece of research were studied first; the code is ours.

| | What we took from it |
| --- | --- |
| [Konyalı Saat](https://www.konyalisaat.com.tr/karsilastirma) — a watch shop ([its list](https://www.konyalisaat.com.tr/erkek-saatleri)) | The mark on each card; the tray at the corner with its "2/4", made small with one press; "Only the differences" and their number; the cart button right under the price |
| [Apple, Compare iPhone](https://www.apple.com/iphone/compare/) | Another item chosen from the top of its own column, without going back to the list |
| [Baymard Institute, comparison tools](https://baymard.com/blog/user-friendly-comparison-tools) | Names, pictures and prices that stay on top: without them people lose track of which column is which |

And one thing of our own: the chosen items are in the address, so a
comparison can be sent.

## The cards

`data-pg-comparer` goes on an element around everything — `<body>` will do.
Each card says which item it is, and which of its parts are to be
remembered:

```html
<body data-pg-comparer data-pg-comparer-max="6">
    <article data-pg-comparer-item="conquest">
        <img data-pg-comparer-field="image" src="conquest.jpg" alt="…" />
        <h2><a data-pg-comparer-field="link" href="/watches/conquest"><span data-pg-comparer-field="name">Conquest</span></a></h2>
        <p data-pg-comparer-field="price">93.500 TL</p>
        <button type="button" data-pg-comparer-toggle aria-label="Compare Conquest">⇄</button>
    </article>
    …
</body>
```

- **A field** is any name you like. An `<img>` gives its address, an `<a>`
  its address, anything else its text. `name` is the one the package itself
  reads, for the lists of items.
- **The button** gets `aria-pressed="true"` when its item is chosen: style
  that. In a card that is itself a link, the link isn't followed.

## The tray

On every page — in the layout. Hidden until something is chosen, and on the
page that has the table.

```html
<aside data-pg-comparer-tray hidden>
    <!-- small: one button -->
    <button type="button" data-pg-comparer-tray-toggle data-pg-comparer-tray-pill hidden>
        Compare <b data-pg-comparer-count></b>
    </button>

    <!-- open -->
    <div data-pg-comparer-tray-body>
        <b data-pg-comparer-count></b>/<span data-pg-comparer-limit></span>
        <button type="button" data-pg-comparer-clear>Clear</button>
        <button type="button" data-pg-comparer-tray-toggle aria-label="Make the tray small">⌄</button>

        <ul data-pg-comparer-slots>
            <template data-pg-comparer-slot>
                <li>
                    <img data-pg-comparer-field="image" alt="" />
                    <span data-pg-comparer-field="name"></span>
                    <button type="button" data-pg-comparer-remove aria-label="Take out">×</button>
                </li>
            </template>
            <template data-pg-comparer-slot-empty><li>+</li></template>
        </ul>

        <a data-pg-comparer-go href="/compare">Compare</a>
    </div>
</aside>

<p role="status" data-pg-comparer-notice hidden><span data-pg-comparer-limit></span> at most: take one out first.</p>
```

- The slot's markup is yours; the fields of the same name are filled in. A
  `+` that leads somewhere is a link in the empty slot's markup.
- `data-pg-comparer-go` has `aria-disabled="true"` until two are chosen
  (`data-pg-comparer-min`), and carries the choice:
  `/compare?compare=conquest,ballade`.
- **Full:** pressing one more chooses nothing; the notice shows for four
  seconds. The group has `data-pg-comparer-full` meanwhile.
- `data-pg-comparer-tray="minimised"`: small to begin with. After that, as
  the visitor left it.

### How many at most

**Six, unless you say otherwise.** It is one attribute, on the group:

```html
<body data-pg-comparer>                             <!-- 6 -->
<body data-pg-comparer data-pg-comparer-max="3">    <!-- 3 -->
<body data-pg-comparer data-pg-comparer-max="none"> <!-- no limit -->
```

Any number will do. With `none` one is always let in: `-full` is never
written, the notice never shows, `-limit` says `∞` and the tray has one empty
place after the last. Write the same on every page: a page with a smaller
limit keeps the first ones and lets the others go, those of a link too. It
can be changed while the page is open; the examples have buttons for it.

More than fit are swiped, one at a time, in the tray and in the table.

**Remembered** in the browser (`localStorage`): the next page, a reload and
the other tabs have the same choice. An item's fields are kept with it, so
the tray can show an item that isn't on the page; a new price is picked up
the next time its card is seen. `data-pg-comparer-remember="off"`: nothing is
kept.

## The table

An ordinary table, a column for each item. The chosen ones show, in the
order they were chosen.

```html
<label><input type="checkbox" data-pg-comparer-differences /> Only the differences</label>
<b data-pg-comparer-difference-count></b> differences
<button type="button" data-pg-comparer-clear>Clear the list</button>

<div data-pg-comparer-scroll>
    <table data-pg-comparer-table>
        <thead>
            <tr>
                <td>Features</td>
                <th scope="col" data-pg-comparer-column="conquest">
                    <img data-pg-comparer-field="image" src="conquest.jpg" alt="…" />
                    <span data-pg-comparer-field="name">Conquest</span>
                    <button type="button" data-pg-comparer-remove aria-label="Take out Conquest">×</button>
                    <span data-pg-comparer-field="price">93.500 TL</span>
                    <button type="button">Add to cart</button>
                    <select data-pg-comparer-swap aria-label="Another instead of Conquest"></select>
                </th>
                …
            </tr>
        </thead>
        <tbody>
            <tr data-pg-comparer-section><th scope="rowgroup">Case</th></tr>
            <tr><th scope="row">Size</th><td>34 mm</td><td>29 mm</td>…</tr>
            <tr><th scope="row">Guarantee</th><td data-pg-comparer-value="24">2 years</td>…</tr>
        </tbody>
    </table>
</div>

<p data-pg-comparer-empty hidden>Nothing to compare yet.</p>
```

- **Differences:** a row whose values aren't all the same has
  `data-pg-comparer-differs`. The text is what is compared, capitals and
  spaces aside; a cell's `data-pg-comparer-value` is compared instead of it —
  for an icon, or "2 years" beside "24 months".
- A row none of the chosen has a value for (empty, `-`, `—`) is hidden, and
  a section left with no rows.
- Only the `<tbody>`'s rows are compared: not the heads, nor a `<tfoot>` if
  there is one. The cart button goes under the price, in the head, so that
  one who has decided needn't go down the table; what it does is the site's.
- **`data-pg-comparer-swap`** — a select in a column: another item in its
  place; one that is already in the table trades places with it.
  **`data-pg-comparer-add`** — a select anywhere: one more. Both are filled
  with the table's items; options of your own are left as they are.
- The first cell of every row is the label. From 48rem it is a column that
  stays at the left. On a phone every value has it on top of itself instead
  and takes it along as it is swiped, so two items have the whole width. The
  package writes it there, from the row's first cell; its look is
  `[data-pg-comparer-label]::before`. A section's title stays where it is.

### Swiped, one at a time

When the columns are wider than the page, the mouse drags them as a finger
does: press anywhere on the table, pull to the left or to the right.
**Each time it goes on by one column**, however far it was pulled, so none is
missed. What the drag began on — a link, a button — isn't pressed. Up and
down still select text and scroll the page. A trackpad stops at each column
too.

The names on top are dragged as well, and a tray's slots when they are
longer than the tray: lay them in one row, with `overflow-x: auto`.

**Arrows** do the same, one column for each press:

```html
<button type="button" data-pg-comparer-prev aria-label="The one before">‹</button>
<button type="button" data-pg-comparer-next aria-label="The next one">›</button>
```

Put them in the names on top, beside the table's box, or both. They are
hidden while every column is in view, and one that has come to its end has
`aria-disabled="true"`. The table's box's parent has `--pg-comparer-head`,
the height of the table's heads: for an arrow in it,
`top: calc(var(--pg-comparer-head) / 2)` is their middle. Three columns are in view on a computer, two on a
tablet and a phone (`--pg-comparer-view`): a fourth, or a third, and the
arrows are there.

From 48rem the scrollbar is under the columns only, not under the labels
(Firefox has its own, all along). Its colour is the text's, lighter; another
one: `[data-pg-comparer-scroll]::-webkit-scrollbar-thumb`.

On a phone, let the table's box be as wide as the screen and give the room
inside, not around it: what is swiped then goes to the screen's edge.

```css
.comparison { --pg-comparer-side: 1rem; }
```

`data-pg-comparer-swipes` is on what can be dragged, `-dragging` while it is.

### The names on top

Beside the table's box, in the same parent:

```html
<div data-pg-comparer-bar>
    <div>
        <ul data-pg-comparer-slots>
            <template data-pg-comparer-slot>
                <li>
                    <img data-pg-comparer-field="image" alt="" />
                    <b data-pg-comparer-field="name"></b>
                    <span data-pg-comparer-field="code"></span>
                    <span data-pg-comparer-field="price"></span>
                    <button type="button">Add to cart</button>
                </li>
            </template>
        </ul>
    </div>
</div>
<div data-pg-comparer-scroll>…</div>
```

It shows once the table's own heads have scrolled away, its columns over the
table's, swiped with them. Under a sticky site header:
`--pg-comparer-top: 4rem`. A `data-pg-comparer-swap` in its slot works there
too.

The cart button there, as in the heads, is the site's: the item it is for is
`button.closest("[data-pg-comparer-chosen]").dataset.pgComparerChosen`.

### A large catalogue

A shop with thousands of items doesn't write them all into the table. The
link carries the choice, so the server can write only those:
`/compare?compare=conquest,ballade`. For an item added later on that page, the
package asks:

```ts
document.addEventListener("pg-comparer:need", async (event) => {
    event.preventDefault(); // we will bring them
    const { ids, fail } = event.detail;
    try {
        addColumns(await getWatches(ids)); // into the table: the package sees them
    } catch {
        fail(); // all of them; fail(["ballade"]): this one
    }
});
```

If one is no longer sold, take it out: `setCompared(ids)`. A select with
options of your own lists what can be added; the ones chosen are `disabled`
in it.

Nobody listening, the items without a column are left out of the choice —
unless the table has a waiting column (below): then they wait. One who comes
to listen late, a React component for one, calls `initComparer()` once more
and is asked.

### A column on its way

Until it is there, a grey column can stand in its place. Its markup is
yours, in the table, one head and one value:

```html
<table data-pg-comparer-table>
    <template data-pg-comparer-waiting>
        <th scope="col">
            <div class="grey-photo">
                <p data-pg-comparer-failed hidden>
                    It couldn't come. <button type="button" data-pg-comparer-retry>Try again</button>
                </p>
            </div>
            <span data-pg-comparer-field="name"></span>
            <span data-pg-comparer-field="price"></span>
            <button type="button" data-pg-comparer-remove aria-label="Take it out">×</button>
        </th>
        <td><span class="grey-line"></span></td>
    </template>
    …
```

- **What is known is written in it**: the fields its card gave, or its name
  in a select of yours. Give it the real head's parts and heights, and
  nothing moves when that one comes.
- **On its way:** its cells and the table have `aria-busy="true"`, its head
  `data-pg-comparer-column-state="waiting"`. Grey only then:
  `[aria-busy="true"] .grey-line { … }`.
- **It couldn't come:** the state is `failed`, and the element with
  `data-pg-comparer-failed` shows. "Try again" asks for that one; a retry
  button outside the columns, for all. The connection back, it asks by
  itself. The other columns go on, and are compared among themselves.
- **From the server, before any script:** it knows from the link which are
  chosen, so it can write their grey columns itself — each head with
  `data-pg-comparer-column="id"` and
  `data-pg-comparer-column-state="waiting"`, and on the table
  `data-pg-comparer-ready` and `style="--pg-comparer-columns: 2"`.
  The package takes them over, and out.

### Pictures

- A card's picture is large; the tray's and the names' on top are small.
  `data-pg-comparer-src` on the card's `<img>` names a smaller file for
  them:
  `<img data-pg-comparer-field="image" data-pg-comparer-src="conquest-160.jpg" src="conquest.jpg" alt="…" />`
- Every item in the table? `loading="lazy"` on the heads' pictures: only the
  chosen ones are fetched.

## Links: send a comparison

`data-pg-comparer-address` on the group, on the table's page:

| Value | |
| --- | --- |
| absent | The address is neither read nor written |
| `read` | A link opens the comparison it names |
| `write` | That too, and the address follows the choice: copy it, send it |

`?compare=conquest,ballade` — the items, in order. `&compare-view=differences` —
only the differences. It is replaced, not a new step for the Back button.

Opening someone's link doesn't lose your own choice: yours stays kept until
you change something there.

**Search engines:** every combination is an address of its own. Give the
page one `<link rel="canonical" href="/compare">`.

## Groups

Watches aren't compared with straps. A value is a group, with its own choice,
its own tray and its own table:

```html
<main data-pg-comparer="watches">…</main>
<main data-pg-comparer="straps" data-pg-comparer-max="3">…</main>
```

A part belongs to the nearest `data-pg-comparer` around it; two elements with
the same value are one group. A named group's key in the address is
`?compare-watches=`.

## CSS

The package lays the columns out, hides what isn't chosen and keeps the
names on top. The look is the site's. On the table's parent or above:

| Variable | Default | |
| --- | --- | --- |
| `--pg-comparer-view` | `2`; from 64rem `3` | How many columns are in view when there are more than that. Fewer share the place |
| `--pg-comparer-side` | `0px` | The room at both sides of the table; from 48rem at the labels' side only, so the last column ends as the others do |
| `--pg-comparer-label` | `12rem` | The labels' column, from 48rem |
| `--pg-comparer-top` | `0px` | Where the names stick: the site header's height |

The label stays while the values go under it: give it a background, from
48rem. Without scripts the whole table shows.

## Attributes

| On the group | Default | |
| --- | --- | --- |
| `data-pg-comparer` | | A group; its value, its name |
| `data-pg-comparer-max` | `6` | How many at most; `none`: no limit |
| `data-pg-comparer-min` | `2` | How many before Compare can be pressed |
| `data-pg-comparer-address` | — | `read` · `write` |
| `data-pg-comparer-remember` | on | `off`: not kept in the browser |

| Parts | |
| --- | --- |
| `data-pg-comparer-item="id"` | A card |
| `data-pg-comparer-field="name"` | A part of it to remember; in a slot, where it goes |
| `data-pg-comparer-toggle` | Chooses the card's item, or takes it out |
| `data-pg-comparer-tray`, `-tray-body`, `-tray-pill`, `-tray-toggle` | The tray: open, small, the button between them |
| `data-pg-comparer-slots`, `-slot`, `-slot-empty` | A list of the chosen: its markup, and an empty place's |
| `data-pg-comparer-remove`, `-clear`, `-go` | Takes one out; all; to the table |
| `data-pg-comparer-count`, `-limit` | How many; how many at most |
| `data-pg-comparer-notice` | Shown for a while when it is full |
| `data-pg-comparer-scroll`, `-table`, `-column="id"`, `-section` | The table, an item's head, a row that is a title |
| `data-pg-comparer-value` | A cell: compared instead of its text |
| `data-pg-comparer-bar` | The names on top |
| `data-pg-comparer-prev`, `-next` | Buttons: one column back, one on |
| `data-pg-comparer-differences`, `-difference-count` | Only the differences (a checkbox or a button); their number |
| `data-pg-comparer-swap`, `-add` | The selects |
| `data-pg-comparer-empty` | Shown when nothing is chosen |
| `data-pg-comparer-waiting` | In the table: the markup of [a column on its way](#a-column-on-its-way) |
| `data-pg-comparer-failed`, `-retry` | In that column: shown when it couldn't come; asks again |
| `data-pg-comparer-src` | On an `<img>` that is a field: the smaller file to remember |

| Written by the package | |
| --- | --- |
| `data-pg-comparer-any`, `data-pg-comparer-full` | On the group: one is chosen; no more can be |
| `data-pg-comparer-differs` | On a row |
| `data-pg-comparer-label` | On a value: its row's label, shown over it on a phone |
| `data-pg-comparer-minimised` | On the tray |
| `data-pg-comparer-shown` | On the bar |
| `data-pg-comparer-swipes`, `data-pg-comparer-dragging` | On the table's box and on slots: there is more to swipe; it is being dragged |
| `data-pg-comparer-ready` | On the table |
| `data-pg-comparer-chosen="id"`, `data-pg-comparer-spare` | On a slot |
| `data-pg-comparer-option` | On an option it wrote |
| `data-pg-comparer-column-state` | On a column's head: `waiting`, `failed`; absent once it is here. The server may write `waiting` |
| `data-pg-comparer-made="id"` | On a waiting column's cells it added |

## From code

```ts
import { getCompared, setCompared } from "@plusguard/comparer";

getCompared(); // ["conquest", "ballade"]
getCompared("straps");
setCompared(["conquest", "ballade"]); // more than the most: left out
```

Events, on `document`, with `detail: { group, ids }`:

| | |
| --- | --- |
| `pg-comparer:change` | The choice changed; all of it, in order |
| `pg-comparer:full` | One more was pressed |
| `pg-comparer:need` | Items without a column: [a large catalogue](#a-large-catalogue). `detail.fail(ids?)` too: they can't be had. Its type: `ComparerNeed` |

`initComparer()` returns a function that stops it.

## React (Next)

```tsx
"use client";
import { useEffect } from "react";
import { initComparer } from "@plusguard/comparer";
import "@plusguard/comparer/index.css";

export function ComparerInit() {
    useEffect(() => initComparer(), []);
    return null;
}
```

Once, in the layout, with the tray. The attributes are the same, written
with an empty value: `data-pg-comparer-toggle=""`.

- **The slots' markup** is a hidden element in place of the `<template>`,
  which React doesn't fill: `<li data-pg-comparer-slot="" hidden>…</li>`.
- **The waiting column's**: a hidden body of the table,
  `<tbody data-pg-comparer-waiting="" hidden><tr><th>…</th><td>…</td></tr></tbody>`.
  The columns are React's: bring one by adding it to the state, and never
  touch the cells the package added.
- **Listening in a component:** add the listener in an effect and call
  `initComparer()` in it too, its return value in the cleanup. Whichever
  came first, you are asked for what is still to come.
- **`next/link`** goes to its own `href`, without the items the package adds
  to it. The choice is kept in the browser, so the table is right all the
  same; if the server is to write it, use an `<a>`.
- A component of your own that needs the choice: the `useCompared` hook in
  [the example](examples/react/Example.tsx).

## Accessibility

The card's button is a toggle (`aria-pressed`), the tray's says
`aria-expanded`. When an item is taken out of a tray the next one's button
has the focus. The table is laid out as a grid, which takes a table's
meaning away for screen readers: the package gives the roles back.

## Example

Two pages, as in a shop: the list and the table.

- [examples/static](examples/static) — HTML. `node pages.mjs` writes both
  pages from [watches.json](examples/watches.json).
- [examples/react](examples/react/Example.tsx) — the same, in React.

The table's page has a switch for the other watches: all in the page, from a
server, or not to be had.

Nine watches from [Konyalı Saat](https://www.konyalisaat.com.tr): their
sizes, movements and prices are from its product pages, December 2026. Where
a page doesn't say, the table has a dash.

## In practice, with our other packages

The same two pages as we would build them on a site:
[`examples/in-practice/static`](examples/in-practice/static/index.html)
(written by its own [`pages.mjs`](examples/in-practice/static/pages.mjs)),
[`examples/in-practice/react`](examples/in-practice/react/Example.tsx), and
the look they share, [`example.css`](examples/in-practice/example.css).

| Package          | Does there                                                              |
| ---------------- | ----------------------------------------------------------------------- |
| skeleton         | A shine over each picture's box; the columns of the watches still to come |
| image            | A picture's box is grey until its file is there, and stays so if it fails |
| loading-progress | The line at the top: a page opened, a watch added                       |
| scrollbar, Lenis | The page's scroll and its bar; can be left out                          |

The list's words are never grey: they are in the page's HTML, as a search
engine reads them. The table has only the watches chosen: the link says
which, so their columns are there from the first paint, grey, and the real
ones come into the same places. The box at the top left is the demo's: how
long the made-up server takes.

## Licence

MIT, for the code. The pictures in `examples/images` were made by us for
Konyalı Saat; they are for this example only and aren't in the npm package.
The brands are their owners'.

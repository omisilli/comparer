// Writes index.html (the shop) and compare.html (the table) from
// ../watches.json — what a site's server would write. Run: node pages.mjs
import { readFileSync, writeFileSync } from "node:fs";

const VERSION = "1.0.0";
const CDN = `https://cdn.jsdelivr.net/npm/@plusguard/comparer@${VERSION}`;

const here = new URL("./", import.meta.url);
const { sections, watches } = JSON.parse(readFileSync(new URL("../watches.json", here), "utf8"));

const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
    compare: icon('<path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/>'),
    check: icon('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    close: icon('<path d="m6 6 12 12M18 6 6 18"/>'),
    down: icon('<path d="m6 9 6 6 6-6"/>'),
    prev: icon('<path d="m15 5-7 7 7 7"/>'),
    next: icon('<path d="m9 5 7 7-7 7"/>'),
    plus: icon('<path d="M12 5v14M5 12h14"/>'),
};

const page = (title, body) => `<!doctype html>
<!-- Written by pages.mjs from ../watches.json: change those, not this. -->
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
        <link rel="stylesheet" href="${CDN}/index.css" />
        <link rel="stylesheet" href="./example.css" />
        <script>
            // Light or dark before the first paint: the switch's choice — one for
            // every example — or the system's.
            (() => {
                let choice = "system";
                try {
                    choice = localStorage.getItem("pg-example-scheme") || "system";
                } catch {}
                const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
                document.documentElement.dataset.scheme = dark ? "dark" : "light";
            })();
        </script>
    </head>
${body}
        <script type="module">
            import { initComparer } from "${CDN}/dist/index.js";
            initComparer();
        </script>
    </body>
</html>
`;

// Each switch has its script right after it: its button is marked as it is
// first drawn, not once the page is all there.
const scheme = `<div class="scheme" role="group" aria-label="Colour scheme">
                <button type="button" data-scheme-choice="system">System</button>
                <button type="button" data-scheme-choice="light">Light</button>
                <button type="button" data-scheme-choice="dark">Dark</button>
            </div>
            <script>
                // The colour-scheme switch: one choice for every example, kept in this
                // browser — an example open in another tab follows it.
                (() => {
                    const key = "pg-example-scheme";
                    const root = document.documentElement;
                    const system = matchMedia("(prefers-color-scheme: dark)");
                    const buttons = document.querySelectorAll("[data-scheme-choice]");
                    let choice = "system";
                    try {
                        choice = localStorage.getItem(key) || "system";
                    } catch {}
                    const apply = () => {
                        const dark = choice === "dark" || (choice === "system" && system.matches);
                        root.dataset.scheme = dark ? "dark" : "light";
                        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.schemeChoice === choice)));
                    };
                    buttons.forEach((b) =>
                        b.addEventListener("click", () => {
                            choice = b.dataset.schemeChoice;
                            try {
                                localStorage.setItem(key, choice);
                            } catch {}
                            apply();
                        }),
                    );
                    system.addEventListener("change", apply);
                    addEventListener("storage", (e) => {
                        if (e.key !== key) return;
                        choice = e.newValue || "system";
                        apply();
                    });
                    apply();
                })();
            </script>`;

/* ---------- The shop ---------- */

const card = (s) => `
                <li class="card" id="${s.id}" data-pg-comparer-item="${s.id}">
                    <div class="card-photo">
                        <div class="pg-imageGroup"><img data-pg-comparer-field="image" src="../images/${s.id}.jpg" alt="${s.alt}" /></div>
                        <button type="button" class="pick" data-pg-comparer-toggle aria-label="Compare ${s.name}">${ICON.compare}${ICON.check}</button>
                    </div>
                    <p class="brand">${s.brand}</p>
                    <h2><a data-pg-comparer-field="link" href="./index.html#${s.id}"><span data-pg-comparer-field="name">${s.name}</span></a></h2>
                    <p class="code" data-pg-comparer-field="code">${s.code}</p>
                    <p class="price" data-pg-comparer-field="price">${s.price}</p>
                </li>`;

// data-pg-comparer-max: how many at most. A site writes one; here three
// buttons set it, on both pages.
const setting = `<div class="setting" role="group" aria-label="How many at most">
                <span>How many at most:</span>
                <button type="button" data-max="3">3</button>
                <button type="button" data-max="6">6</button>
                <button type="button" data-max="none">No limit</button>
            </div>
            <script>
                // The example's own: how many at most, the same on both pages.
                (() => {
                    const buttons = document.querySelectorAll("[data-max]");
                    const setMax = (max) => {
                        document.body.dataset.pgComparerMax = max;
                        buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.max === max)));
                    };
                    buttons.forEach((b) => b.addEventListener("click", () => {
                        setMax(b.dataset.max);
                        try {
                            localStorage.setItem("pg-comparer-example-max", b.dataset.max);
                        } catch {}
                    }));
                    let kept = null;
                    try {
                        kept = localStorage.getItem("pg-comparer-example-max");
                    } catch {}
                    setMax(kept || "6");
                })();
            </script>`;

const shop = page(
    "Watches — comparer",
    `    <body data-pg-comparer data-pg-comparer-max="6">
        <header class="intro">
            <h1>comparer</h1>
            <p>
                Press the arrows on two watches or more: they gather in the tray, on every page and after a reload too.
                <b>Compare</b> opens them side by side.
            </p>
            <p class="links">
                Links that open a comparison:
                <a href="./compare.html?compare=conquest,ballade">Conquest and Ballade</a> ·
                <a href="./compare.html?compare=primaluna,mini-dolcevita,le-locle&amp;compare-view=differences">three, only their differences</a> ·
                <a href="./compare.html?compare=conquest,la-grande-classique,mini-dolcevita,primaluna,le-locle,ballade">six, to swipe</a>
            </p>
            ${scheme}
        </header>

        <main class="shop">
            ${setting}
            <ul class="cards">${watches.map(card).join("")}
            </ul>
        </main>

        <p class="notice" role="status" data-pg-comparer-notice hidden>
            <span data-pg-comparer-limit>6</span> watches at most: take one out first.
        </p>

        <aside class="tray" aria-label="Chosen to compare" data-pg-comparer-tray hidden>
            <button type="button" class="tray-pill" data-pg-comparer-tray-toggle data-pg-comparer-tray-pill hidden>
                ${ICON.compare}Compare<b data-pg-comparer-count>0</b>
            </button>
            <div class="tray-body" data-pg-comparer-tray-body>
                <div class="tray-head">
                    <p>Compare <b><span data-pg-comparer-count>0</span>/<span data-pg-comparer-limit>6</span></b></p>
                    <button type="button" class="quiet" data-pg-comparer-clear>Clear</button>
                    <button type="button" class="tray-down" data-pg-comparer-tray-toggle aria-label="Make the tray small">${ICON.down}</button>
                </div>
                <ul class="slots" data-pg-comparer-slots>
                    <template data-pg-comparer-slot>
                        <li class="slot">
                            <div class="pg-imageGroup"><img data-pg-comparer-field="image" alt="" /></div>
                            <span class="visually-hidden" data-pg-comparer-field="name"></span>
                            <button type="button" class="slot-out" data-pg-comparer-remove aria-label="Take out">${ICON.close}</button>
                        </li>
                    </template>
                    <template data-pg-comparer-slot-empty>
                        <li class="slot slot-empty" aria-hidden="true">${ICON.plus}</li>
                    </template>
                </ul>
                <a class="button" data-pg-comparer-go href="./compare.html">Compare</a>
            </div>
        </aside>
`,
);

/* ---------- The comparison ---------- */

// In the names on top and beside the pictures: one watch back, one on.
const arrows = `<button type="button" class="arrow arrow-prev" data-pg-comparer-prev aria-label="The watch before" hidden>${ICON.prev}</button>
                        <button type="button" class="arrow arrow-next" data-pg-comparer-next aria-label="The next watch" hidden>${ICON.next}</button>`;
const head = (s) => `
                                <th scope="col" data-pg-comparer-column="${s.id}">
                                    <label class="select"><span class="visually-hidden">Another watch instead of ${s.name}</span><select data-pg-comparer-swap></select></label>
                                    <div class="head-photo">
                                        <div class="pg-imageGroup"><img data-pg-comparer-field="image" src="../images/${s.id}.jpg" alt="${s.alt}" /></div>
                                        <button type="button" class="slot-out" data-pg-comparer-remove aria-label="Take out ${s.name}">${ICON.close}</button>
                                    </div>
                                    <span class="brand">${s.brand}</span>
                                    <a class="head-name" data-pg-comparer-field="link" href="./index.html#${s.id}"><span data-pg-comparer-field="name">${s.name}</span></a>
                                    <span class="code" data-pg-comparer-field="code">${s.code}</span>
                                    <span class="price" data-pg-comparer-field="price">${s.price}</span>
                                    <button type="button" class="button">Add to cart</button>
                                </th>`;
const section = ({ title, rows }) => `
                            <tr class="section" data-pg-comparer-section><th scope="rowgroup">${title}</th></tr>${rows
                                .map(
                                    (row) => `
                            <tr><th scope="row">${row}</th>${watches.map((s) => `<td>${s.values[row]}</td>`).join("")}</tr>`,
                                )
                                .join("")}`;

const comparison = page(
    "Watches, side by side — comparer",
    `    <body data-pg-comparer data-pg-comparer-max="6" data-pg-comparer-address="write">
        <main class="comparison">
            <header class="comparison-head">
                <div>
                    <p class="links"><a href="./index.html">← All watches</a></p>
                    <h1>Watches, side by side</h1>
                    <p>The address follows what you choose: copy it, send it, it opens the same.</p>
                    ${setting}
                </div>
                ${scheme}
            </header>

            <div class="tools">
                <label class="check"><input type="checkbox" data-pg-comparer-differences />Only the differences</label>
                <p class="differences"><b data-pg-comparer-difference-count>0</b> differences</p>
                <label class="select select-add"><span class="visually-hidden">Add a watch</span><select data-pg-comparer-add><option value="">Add a watch</option></select></label>
                <button type="button" class="quiet" data-pg-comparer-clear>Clear the list</button>
            </div>

            <div class="table">
                <!-- The names on top, once the table's own have scrolled away. -->
                <div data-pg-comparer-bar>
                    <div class="on-top">
                        <span class="features">Features</span>
                        <ul data-pg-comparer-slots>
                            <template data-pg-comparer-slot>
                                <li class="top-item">
                                    <div class="pg-imageGroup"><img data-pg-comparer-field="image" alt="" /></div>
                                    <span class="top-name"><b data-pg-comparer-field="name"></b><span class="code" data-pg-comparer-field="code"></span><span class="top-price" data-pg-comparer-field="price"></span></span>
                                    <button type="button" class="top-cart">${icon(`<path d="M5.5 8h13l1 12.5h-15z M8.75 10.5V7a3.25 3.25 0 0 1 6.5 0v3.5" />`)}<span class="visually-hidden">Add <span data-pg-comparer-field="name"></span> to cart</span></button>
                                </li>
                            </template>
                        </ul>
                        ${arrows}
                    </div>
                </div>
                <div data-pg-comparer-scroll>
                    <table data-pg-comparer-table>
                        <caption class="visually-hidden">The chosen watches, side by side</caption>
                        <thead>
                            <tr>
                                <td><span class="features">Features</span></td>${watches.map(head).join("")}
                            </tr>
                        </thead>
                        <tbody>${sections.map(section).join("")}
                        </tbody>
                    </table>
                </div>
                ${arrows.replaceAll("                        <", "                <")}
            </div>

            <div class="empty" data-pg-comparer-empty hidden>
                <p>Nothing to compare yet.</p>
                <a class="button" href="./index.html">Choose from all watches</a>
            </div>
        </main>
`,
);

writeFileSync(new URL("./index.html", here), shop);
writeFileSync(new URL("./compare.html", here), comparison);
console.log(`index.html, compare.html: ${watches.length} watches`);

// Writes index.html (the shop) and compare.html (the table) from
// ../../watches.json — what a site's server would write. Run: node pages.mjs
import { readFileSync, writeFileSync } from "node:fs";

const NPM = "https://cdn.jsdelivr.net/npm";
const CDN = `${NPM}/@plusguard/comparer@1.1.3`;
const IMAGE = `${NPM}/@plusguard/image@2.1.2`;
const SKELETON = `${NPM}/@plusguard/skeleton@2.0.3`;
const LINE = `${NPM}/@plusguard/loading-progress@1.3.2`;
const BAR = `${NPM}/@plusguard/scrollbar@1.1.4`;
const LENIS = `${NPM}/lenis@1.3.26`;

const here = new URL("./", import.meta.url);
const { sections, watches } = JSON.parse(readFileSync(new URL("../../watches.json", here), "utf8"));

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

// A picture: AVIF, a JPEG beside it, in two widths; `sizes` is how wide it is
// shown. data-pg-comparer-src: the small one, for the tray and the names on top.
const photo = (s, sizes, lazy) => `<picture><source type="image/avif" srcset="../../images/${s.id}-240.avif 240w, ../../images/${s.id}.avif 480w" sizes="${sizes}" /><img data-pg-image data-pg-comparer-field="image" data-pg-comparer-src="../../images/${s.id}-160.jpg" src="../../images/${s.id}.jpg" srcset="../../images/${s.id}-240.jpg 240w, ../../images/${s.id}.jpg 480w" sizes="${sizes}" alt="${s.alt}" width="480" height="480"${lazy ? ' loading="lazy"' : ""} /></picture>`;
const IN_CARD = "(min-width: 80rem) 25rem, (min-width: 48rem) 33vw, 50vw";
const IN_HEAD = "(min-width: 48rem) 14rem, 50vw";

const page = (title, body, script) => `<!doctype html>
<!-- Written by pages.mjs from ../../watches.json: change those, not this.

     comparer, in practice: the same pages as examples/static, the way we would
     build them on a site — with our other packages doing their part:

     skeleton           a shine over each picture's box until its file is there; the
                          columns of the watches still to come
     image              each picture's box is grey until its file is there, and
                          stays so if it fails
     loading-progress   the line along the top: until the pictures, or the
                          columns, are there; from page to page; while a watch
                          is added
     scrollbar, Lenis   Plus Scroll: the page's scroll and its bar — what we
                          recommend; the page works the same without them

     The shop's words are in its HTML, never grey: that is what a search engine
     reads. The table has only the watches chosen: the link says which.

     On the skeleton every site of ours has: .pg-body > .pg-bodyUp + .pg-bodyDown. -->
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${title}</title>
        <link rel="stylesheet" href="${CDN}/index.css" />
        <link rel="stylesheet" href="${LENIS}/dist/lenis.css" />
        <link rel="stylesheet" href="${IMAGE}/index.css" />
        <link rel="stylesheet" href="${SKELETON}/index.css" />
        <link rel="stylesheet" href="${LINE}/index.css" />
        <link rel="stylesheet" href="${BAR}/index.css" />
        <link rel="stylesheet" href="../example.css" />
        <!-- Demo only, with demo.js below. -->
        <link rel="stylesheet" href="../demo.css" />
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
            import { ${script && "getCompared, setCompared, "}initComparer } from "${CDN}/dist/index.js";
            import { initImage } from "${IMAGE}/dist/index.js";
            import { initLoadingProgress${script && ", startLoading"} } from "${LINE}/dist/index.js";
            import { initScrollbar } from "${BAR}/dist/index.js";
${script}
            /* ---------- The packages, side by side — none knows the others ---------- */

            initLoadingProgress();
            initImage();
            initComparer();
            initScrollbar();

            // Plus Scroll — Lenis with our own bar. A glide stops on a press on the bar.
            if (localStorage.getItem("pg-comparer-in-practice-lenis") !== "off") {
                import("${LENIS}/dist/lenis.mjs").then(({ default: Lenis }) => {
                    const lenis = new Lenis({ autoRaf: true });
                    document.querySelector('[data-pg-scrollbar=""]')?.addEventListener("pointerdown", () => lenis.scrollTo(lenis.scroll, { immediate: true }));
                });
            }
            document.querySelectorAll("[data-kept]").forEach((b) => {
                const name = "pg-comparer-in-practice-" + b.dataset.kept;
                b.setAttribute("aria-pressed", String(b.dataset.value === (localStorage.getItem(name) || "")));
                b.addEventListener("click", () => {
                    localStorage.setItem(name, b.dataset.value);
                    location.reload();
                });
            });
        </script>
    </body>
</html>
`;

// Over the page, outside .pg-body: the box, the line, the bar.
const over = `
        <!-- Demo only: the box at the top left — how long the made-up server
             takes. On a site, leave out demo.js and demo.css. -->
        <script src="demo.js"></script>

        <!-- Written "loading": it runs from the first paint, and fills once the
             page has loaded and nothing on it is aria-busy any more. -->
        <div data-pg-loading-progress data-pg-loading-progress-state="loading"></div>

        <!-- Our own bar along the edge. -->
        <div data-pg-scrollbar>
            <div data-pg-scrollbar-grip><div data-pg-scrollbar-thumb></div></div>
        </div>
        <!-- The example's switch: without it, the browser's own shows. Kept in this
             browser, not in the address: that is the comparison's. -->
        <script>
            if (localStorage.getItem("pg-comparer-in-practice-bar") === "off") document.currentScript.previousElementSibling.remove();
        </script>
`;
const footer = `
            <div class="pg-bodyDown">
                <footer class="foot">@plusguard/comparer</footer>
            </div>
        </div>
`;
const plus = `<div class="setting" role="group" aria-label="Smooth scroll">
                <span>Smooth scroll:</span>
                <button type="button" data-kept="lenis" data-value="">With Lenis</button>
                <button type="button" data-kept="lenis" data-value="off">Without Lenis</button>
            </div>
            <div class="setting" role="group" aria-label="Scrollbar">
                <span>Scrollbar:</span>
                <button type="button" data-kept="bar" data-value="">Our scrollbar</button>
                <button type="button" data-kept="bar" data-value="off">The browser's</button>
            </div>`;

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

const card = (s, i) => `
                <li class="card" id="${s.id}" data-pg-comparer-item="${s.id}">
                    <div class="card-photo">
                        <div class="pg-imageGroup" data-pg-image-frame data-pg-skeleton>${photo(s, IN_CARD, i > 5)}</div>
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
    "Watches — comparer, in practice",
    `    <body data-pg-comparer data-pg-comparer-max="6">${over}
        <!-- .pg-body, the skeleton: the page in .pg-bodyUp, the footer in
             .pg-bodyDown. What is fixed over the page stands outside it. -->
        <div class="pg-body">
        <main class="pg-bodyUp">
        <header class="intro">
            <h1>comparer</h1>
            <p>
                Press the arrows on two watches or more: they gather in the tray, on every page and after a reload too.
                <b>Compare</b> opens them side by side.
            </p>
            <p>
                The watches' words are in the page from the start; their pictures are grey until they are there. The table has only
                the watches chosen: grey columns first, what is known of each already in them.
            </p>
            <p class="links">
                Links that open a comparison:
                <a href="./compare.html?compare=conquest,ballade">Conquest and Ballade</a> ·
                <a href="./compare.html?compare=primaluna,mini-dolcevita,le-locle&amp;compare-view=differences">three, only their differences</a> ·
                <a href="./compare.html?compare=conquest,la-grande-classique,mini-dolcevita,primaluna,le-locle,ballade">six, to swipe</a>
            </p>
            ${scheme}
        </header>

        <div class="shop">
            ${setting}
            ${plus}
            <ul class="cards">${watches.map(card).join("")}
            </ul>
            <!-- Demo only: these pictures wait as long as the made-up server does. On a
                 site, leave this script out — they come as they come. -->
            <script>
                (() => {
                    const list = document.currentScript.previousElementSibling;
                    const files = [...list.querySelectorAll("source, img")].flatMap((el) =>
                        ["srcset", "src"].filter((name) => el.hasAttribute(name)).map((name) => {
                            const file = el.getAttribute(name);
                            el.removeAttribute(name);
                            return [el, name, file];
                        }),
                    );
                    list.setAttribute("aria-busy", "true");
                    setTimeout(() => {
                        files.forEach(([el, name, file]) => el.setAttribute(name, file));
                        list.removeAttribute("aria-busy");
                    }, window.pgDemo.ms);
                })();
            </script>
        </div>
        </main>${footer}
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
                            <div class="pg-imageGroup" data-pg-image-frame data-pg-skeleton><img data-pg-image data-pg-comparer-field="image" alt="" /></div>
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
    "",
);

/* ---------- The comparison ---------- */

// In the names on top and beside the pictures: one watch back, one on.
const arrows = `<button type="button" class="arrow arrow-prev" data-pg-comparer-prev aria-label="The watch before" hidden>${ICON.prev}</button>
                        <button type="button" class="arrow arrow-next" data-pg-comparer-next aria-label="The next watch" hidden>${ICON.next}</button>`;
const head = (s) => `
                                <th scope="col" data-pg-comparer-column="${s.id}">
                                    <label class="select"><span class="visually-hidden">Another watch instead of ${s.name}</span><select data-pg-comparer-swap>${options}</select></label>
                                    <div class="head-photo">
                                        <div class="pg-imageGroup" data-pg-image-frame data-pg-skeleton>${photo(s, IN_HEAD, true)}</div>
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
                            <tr><th scope="row">${row}</th></tr>`,
                                )
                                .join("")}`;

// The column of a watch that isn't in the page yet: the package puts it in its
// place, with what it knows of the watch.
const options = watches.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
const waiting = `<template data-pg-comparer-waiting>
                            <th scope="col">
                                <label class="select"><span class="visually-hidden">Another watch instead</span><select data-pg-comparer-swap>${options}</select></label>
                                <div class="head-photo">
                                    <div class="pg-imageGroup soon-photo" data-pg-skeleton>
                                        <p class="couldnt" role="status" data-pg-comparer-failed hidden>It couldn't come. <button type="button" data-pg-comparer-retry>Try again</button></p>
                                    </div>
                                    <button type="button" class="slot-out" data-pg-comparer-remove aria-label="Take it out">${ICON.close}</button>
                                </div>
                                <span class="brand soon" data-pg-skeleton="text" style="--w: 45%"></span>
                                <span class="head-name soon" data-pg-skeleton="text" data-pg-comparer-field="name"></span>
                                <span class="code soon" data-pg-skeleton="text" style="--w: 50%" data-pg-comparer-field="code"></span>
                                <span class="price soon" data-pg-skeleton="text" style="--w: 40%" data-pg-comparer-field="price"></span>
                                <button type="button" class="button" disabled>Add to cart</button>
                            </th>
                            <td><span class="soon" data-pg-skeleton="text"></span></td>
                        </template>`;

// A watch's column, for the page's script to write: {id}, {name} … are the watch's.
const markup = head({ id: "{id}", brand: "{brand}", name: "{name}", code: "{code}", price: "{price}", alt: "{alt}" });

const answers = `<div class="setting" role="group" aria-label="The server">
                        <span>The server:</span>
                        <button type="button" data-server="now" aria-pressed="true">Answers</button>
                        <button type="button" data-server="none" aria-pressed="false">Not at all</button>
                    </div>`;

// What the server would write: a folder of files has none, so here the page's own script.
const written = `<!-- On a site its server writes these: the link says which watches, so their
                     columns are in the page from the first paint, grey. -->
                <script>
                    (() => {
                        const table = document.currentScript.parentElement.querySelector("[data-pg-comparer-table]");
                        const grey = table.querySelector("[data-pg-comparer-waiting]").content;
                        const all = ${JSON.stringify(watches.map((s) => s.id))};
                        const ids = (new URLSearchParams(location.search).get("compare") || "")
                            .split(",")
                            .filter((id, i, list) => all.includes(id) && list.indexOf(id) === i)
                            .slice(0, parseInt(document.body.dataset.pgComparerMax) || undefined);
                        if (!ids.length) return;
                        ids.forEach((id, i) =>
                            [...table.rows].forEach((row, r) => {
                                if (row.matches("[data-pg-comparer-section]")) return;
                                const cell = grey.querySelector(r ? "td" : "th").cloneNode(true);
                                cell.style.order = i + 1;
                                cell.setAttribute("aria-busy", "true");
                                if (r) cell.setAttribute("data-pg-comparer-label", row.cells[0].textContent);
                                else {
                                    cell.setAttribute("data-pg-comparer-column", id);
                                    cell.setAttribute("data-pg-comparer-column-state", "waiting");
                                    const select = cell.querySelector("select");
                                    select.value = id;
                                    cell.querySelector(".head-name").textContent = select.selectedOptions[0].text;
                                }
                                row.append(cell);
                            }),
                        );
                        table.style.setProperty("--pg-comparer-columns", ids.length);
                        table.setAttribute("aria-busy", "true");
                        table.setAttribute("data-pg-comparer-ready", "");
                    })();
                </script>`;
const script = `
            /* ---------- What comes from the server ---------- */

            // The columns asked for: written into the table; the grey ones go. The
            // server is watches.json; demo only: it takes as long as the box at the top
            // left says, or doesn't answer at all.
            let server = "now";
            document.querySelectorAll("[data-server]").forEach((b) =>
                b.addEventListener("click", () => {
                    server = b.dataset.server;
                    document.querySelectorAll("[data-server]").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
                }),
            );
            const get = async (ids) => {
                await new Promise((done) => setTimeout(done, window.pgDemo.ms));
                if (server === "none") throw new TypeError("No connection");
                const answer = await fetch("../../watches.json");
                if (!answer.ok) throw new Error(answer.status);
                return (await answer.json()).watches.filter((watch) => ids.includes(watch.id));
            };

            const rows = [...document.querySelector("[data-pg-comparer-table]").rows].filter((row) => !row.matches("[data-pg-comparer-section]"));
            const markup = document.getElementById("column").innerHTML;
            const write = (watch) =>
                rows.forEach((row, i) => {
                    if (i) return row.insertCell().append(watch.values[row.cells[0].textContent] ?? "—");
                    row.insertAdjacentHTML("beforeend", markup.replace(/{(\\w+)}/g, (_, name) => watch[name].replace(/[&<"]/g, (c) => \`&#\${c.charCodeAt()};\`)));
                });

            document.addEventListener("pg-comparer:need", async (event) => {
                event.preventDefault();
                const { ids, fail } = event.detail;
                // The line runs, but for one that is here within 200ms.
                const done = startLoading({ delay: 200 });
                try {
                    const watches = await get(ids);
                    watches.forEach(write);
                    // One we don't have, or no longer: out of the choice.
                    const gone = ids.filter((id) => !watches.some((watch) => watch.id === id));
                    if (gone.length) setCompared(getCompared().filter((id) => !gone.includes(id)));
                } catch {
                    fail();
                }
                done();
            });
`;

const comparison = page(    "Watches, side by side — comparer, in practice",
    `    <body data-pg-comparer data-pg-comparer-max="6" data-pg-comparer-address="write">${over}
        <!-- .pg-body, the skeleton: the page in .pg-bodyUp, the footer in
             .pg-bodyDown. What is fixed over the page stands outside it. -->
        <div class="pg-body">
        <main class="pg-bodyUp">
        <div class="comparison">
            <header class="comparison-head">
                <div>
                    <p class="links"><a href="./index.html">← All watches</a></p>
                    <h1>Watches, side by side</h1>
                    <p>The address follows what you choose: copy it, send it, it opens the same.</p>
                    ${setting}
                    ${plus}
                    ${answers}
                </div>
                ${scheme}
            </header>

            <div class="tools">
                <label class="check"><input type="checkbox" data-pg-comparer-differences />Only the differences</label>
                <p class="differences"><b data-pg-comparer-difference-count>0</b> differences</p>
                <label class="select select-add"><span class="visually-hidden">Add a watch</span><select data-pg-comparer-add><option value="">Add a watch</option>${options}</select></label>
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
                                    <div class="pg-imageGroup" data-pg-image-frame data-pg-skeleton><img data-pg-image data-pg-comparer-field="image" alt="" /></div>
                                    <span class="top-name"><b class="soon" data-pg-skeleton="text" data-pg-comparer-field="name"></b><span class="code soon" data-pg-skeleton="text" data-pg-comparer-field="code"></span><span class="top-price soon" data-pg-skeleton="text" data-pg-comparer-field="price"></span></span>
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
                        ${waiting}
                        <thead>
                            <tr>
                                <td><span class="features">Features</span></td>
                            </tr>
                        </thead>
                        <tbody>${sections.map(section).join("")}
                        </tbody>
                    </table>
                </div>
                ${arrows.replaceAll("                        <", "                <")}
                ${written}
            </div>

            <div class="empty" data-pg-comparer-empty hidden>
                <p>Nothing to compare yet.</p>
                <a class="button" href="./index.html">Choose from all watches</a>
            </div>
        </div>
        </main>${footer}
        <!-- A watch's column, as the page's script writes it. -->
        <template id="column">${markup.replaceAll("\n                    ", "\n    ")}
        </template>
`,
    script,
);

writeFileSync(new URL("./index.html", here), shop);
writeFileSync(new URL("./compare.html", here), comparison);
console.log(`index.html, compare.html: ${watches.length} watches`);

"use client";

import { type ReactNode, useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { getCompared, initComparer } from "@plusguard/comparer";
import "@plusguard/comparer/index.css";
import "../static/example.css";
import data from "../watches.json";

/* Mount once, high in the tree: cards and tables rendered later are seen. */
export function ComparerInit() {
    useEffect(() => initComparer(), []);
    return null;
}

/** The ids chosen, for a component of your own. */
export function useCompared(group = "") {
    const [ids, setIds] = useState<string[]>([]);
    useEffect(() => {
        const read = () => setIds(getCompared(group));
        read();
        document.addEventListener("pg-comparer:change", read);
        return () => document.removeEventListener("pg-comparer:change", read);
    }, [group]);
    return ids;
}

/* ---------- The watches: what a site's API sends ---------- */

type Watch = { id: string; brand: string; name: string; code: string; price: string; alt: string; values: Record<string, string> };
type Section = { title: string; rows: string[] };
const WATCHES: Watch[] = data.watches as unknown as Watch[];
const SECTIONS: Section[] = data.sections;

// Where the pictures are, and the two pages.
const photo = (s: Watch) => new URL(`../images/${s.id}.jpg`, import.meta.url).href;
const SHOP = "?";
const COMPARE = "?view=compare";

/* ---------- Icons ---------- */

const Icon = ({ children }: { children: ReactNode }) => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        {children}
    </svg>
);
const CompareIcon = () => (
    <Icon>
        <path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" />
    </Icon>
);
const CheckIcon = () => (
    <Icon>
        <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
);
const CloseIcon = () => (
    <Icon>
        <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
);
const BagIcon = () => (
    <Icon>
        <path d="M5.5 8h13l1 12.5h-15z M8.75 10.5V7a3.25 3.25 0 0 1 6.5 0v3.5" />
    </Icon>
);
const DownIcon = () => (
    <Icon>
        <path d="m6 9 6 6 6-6" />
    </Icon>
);
const PrevIcon = () => (
    <Icon>
        <path d="m15 5-7 7 7 7" />
    </Icon>
);
const NextIcon = () => (
    <Icon>
        <path d="m9 5 7 7-7 7" />
    </Icon>
);
const PlusIcon = () => (
    <Icon>
        <path d="M12 5v14M5 12h14" />
    </Icon>
);

/* ---------- The shop ---------- */

function Card({ watch }: { watch: Watch }) {
    return (
        <li className="card" id={watch.id} data-pg-comparer-item={watch.id}>
            <div className="card-photo">
                <div className="pg-imageGroup">
                    <img data-pg-comparer-field="image" src={photo(watch)} alt={watch.alt} />
                </div>
                <button type="button" className="pick" data-pg-comparer-toggle="" aria-label={`Compare ${watch.name}`}>
                    <CompareIcon />
                    <CheckIcon />
                </button>
            </div>
            <p className="brand">{watch.brand}</p>
            <h2>
                <a data-pg-comparer-field="link" href={`${SHOP}#${watch.id}`}>
                    <span data-pg-comparer-field="name">{watch.name}</span>
                </a>
            </h2>
            <p className="code" data-pg-comparer-field="code">
                {watch.code}
            </p>
            <p className="price" data-pg-comparer-field="price">
                {watch.price}
            </p>
        </li>
    );
}

/* The tray: in the layout, so that every page has it. The slots' markup is
   a hidden element, not a <template> — React doesn't fill a template. */
export function CompareTray() {
    return (
        <>
            <p className="notice" role="status" data-pg-comparer-notice="" hidden>
                <span data-pg-comparer-limit="" /> watches at most: take one out first.
            </p>
            <aside className="tray" aria-label="Chosen to compare" data-pg-comparer-tray="" hidden>
                <button type="button" className="tray-pill" data-pg-comparer-tray-toggle="" data-pg-comparer-tray-pill="" hidden>
                    <CompareIcon />
                    Compare
                    <b data-pg-comparer-count="" />
                </button>
                <div className="tray-body" data-pg-comparer-tray-body="">
                    <div className="tray-head">
                        <p>
                            Compare{" "}
                            <b>
                                <span data-pg-comparer-count="" />/<span data-pg-comparer-limit="" />
                            </b>
                        </p>
                        <button type="button" className="quiet" data-pg-comparer-clear="">
                            Clear
                        </button>
                        <button type="button" className="tray-down" data-pg-comparer-tray-toggle="" aria-label="Make the tray small">
                            <DownIcon />
                        </button>
                    </div>
                    <ul className="slots" data-pg-comparer-slots="">
                        <li className="slot" data-pg-comparer-slot="" hidden>
                            <div className="pg-imageGroup">
                                <img data-pg-comparer-field="image" alt="" />
                            </div>
                            <span className="visually-hidden" data-pg-comparer-field="name" />
                            <button type="button" className="slot-out" data-pg-comparer-remove="" aria-label="Take out">
                                <CloseIcon />
                            </button>
                        </li>
                        <li className="slot slot-empty" aria-hidden="true" data-pg-comparer-slot-empty="" hidden>
                            <PlusIcon />
                        </li>
                    </ul>
                    <a className="button" data-pg-comparer-go="" href={COMPARE}>
                        Compare
                    </a>
                </div>
            </aside>
        </>
    );
}

function Shop() {
    const [max, setMax] = useMax();
    return (
        <div data-pg-comparer="" data-pg-comparer-max={max}>
            <header className="intro">
                <h1>comparer</h1>
                <p>
                    Press the arrows on two watches or more: they gather in the tray, on every page and after a reload too.{" "}
                    <b>Compare</b> opens them side by side.
                </p>
                <p className="links">
                    Links that open a comparison: <a href={`${COMPARE}&compare=conquest,ballade`}>Conquest and Ballade</a> ·{" "}
                    <a href={`${COMPARE}&compare=primaluna,mini-dolcevita,le-locle&compare-view=differences`}>three, only their differences</a> ·{" "}
                    <a href={`${COMPARE}&compare=conquest,la-grande-classique,mini-dolcevita,primaluna,le-locle,ballade`}>six, to swipe</a>
                </p>
                <SchemeSwitch />
            </header>
            <main className="shop">
                <MaxSetting max={max} setMax={setMax} />
                <ul className="cards">
                    {WATCHES.map((s) => (
                        <Card key={s.id} watch={s} />
                    ))}
                </ul>
            </main>
            <CompareTray />
        </div>
    );
}

/* ---------- The comparison ---------- */

/* In the names on top and beside the pictures: one watch back, one on. */
function Arrows() {
    return (
        <>
            <button type="button" className="arrow arrow-prev" data-pg-comparer-prev="" aria-label="The watch before" hidden>
                <PrevIcon />
            </button>
            <button type="button" className="arrow arrow-next" data-pg-comparer-next="" aria-label="The next watch" hidden>
                <NextIcon />
            </button>
        </>
    );
}

function Comparison() {
    const [max, setMax] = useMax();
    return (
        <main className="comparison" data-pg-comparer="" data-pg-comparer-max={max} data-pg-comparer-address="write">
            <header className="comparison-head">
                <div>
                    <p className="links">
                        <a href={SHOP}>← All watches</a>
                    </p>
                    <h1>Watches, side by side</h1>
                    <p>The address follows what you choose: copy it, send it, it opens the same.</p>
                    <MaxSetting max={max} setMax={setMax} />
                </div>
                <SchemeSwitch />
            </header>

            <div className="tools">
                <label className="check">
                    <input type="checkbox" data-pg-comparer-differences="" />
                    Only the differences
                </label>
                <p className="differences">
                    <b data-pg-comparer-difference-count="" /> differences
                </p>
                <label className="select select-add">
                    <span className="visually-hidden">Add a watch</span>
                    <select data-pg-comparer-add="">
                        <option value="">Add a watch</option>
                    </select>
                </label>
                <button type="button" className="quiet" data-pg-comparer-clear="">
                    Clear the list
                </button>
            </div>

            <div className="table">
                {/* The names on top, once the table's own have scrolled away. */}
                <div data-pg-comparer-bar="">
                    <div className="on-top">
                        <span className="features">Features</span>
                        <ul data-pg-comparer-slots="">
                            <li className="top-item" data-pg-comparer-slot="" hidden>
                                <div className="pg-imageGroup">
                                    <img data-pg-comparer-field="image" alt="" />
                                </div>
                                <span className="top-name">
                                    <b data-pg-comparer-field="name" />
                                    <span className="code" data-pg-comparer-field="code" />
                                    <span className="top-price" data-pg-comparer-field="price" />
                                </span>
                                <button type="button" className="top-cart">
                                    <BagIcon />
                                    <span className="visually-hidden">
                                        Add <span data-pg-comparer-field="name" /> to cart
                                    </span>
                                </button>
                            </li>
                        </ul>
                        <Arrows />
                    </div>
                </div>
                <div data-pg-comparer-scroll="">
                    <table data-pg-comparer-table="">
                        <caption className="visually-hidden">The chosen watches, side by side</caption>
                        <thead>
                            <tr>
                                <td>
                                    <span className="features">Features</span>
                                </td>
                                {WATCHES.map((s) => (
                                    <th key={s.id} scope="col" data-pg-comparer-column={s.id}>
                                        <label className="select">
                                            <span className="visually-hidden">Another watch instead of {s.name}</span>
                                            <select data-pg-comparer-swap="" />
                                        </label>
                                        <div className="head-photo">
                                            <div className="pg-imageGroup">
                                                <img data-pg-comparer-field="image" src={photo(s)} alt={s.alt} />
                                            </div>
                                            <button type="button" className="slot-out" data-pg-comparer-remove="" aria-label={`Take out ${s.name}`}>
                                                <CloseIcon />
                                            </button>
                                        </div>
                                        <span className="brand">{s.brand}</span>
                                        <a className="head-name" data-pg-comparer-field="link" href={`${SHOP}#${s.id}`}>
                                            <span data-pg-comparer-field="name">{s.name}</span>
                                        </a>
                                        <span className="code" data-pg-comparer-field="code">
                                            {s.code}
                                        </span>
                                        <span className="price" data-pg-comparer-field="price">
                                            {s.price}
                                        </span>
                                        <button type="button" className="button">
                                            Add to cart
                                        </button>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {SECTIONS.flatMap(({ title, rows }) => [
                                <tr key={`section ${title}`} className="section" data-pg-comparer-section="">
                                    <th scope="rowgroup">{title}</th>
                                </tr>,
                                ...rows.map((row) => (
                                    <tr key={row}>
                                        <th scope="row">{row}</th>
                                        {WATCHES.map((s) => (
                                            <td key={s.id}>{s.values[row]}</td>
                                        ))}
                                    </tr>
                                )),
                            ])}
                        </tbody>
                    </table>
                </div>
                <Arrows />
            </div>

            <div className="empty" data-pg-comparer-empty="" hidden>
                <p>Nothing to compare yet.</p>
                <a className="button" href={SHOP}>
                    Choose from all watches
                </a>
            </div>
        </main>
    );
}

/* ---------- The example's own: how many at most ---------- */

/* data-pg-comparer-max: a site writes one; here three buttons set it, the
   same on both pages. The pages are only drawn in the browser (see Example):
   what is kept can be read at once. */
const useMax = () => useKept("pg-comparer-example-max", "6");
function MaxSetting({ max, setMax }: { max: string; setMax: (value: string) => void }) {
    return (
        <div className="setting" role="group" aria-label="How many at most">
            <span>How many at most:</span>
            {["3", "6", "none"].map((n) => (
                <button key={n} type="button" aria-pressed={n === max} onClick={() => setMax(n)}>
                    {n === "none" ? "No limit" : n}
                </button>
            ))}
        </div>
    );
}

/* ---------- The example's own: what this browser remembers ---------- */

/* Read as it is first drawn, so no button is marked and then another; on a
   server, the fallback. A page open in another tab follows. */
function useKept(key: string, fallback: string) {
    const value = useSyncExternalStore(
        listen,
        () => localStorage.getItem(key) || fallback,
        () => fallback,
    );
    const set = (next: string) => {
        localStorage.setItem(key, next);
        dispatchEvent(new Event("pg-example:kept"));
    };
    return [value, set] as const;
}
function listen(changed: () => void) {
    addEventListener("storage", changed);
    addEventListener("pg-example:kept", changed);
    return () => {
        removeEventListener("storage", changed);
        removeEventListener("pg-example:kept", changed);
    };
}

/* ---------- The example's own: the colour scheme ---------- */

function SchemeSwitch() {
    const [choice, setChoice] = useKept("pg-example-scheme", "system");
    // Before the paint, not after it: no flash of the other one.
    useLayoutEffect(() => {
        const system = matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const dark = choice === "dark" || (choice === "system" && system.matches);
            document.documentElement.dataset.scheme = dark ? "dark" : "light";
        };
        apply();
        system.addEventListener("change", apply);
        return () => system.removeEventListener("change", apply);
    }, [choice]);
    return (
        <div className="scheme" role="group" aria-label="Colour scheme">
            {["system", "light", "dark"].map((c) => (
                <button
                    key={c}
                    type="button"
                    aria-pressed={c === choice}
                    onClick={() => setChoice(c)}
                >
                    {c[0].toUpperCase() + c.slice(1)}
                </button>
            ))}
        </div>
    );
}

/* Two pages in one here, by the address; in a site, two routes. */
export default function Example() {
    const [view, setView] = useState("");
    useEffect(() => setView(new URLSearchParams(location.search).get("view") || "shop"), []);
    return (
        <>
            <ComparerInit />
            {view === "shop" && <Shop />}
            {view === "compare" && <Comparison />}
        </>
    );
}

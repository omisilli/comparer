"use client";

import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { type ComparerNeed, getCompared, initComparer, setCompared } from "@plusguard/comparer";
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

// Where the pictures are — in Next, public/images — and the two pages.
const IMAGES = "/images";
/* A picture: AVIF, a JPEG beside it, in two widths; `sizes` is how wide it is shown.
   data-pg-comparer-src: the small one, for the tray and the names on top. */
function Photo({ watch: s, sizes, lazy }: { watch: Watch; sizes: string; lazy?: boolean }) {
    return (
        <picture>
            <source type="image/avif" srcSet={`${IMAGES}/${s.id}-240.avif 240w, ${IMAGES}/${s.id}.avif 480w`} sizes={sizes} />
            <img
                data-pg-comparer-field="image"
                data-pg-comparer-src={`${IMAGES}/${s.id}-160.jpg`}
                src={`${IMAGES}/${s.id}.jpg`}
                srcSet={`${IMAGES}/${s.id}-240.jpg 240w, ${IMAGES}/${s.id}.jpg 480w`}
                sizes={sizes}
                alt={s.alt}
                width={480}
                height={480}
                loading={lazy ? "lazy" : undefined}
            />
        </picture>
    );
}
const IN_CARD = "(min-width: 80rem) 25rem, (min-width: 48rem) 33vw, 50vw";
const IN_HEAD = "(min-width: 48rem) 14rem, 50vw";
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

function Card({ watch, lazy }: { watch: Watch; lazy?: boolean }) {
    return (
        <li className="card" id={watch.id} data-pg-comparer-item={watch.id}>
            <div className="card-photo">
                <div className="pg-imageGroup">
                    <Photo watch={watch} sizes={IN_CARD} lazy={lazy} />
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
                    {WATCHES.map((s, i) => (
                        <Card key={s.id} watch={s} lazy={i > 5} />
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

/* Every watch, for the selects: those whose column isn't in the page too. */
const Options = () => WATCHES.map((s) => (
    <option key={s.id} value={s.id}>
        {s.name}
    </option>
));

/* The column of a watch that isn't in the page yet: the package puts it in its place, with
   what it knows of the watch. A hidden body of the table, not a <template>: React doesn't
   fill one. */
const wide = (w: string) => ({ "--w": w }) as CSSProperties;
function WaitingColumn() {
    return (
        <tbody data-pg-comparer-waiting="" hidden>
            <tr>
                <th scope="col">
                    <label className="select">
                        <span className="visually-hidden">Another watch instead</span>
                        <select data-pg-comparer-swap="">
                            <Options />
                        </select>
                    </label>
                    <div className="head-photo">
                        <div className="pg-imageGroup soon-photo">
                            <p className="couldnt" role="status" data-pg-comparer-failed="" hidden>
                                It couldn&apos;t come.{" "}
                                <button type="button" data-pg-comparer-retry="">
                                    Try again
                                </button>
                            </p>
                        </div>
                        <button type="button" className="slot-out" data-pg-comparer-remove="" aria-label="Take it out">
                            <CloseIcon />
                        </button>
                    </div>
                    <span className="brand soon" style={wide("45%")} />
                    <span className="head-name soon" data-pg-comparer-field="name" />
                    <span className="code soon" style={wide("50%")} data-pg-comparer-field="code" />
                    <span className="price soon" style={wide("40%")} data-pg-comparer-field="price" />
                    <button type="button" className="button" disabled>
                        Add to cart
                    </button>
                </th>
                <td>
                    <span className="soon" />
                </td>
            </tr>
        </tbody>
    );
}

/* The example's own: a server. "page": every watch has its column; else only those chosen,
   and one asked for is there a second later — or can't be had. On a site: fetch it. */
type From = "page" | "server" | "none";
function useColumns(from: From) {
    const [here, setHere] = useState<string[]>([]);
    useEffect(() => {
        const have = (id: string) => WATCHES.some((s) => s.id === id);
        const onNeed = (event: Event) => {
            event.preventDefault();
            const { ids, fail } = (event as CustomEvent<ComparerNeed>).detail;
            setTimeout(() => {
                if (from === "none") return fail();
                setHere((now) => [...now, ...ids.filter(have)]);
                // One we don't have, or no longer: out of the choice.
                if (!ids.every(have)) setCompared(getCompared().filter(have));
            }, from === "page" ? 0 : 1000);
        };
        document.addEventListener("pg-comparer:need", onNeed);
        // Listening now: started once more, it asks for what it still waits for —
        // whichever came first, this page or ComparerInit.
        const stop = initComparer();
        return () => {
            document.removeEventListener("pg-comparer:need", onNeed);
            stop();
        };
    }, [from]);
    return { columns: from === "page" ? WATCHES : WATCHES.filter((s) => here.includes(s.id)), setHere };
}

function Comparison() {
    const [max, setMax] = useMax();
    const [from, setFrom] = useState<From>("page");
    const { columns, setHere } = useColumns(from);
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
                    <div className="setting" role="group" aria-label="The other watches">
                        <span>The other watches:</span>
                        {(
                            [
                                ["page", "In the page"],
                                ["server", "From a server"],
                                ["none", "Can't be had"],
                            ] as const
                        ).map(([value, name]) => (
                            <button
                                key={value}
                                type="button"
                                aria-pressed={value === from}
                                onClick={() => {
                                    if (from === "page") setHere(getCompared());
                                    setFrom(value);
                                }}
                            >
                                {name}
                            </button>
                        ))}
                    </div>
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
                        <Options />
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
                        <WaitingColumn />
                        <thead>
                            <tr>
                                <td>
                                    <span className="features">Features</span>
                                </td>
                                {columns.map((s) => (
                                    <th key={s.id} scope="col" data-pg-comparer-column={s.id}>
                                        <label className="select">
                                            <span className="visually-hidden">Another watch instead of {s.name}</span>
                                            <select data-pg-comparer-swap="">
                                                <Options />
                                            </select>
                                        </label>
                                        <div className="head-photo">
                                            <div className="pg-imageGroup">
                                                <Photo watch={s} sizes={IN_HEAD} lazy />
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
                                        {columns.map((s) => (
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
   same on both pages. */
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

/* Two pages in one here, by the address; in a site, two routes. In Next, read on the
   server, so that the watches are in the HTML:

     // app/watches/page.tsx
     export default async function Page({ searchParams }) {
         return <Example view={(await searchParams).view} />;
     } */
export default function Example({ view = "shop" }: { view?: string }) {
    return (
        <>
            <ComparerInit />
            {view === "compare" ? <Comparison /> : <Shop />}
        </>
    );
}

"use client";

import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { type ComparerNeed, getCompared, initComparer, setCompared } from "@plusguard/comparer";
import { initImage } from "@plusguard/image";
import { initLoadingProgress, startLoading } from "@plusguard/loading-progress";
import { initScrollbar } from "@plusguard/scrollbar";
import "lenis/dist/lenis.css";
import "@plusguard/comparer/index.css";
import "@plusguard/image/index.css";
import "@plusguard/skeleton/index.css";
import "@plusguard/loading-progress/index.css";
import "@plusguard/scrollbar/index.css";
import "../example.css";
import data from "../../watches.json";
// Demo only: the box at the top left. On a site, leave both out.
import { DemoWait, readWait } from "./DemoWait";
import "../demo.css";

/*
 * comparer, in practice: the same pages as examples/static, the way we would build them
 * on a site — with our other packages doing their part.
 *
 *   skeleton           a shine over each picture's box until its file is there; the
 *                      columns of the watches still to come
 *   image              each picture's box is grey until its file is there, and stays
 *                      so if it fails
 *   loading-progress   the line along the top: until the pictures, or the columns, are
 *                      there; from page to page; while a watch is added
 *   scrollbar, Lenis   Plus Scroll: the page's scroll and its bar — what we
 *                      recommend; the page works the same without them
 *
 * The shop's words are in its HTML, never grey: that is what a search engine reads. The
 * table has only the watches chosen. The link says which, so on Next the server draws
 * their columns grey, there from the first paint:
 *
 *   // app/watches/page.tsx
 *   export default async function Page({ searchParams }) {
 *       const { view, compare } = await searchParams;
 *       return <InPractice view={view} compare={compare} />;
 *   }
 *
 * On the skeleton every site of ours has: .pg-body > .pg-bodyUp + .pg-bodyDown. Mount
 * once, high in the tree — the root layout:
 *
 *   <body>
 *       <LoadingLine />
 *       <PlusGuard />
 *       <SmoothScroll />
 *       <Bar />
 *       <div className="pg-body">…</div>
 *   </body>
 *
 * On Next, loading-progress wants to hear of a route change as well: doneLoading(), in
 * its README.
 */
export function PlusGuard() {
    useLayoutEffect(() => {
        const stops = [initLoadingProgress(), initImage(), initComparer(), initScrollbar()];
        return () => stops.reverse().forEach((stop) => stop());
    }, []);
    return null;
}

/* Written "loading": it runs from the first paint, and fills once the page has loaded and
   nothing on it is aria-busy any more. */
export function LoadingLine() {
    return <div data-pg-loading-progress="" data-pg-loading-progress-state="loading" suppressHydrationWarning />;
}

/* Plus Scroll, recommended: Lenis and our own bar. A glide stops on a press on the bar. */
export function SmoothScroll() {
    return (
        <ReactLenis root options={{ autoRaf: true }}>
            <LenisHands />
        </ReactLenis>
    );
}

function LenisHands() {
    const lenis = useLenis();
    useEffect(() => {
        if (!lenis) return;
        const onPress = (e: PointerEvent) => {
            if ((e.target as Element).closest('[data-pg-scrollbar=""]')) lenis.scrollTo(lenis.scroll, { immediate: true });
        };
        addEventListener("pointerdown", onPress, true);
        return () => removeEventListener("pointerdown", onPress, true);
    }, [lenis]);
    return null;
}

/* The page's bar: the strip along the edge, the grip you hold, the thumb you see. Left
   out, the browser's own shows. */
export function Bar() {
    return (
        <div data-pg-scrollbar="">
            <div data-pg-scrollbar-grip="">
                <div data-pg-scrollbar-thumb="" />
            </div>
        </div>
    );
}

/* Demo only: the shop's pictures wait as long as the made-up server does. On a site, leave
   this out — they come as they come. */
function useHeld(): boolean {
    const [held, setHeld] = useState(true);
    useEffect(() => {
        const timer = setTimeout(setHeld, readWait(), false);
        return () => clearTimeout(timer);
    }, []);
    return held;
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
function Photo({ watch: s, sizes, lazy, held }: { watch: Watch; sizes: string; lazy?: boolean; held?: boolean }) {
    return (
        <picture>
            <source type="image/avif" srcSet={held ? undefined : `${IMAGES}/${s.id}-240.avif 240w, ${IMAGES}/${s.id}.avif 480w`} sizes={sizes} />
            <img
                data-pg-image=""
                data-pg-comparer-field="image"
                data-pg-comparer-src={`${IMAGES}/${s.id}-160.jpg`}
                src={held ? undefined : `${IMAGES}/${s.id}.jpg`}
                srcSet={held ? undefined : `${IMAGES}/${s.id}-240.jpg 240w, ${IMAGES}/${s.id}.jpg 480w`}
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

function Card({ watch, lazy, held }: { watch: Watch; lazy?: boolean; held: boolean }) {
    return (
        <li className="card" id={watch.id} data-pg-comparer-item={watch.id}>
            <div className="card-photo">
                <div className="pg-imageGroup" data-pg-image-frame="" data-pg-skeleton="">
                    <Photo watch={watch} sizes={IN_CARD} lazy={lazy} held={held} />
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
                            <div className="pg-imageGroup" data-pg-image-frame="" data-pg-skeleton="">
                                <img data-pg-image="" data-pg-comparer-field="image" alt="" />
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
    const held = useHeld();
    return (
        <div data-pg-comparer="" data-pg-comparer-max={max}>
            <div className="pg-body">
                <main className="pg-bodyUp">
                    <header className="intro">
                        <h1>comparer</h1>
                        <p>
                            Press the arrows on two watches or more: they gather in the tray, on every page and after a reload too.{" "}
                            <b>Compare</b> opens them side by side.
                        </p>
                        <p>
                            The watches&apos; words are in the page from the start; their pictures are grey until they are there. The
                            table has only the watches chosen: grey columns first, what is known of each already in them.
                        </p>
                        <p className="links">
                            Links that open a comparison: <a href={`${COMPARE}&compare=conquest,ballade`}>Conquest and Ballade</a> ·{" "}
                            <a href={`${COMPARE}&compare=primaluna,mini-dolcevita,le-locle&compare-view=differences`}>three, only their differences</a> ·{" "}
                            <a href={`${COMPARE}&compare=conquest,la-grande-classique,mini-dolcevita,primaluna,le-locle,ballade`}>six, to swipe</a>
                        </p>
                        <SchemeSwitch />
                    </header>
                    <div className="shop">
                        <MaxSetting max={max} setMax={setMax} />
                        <PlusSettings />
                        <ul className="cards" aria-busy={held || undefined}>
                            {WATCHES.map((s, i) => (
                                <Card key={s.id} watch={s} lazy={i > 5} held={held} />
                            ))}
                        </ul>
                    </div>
                </main>
                <Footer />
            </div>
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
function WaitingHead({ id, ...rest }: { id?: string } & Record<string, unknown>) {
    return (
        <th scope="col" {...rest}>
            <label className="select">
                <span className="visually-hidden">Another watch instead</span>
                <select data-pg-comparer-swap="" defaultValue={id}>
                    <Options />
                </select>
            </label>
            <div className="head-photo">
                <div className="pg-imageGroup soon-photo" data-pg-skeleton="">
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
            <span className="brand soon" data-pg-skeleton="text" style={wide("45%")} />
            <span className="head-name soon" data-pg-skeleton="text" data-pg-comparer-field="name" suppressHydrationWarning>
                {WATCHES.find((s) => s.id === id)?.name}
            </span>
            <span className="code soon" data-pg-skeleton="text" style={wide("50%")} data-pg-comparer-field="code" />
            <span className="price soon" data-pg-skeleton="text" style={wide("40%")} data-pg-comparer-field="price" />
            <button type="button" className="button" disabled>
                Add to cart
            </button>
        </th>
    );
}
const WaitingValue = (rest: Record<string, unknown>) => (
    <td {...rest}>
        <span className="soon" data-pg-skeleton="text" />
    </td>
);
function WaitingColumn() {
    return (
        <tbody data-pg-comparer-waiting="" hidden>
            <tr>
                <WaitingHead />
                <WaitingValue />
            </tr>
        </tbody>
    );
}
/* The ones of the link, drawn by the server: grey from the first paint, before the package
   is there. Each cell as the package would write it. */
const grey = (i: number, label?: string) => ({ "aria-busy": true, style: { order: i + 1 }, "data-pg-comparer-label": label });

/* Demo only: a server, made up — it answers after as long as the box at the top left says,
   or not at all. On a site: (await fetch(`/api/watches?ids=${ids}`)).json(). */
type Server = "now" | "none";
async function getWatches(ids: string[], server: Server): Promise<Watch[]> {
    await new Promise((done) => setTimeout(done, readWait()));
    if (server === "none") throw new TypeError("No connection");
    return WATCHES.filter((s) => ids.includes(s.id));
}

/* The watches whose columns are here: those comparer asked for, brought. */
function useColumns(server: Server) {
    const [columns, setColumns] = useState<Watch[]>([]);
    useEffect(() => {
        const onNeed = async (event: Event) => {
            event.preventDefault();
            const { ids, fail } = (event as CustomEvent<ComparerNeed>).detail;
            // The line runs, but for one that is here within 200ms.
            const done = startLoading({ delay: 200 });
            try {
                const watches = await getWatches(ids, server);
                setColumns((now) => [...now, ...watches.filter((s) => !now.includes(s))]);
                // One we don't have, or no longer: out of the choice.
                const gone = ids.filter((id) => !watches.some((s) => s.id === id));
                if (gone.length) setCompared(getCompared().filter((id) => !gone.includes(id)));
            } catch {
                fail();
            }
            done();
        };
        document.addEventListener("pg-comparer:need", onNeed);
        // Listening now: started once more, it asks for what it still waits for —
        // whichever came first, this page or the layout's PlusGuard.
        const stop = initComparer();
        return () => {
            document.removeEventListener("pg-comparer:need", onNeed);
            stop();
        };
    }, [server]);
    return columns;
}

function Comparison({ compare }: { compare: string }) {
    const [max, setMax] = useMax();
    const [server, setServer] = useState<Server>("now");
    const columns = useColumns(server);
    // What the link names, as the server first draws it.
    const [first] = useState(() =>
        compare
            .split(",")
            .filter((id, i, all) => WATCHES.some((s) => s.id === id) && all.indexOf(id) === i)
            .slice(0, 6),
    );
    const toCome = first.filter((id) => !columns.some((s) => s.id === id));
    return (
        <div data-pg-comparer="" data-pg-comparer-max={max} data-pg-comparer-address="write">
            <div className="pg-body">
                <main className="pg-bodyUp">
                    <div className="comparison">
                        <header className="comparison-head">
                            <div>
                                <p className="links">
                                    <a href={SHOP}>← All watches</a>
                                </p>
                                <h1>Watches, side by side</h1>
                                <p>The address follows what you choose: copy it, send it, it opens the same.</p>
                                <MaxSetting max={max} setMax={setMax} />
                                <PlusSettings />
                                <Setting
                                    label="The server"
                                    value={server}
                                    choices={[
                                        ["now", "Answers"],
                                        ["none", "Not at all"],
                                    ]}
                                    onChoose={(v) => setServer(v as Server)}
                                />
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
                                            <div className="pg-imageGroup" data-pg-image-frame="" data-pg-skeleton="">
                                                <img data-pg-image="" data-pg-comparer-field="image" alt="" />
                                            </div>
                                            <span className="top-name">
                                                <b className="soon" data-pg-skeleton="text" data-pg-comparer-field="name" />
                                                <span className="code soon" data-pg-skeleton="text" data-pg-comparer-field="code" />
                                                <span className="top-price soon" data-pg-skeleton="text" data-pg-comparer-field="price" />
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
                                <table
                                    data-pg-comparer-table=""
                                    data-pg-comparer-ready={first.length ? "" : undefined}
                                    aria-busy={first.length > 0 || undefined}
                                    style={first.length ? ({ "--pg-comparer-columns": first.length } as CSSProperties) : undefined}
                                >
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
                                                        <div className="pg-imageGroup" data-pg-image-frame="" data-pg-skeleton="">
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
                                            {toCome.map((id) => (
                                                <WaitingHead
                                                    key={id}
                                                    id={id}
                                                    data-pg-comparer-column={id}
                                                    data-pg-comparer-column-state="waiting"
                                                    {...grey(first.indexOf(id))}
                                                />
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
                                                    {toCome.map((id) => (
                                                        <WaitingValue key={id} {...grey(first.indexOf(id), row)} />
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
                    </div>
                </main>
                <Footer />
            </div>
        </div>
    );
}

/* ---------- The example's own: how many at most ---------- */

/* data-pg-comparer-max: a site writes one; here three buttons set it, the
   same on both pages. */
const useMax = () => useKept("pg-comparer-example-max", "6");
const MaxSetting = ({ max, setMax }: { max: string; setMax: (value: string) => void }) => (
    <Setting
        label="How many at most"
        value={max}
        choices={[
            ["3", "3"],
            ["6", "6"],
            ["none", "No limit"],
        ]}
        onChoose={setMax}
    />
);

/* Lenis and our bar: on unless switched off. */
const useLenisSetting = () => useKept("pg-comparer-in-practice-lenis", "");
const useBarSetting = () => useKept("pg-comparer-in-practice-bar", "");
function PlusSettings() {
    const [lenis, setLenis] = useLenisSetting();
    const [bar, setBar] = useBarSetting();
    return (
        <>
            <Setting
                label="Smooth scroll"
                value={lenis}
                choices={[
                    ["", "With Lenis"],
                    ["off", "Without Lenis"],
                ]}
                onChoose={setLenis}
            />
            <Setting
                label="Scrollbar"
                value={bar}
                choices={[
                    ["", "Our scrollbar"],
                    ["off", "The browser's"],
                ]}
                onChoose={setBar}
            />
        </>
    );
}

type SettingProps = { label: string; value: string; choices: [string, string][]; onChoose: (value: string) => void };
function Setting({ label, value, choices, onChoose }: SettingProps) {
    return (
        <div className="setting" role="group" aria-label={label}>
            <span>{label}:</span>
            {choices.map(([v, name]) => (
                <button key={v} type="button" aria-pressed={v === value} onClick={() => onChoose(v)}>
                    {name}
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

const Footer = () => (
    <div className="pg-bodyDown">
        <footer className="foot">@plusguard/comparer</footer>
    </div>
);

/* Two pages in one here, by the address; in a site, two routes. */
export default function InPractice({ view = "shop", compare = "" }: { view?: string; compare?: string }) {
    const [lenis] = useLenisSetting();
    const [bar] = useBarSetting();
    return (
        <>
            {/* Demo only: how long the made-up server takes. */}
            <DemoWait />
            <LoadingLine />
            <PlusGuard />
            {lenis !== "off" && <SmoothScroll />}
            {bar !== "off" && <Bar />}
            {/* .pg-body, the skeleton: the page in .pg-bodyUp, the footer in .pg-bodyDown.
                What is fixed over the page stands outside it. */}
            {view === "compare" ? <Comparison compare={compare} /> : <Shop />}
        </>
    );
}

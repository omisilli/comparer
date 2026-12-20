/*
 * comparer — choose a few, see them side by side: products, rooms, plans,
 * cars. Each is an item here.
 *
 * <body data-pg-comparer data-pg-comparer-max="6">
 *
 * A card, anywhere:
 *     <article data-pg-comparer-item="conquest">
 *         <img data-pg-comparer-field="image" src="…" />
 *         <h3 data-pg-comparer-field="name">Conquest</h3>
 *         <button data-pg-comparer-toggle>Compare</button>
 *     </article>
 *
 * The tray, on every page:
 *     <aside data-pg-comparer-tray hidden>
 *         <button data-pg-comparer-tray-toggle data-pg-comparer-tray-pill>…</button>
 *         <div data-pg-comparer-tray-body>
 *             <b data-pg-comparer-count></b>/<span data-pg-comparer-limit></span>
 *             <ul data-pg-comparer-slots>
 *                 <template data-pg-comparer-slot><li>
 *                     <img data-pg-comparer-field="image" />
 *                     <button data-pg-comparer-remove>×</button>
 *                 </li></template>
 *                 <template data-pg-comparer-slot-empty><li>+</li></template>
 *             </ul>
 *             <button data-pg-comparer-clear>Clear</button>
 *             <a data-pg-comparer-go href="/compare">Compare</a>
 *         </div>
 *     </aside>
 *
 * The table, on its page:
 *     <input type="checkbox" data-pg-comparer-differences />
 *     <b data-pg-comparer-difference-count></b> differences
 *     <div data-pg-comparer-bar><ul data-pg-comparer-slots>…</ul></div>
 *     <div data-pg-comparer-scroll><table data-pg-comparer-table>
 *         <thead><tr><td></td>
 *             <th data-pg-comparer-column="conquest">…</th> …
 *         </tr></thead>
 *         <tbody>
 *             <tr data-pg-comparer-section><th>Size</th></tr>
 *             <tr><th>Width</th><td>34 mm</td>…</tr>
 *         </tbody>
 *     </table></div>
 *
 * The group — data-pg-comparer's value: watches are compared with watches,
 * straps with straps. Each group has its own choice, shared by every part
 * of it on the page. None named: one group.
 *
 * The choice is kept in the browser (data-pg-comparer-remember="off": not),
 * so the tray is there on the next page, in other tabs too. With it, each
 * item's fields — an <img>'s address, an <a>'s, any other's text — so that
 * the tray can show an item that isn't on the page. Read again each time
 * the item is seen.
 *
 * Full — data-pg-comparer-max, 6 unless set, "none" without end: data-pg-comparer-full on the
 * group; a press on one more chooses nothing, data-pg-comparer-notice shows
 * for a while and pg-comparer:full is sent.
 *
 * The table holds a column for each item; the chosen ones show, in the
 * order chosen. A row whose values differ has data-pg-comparer-differs; one
 * no chosen item has a value for is hidden. The text is what is compared,
 * or a cell's data-pg-comparer-value. The <tfoot>'s rows aren't compared.
 *
 * A column missing — a large catalogue's — is asked for: pg-comparer:need,
 * its ids in detail.ids. Call preventDefault() and add the columns; the
 * table follows. Unanswered, the ids are left out.
 *
 * <button data-pg-comparer-prev>, <button data-pg-comparer-next>, in the bar
 * or beside the table's box: one column back, one on. Hidden when all are in
 * view.
 *
 * <select data-pg-comparer-swap> in a column: another item in its place.
 * <select data-pg-comparer-add>, anywhere: one more. Both filled from the
 * table's columns.
 *
 * The address — data-pg-comparer-address on the group: "read" — a link,
 * ?compare=conquest,ballade, opens that comparison; "write" — and the address
 * follows the choice, so it can be copied. Your own choice isn't lost to a
 * link: it is only replaced once you change something there.
 * data-pg-comparer-go always carries the ids. A named group's key is
 * ?compare-<group>=.
 *
 * Events, on document: pg-comparer:change, pg-comparer:full,
 * pg-comparer:need — detail: { group, ids }.
 */

export const VERSION = "1.0.0";

type Fields = Record<string, string>;
type Detail = { group: string; ids: string[] };

interface State {
    ids: string[];
    items: Map<string, Fields>;
    only: boolean;
    minimised: boolean;
    /** Opened from a link: shown, not kept, till the visitor changes it. */
    borrowed: boolean;
    /** Columns asked for: not asked again while they are on their way. */
    asked: Set<string>;
}

const P = "data-pg-comparer";
const at = (name: string) => `[${P}-${name}]`;
const NONE = /^[-–—]?$/;

const states = new Map<string, State>();
let running = 0;
let refresh: () => void = () => {};
let halt: () => void = () => {};

const keyOf = (group: string) => (group ? `compare-${group}` : "compare");
const storeOf = (group: string) => (group ? `pg-comparer-${group}` : "pg-comparer");
const rootsOf = (group: string) =>
    [...document.querySelectorAll<HTMLElement>(`[${P}]`)].filter((r) => r.getAttribute(P) === group);
/** A group's setting, from whichever of its elements has it. */
function setting(group: string, name: string): string | null {
    for (const root of rootsOf(group)) {
        const value = root.getAttribute(`${P}-${name}`);
        if (value !== null) return value;
    }
    return null;
}
const number = (value: string | null, fallback: number) => {
    const n = parseInt(value || "", 10);
    return n > 0 ? n : fallback;
};
/** How many at most: 6 unless set; "none": no end. */
const limitOf = (group: string) => {
    const value = setting(group, "max");
    return value?.trim() === "none" ? Infinity : number(value, 6);
};
const groupOf = (el: Element): string | null => {
    const root = el.closest(`[${P}]`);
    return root ? root.getAttribute(P) || "" : null;
};
/** A group's parts: those whose nearest data-pg-comparer is this group's. */
function parts(group: string, name: string): HTMLElement[] {
    return [...document.querySelectorAll<HTMLElement>(at(name))].filter((el) => groupOf(el) === group);
}
function send(name: string, detail: Detail): boolean {
    return document.dispatchEvent(new CustomEvent(`pg-comparer:${name}`, { detail, cancelable: true }));
}
/** Only what isn't so already: no needless change for others watching. */
function attr(el: Element, name: string, value: string | null) {
    if (value === null) el.removeAttribute(name);
    else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
}
function text(el: Element, value: string) {
    if (el.textContent !== value) el.textContent = value;
}

/* ---- What is kept ------------------------------------------------------ */

function read(group: string): { ids: string[]; items: [string, Fields][]; minimised: boolean } {
    const nothing = { ids: [], items: [], minimised: false };
    if (setting(group, "remember") === "off") return nothing;
    try {
        const kept = JSON.parse(localStorage.getItem(storeOf(group)) || "{}");
        if (!Array.isArray(kept.ids)) return nothing;
        return {
            ids: kept.ids.filter((id: unknown) => typeof id === "string"),
            items: Object.entries(kept.items || {}) as [string, Fields][],
            minimised: Boolean(kept.minimised),
        };
    } catch {
        return nothing;
    }
}
function keep(group: string, state: State) {
    if (state.borrowed || setting(group, "remember") === "off") return;
    const items: Record<string, Fields> = {};
    state.ids.forEach((id) => (items[id] = state.items.get(id) || {}));
    const value = JSON.stringify({ ids: state.ids, items, minimised: state.minimised });
    try {
        if (localStorage.getItem(storeOf(group)) !== value) localStorage.setItem(storeOf(group), value);
    } catch {
        /* Private mode, storage full: the choice lasts as long as the page. */
    }
}

function stateOf(group: string): State {
    let state = states.get(group);
    if (state) return state;
    const kept = read(group);
    const trays = parts(group, "tray");
    state = {
        ids: kept.ids,
        items: new Map(kept.items),
        only: false,
        minimised: kept.ids.length ? kept.minimised : trays.some((t) => t.getAttribute(`${P}-tray`) === "minimised"),
        borrowed: false,
        asked: new Set(),
    };
    if (setting(group, "address")) {
        const query = new URLSearchParams(location.search);
        const linked = query.get(keyOf(group));
        if (linked !== null) {
            const max = limitOf(group);
            const ids = [...new Set(linked.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, max);
            state.borrowed = ids.join() !== state.ids.join();
            state.ids = ids;
        }
        state.only = query.get(`${keyOf(group)}-view`) === "differences";
    }
    states.set(group, state);
    return state;
}

function writeAddress(group: string, state: State) {
    if (setting(group, "address") !== "write") return;
    // By hand, not URLSearchParams: its commas would be %2C.
    const key = keyOf(group);
    const rest = location.search
        .slice(1)
        .split("&")
        .filter((p) => p && p.split("=")[0] !== key && p.split("=")[0] !== `${key}-view`);
    if (state.ids.length) rest.push(`${key}=${state.ids.map(encodeURIComponent).join(",")}`);
    if (state.ids.length && state.only) rest.push(`${key}-view=differences`);
    const url = location.pathname + (rest.length ? `?${rest.join("&")}` : "") + location.hash;
    if (url !== location.pathname + location.search + location.hash) history.replaceState(history.state, "", url);
}

/* ---- The choice -------------------------------------------------------- */

function choose(group: string, ids: string[]) {
    const state = stateOf(group);
    if (ids.join() === state.ids.join()) return;
    state.ids = ids;
    state.borrowed = false;
    keep(group, state);
    refresh();
    send("change", { group, ids: [...ids] });
}

const notices = new WeakMap<Element, number>();
function full(group: string) {
    for (const el of parts(group, "notice")) {
        clearTimeout(notices.get(el));
        el.hidden = false;
        notices.set(el, window.setTimeout(() => (el.hidden = true), 4000));
    }
    send("full", { group, ids: [...stateOf(group).ids] });
}

function add(group: string, id: string) {
    const { ids } = stateOf(group);
    if (ids.includes(id)) return;
    if (ids.length >= limitOf(group)) full(group);
    else {
        choose(group, [...ids, id]);
        // The one just chosen is in sight, in a tray that scrolls too.
        for (const list of parts(group, "slots")) {
            if (list.closest(at("bar"))) continue;
            const node = [...list.children].find((el) => el.getAttribute(`${P}-chosen`) === id);
            if (!node) continue;
            const a = node.getBoundingClientRect();
            const b = list.getBoundingClientRect();
            if (a.right > b.right) list.scrollLeft += a.right - b.right;
            else if (a.left < b.left) list.scrollLeft += a.left - b.left;
        }
    }
}

/** The ids chosen, in order. */
export function getCompared(group = ""): string[] {
    return [...stateOf(group).ids];
}
/** Choose from code; more than data-pg-comparer-max are left out. */
export function setCompared(ids: string[], group = ""): void {
    choose(group, [...new Set(ids)].slice(0, limitOf(group)));
}

/* ---- An item's fields -------------------------------------------------- */

function fieldsOf(el: Element): Fields {
    const fields: Fields = {};
    const all = [...el.querySelectorAll<HTMLElement>(at("field"))];
    if (el.hasAttribute(`${P}-field`)) all.unshift(el as HTMLElement);
    for (const part of all) {
        const name = part.getAttribute(`${P}-field`) || "";
        if (part instanceof HTMLImageElement) {
            if (part.getAttribute("src")) fields[name] = part.src;
        } else if (part instanceof HTMLAnchorElement) {
            if (part.getAttribute("href")) fields[name] = part.href;
        } else fields[name] = (part.textContent || "").replace(/\s+/g, " ").trim();
    }
    return fields;
}
function fill(node: Element, fields: Fields) {
    const all = [...node.querySelectorAll<HTMLElement>(at("field"))];
    if (node.hasAttribute(`${P}-field`)) all.unshift(node as HTMLElement);
    for (const part of all) {
        const value = fields[part.getAttribute(`${P}-field`) || ""];
        if (part instanceof HTMLImageElement) {
            attr(part, "src", value || null);
            if (!part.hasAttribute("alt")) part.alt = "";
        } else if (part instanceof HTMLAnchorElement) attr(part, "href", value || null);
        else text(part, value || "");
    }
}

/* ---- Slots: the tray's, the bar's -------------------------------------- */

function copyOf(list: Element, name: string): HTMLElement | null {
    const source = list.querySelector<HTMLElement>(`:scope > ${at(name)}`);
    if (!source) return null;
    if (source instanceof HTMLTemplateElement) {
        const first = source.content.firstElementChild;
        return first ? (document.importNode(first, true) as HTMLElement) : null;
    }
    const copy = source.cloneNode(true) as HTMLElement;
    copy.removeAttribute(`${P}-${name}`);
    copy.hidden = false;
    return copy;
}
function drawSlots(list: HTMLElement, state: State, max: number) {
    const made = new Map<string, HTMLElement>();
    list.querySelectorAll<HTMLElement>(`:scope > ${at("chosen")}`).forEach((el) =>
        made.set(el.getAttribute(`${P}-chosen`) || "", el),
    );
    const wanted: HTMLElement[] = [];
    for (const id of state.ids) {
        let node = made.get(id) || null;
        made.delete(id);
        if (!node) {
            node = copyOf(list, "slot");
            node?.setAttribute(`${P}-chosen`, id);
        }
        if (!node) continue;
        fill(node, state.items.get(id) || {});
        wanted.push(node);
    }
    const spare = [...list.querySelectorAll<HTMLElement>(`:scope > ${at("spare")}`)];
    // Without end: one empty place after the last.
    const places = max === Infinity ? state.ids.length + 1 : max;
    for (let i = state.ids.length; i < places; i++) {
        const node = spare.shift() || copyOf(list, "slot-empty");
        if (!node) break;
        node.setAttribute(`${P}-spare`, "");
        wanted.push(node);
    }
    made.forEach((node) => node.remove());
    spare.forEach((node) => node.remove());
    // In order, moving only what isn't in its place.
    let after: Element | null = null;
    list.querySelectorAll(`:scope > :is(${at("slot")}, ${at("slot-empty")})`).forEach((el) => (after = el));
    for (const node of wanted) {
        const next: ChildNode | null = after ? (after as Element).nextElementSibling : list.firstElementChild;
        if (next !== node) list.insertBefore(node, next);
        after = node;
    }
}

/* ---- The table --------------------------------------------------------- */

const valueOf = (cell: Element) =>
    (cell.getAttribute(`${P}-value`) ?? cell.textContent ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase();

const columnsOf = (table: Element) => [...table.querySelectorAll<HTMLElement>(at("column"))];

/** Every item a table has a column for: its id and its name. */
function known(group: string): [string, string][] {
    const all = new Map<string, string>();
    const { items } = stateOf(group);
    for (const table of parts(group, "table"))
        for (const column of columnsOf(table)) {
            const id = column.getAttribute(`${P}-column`) || "";
            all.set(id, items.get(id)?.name || id);
        }
    return [...all];
}

const drawn = new WeakMap<HTMLElement, string>();
/**
 * The columns are about to change places. A browser keeps a snapped box on the
 * column it stopped at, and scrolls after it to its new place: the page opens
 * at the far end. Without snapping for a frame it forgets, and the box stays
 * where it is.
 */
function stay(box: HTMLElement | null) {
    if (!box) return;
    const from = box.scrollLeft;
    box.style.scrollSnapType = "none";
    requestAnimationFrame(() => {
        if (box.scrollLeft !== from && !box.hasAttribute(`${P}-dragging`)) box.scrollLeft = from;
        requestAnimationFrame(() => box.style.removeProperty("scroll-snap-type"));
    });
}

function drawTable(table: HTMLElement, state: State): number {
    // A grid is not a table to a screen reader: its roles, said out loud.
    attr(table, "role", "table");
    table.querySelectorAll("thead, tbody, tfoot").forEach((el) => attr(el, "role", "rowgroup"));
    const columns = columnsOf(table);
    const now = [...state.ids, "", ...columns.map((column) => column.getAttribute(`${P}-column`))].join();
    if (drawn.get(table) !== now) {
        drawn.set(table, now);
        stay(table.closest<HTMLElement>(at("scroll")));
    }
    const place = new Map<number, number>();
    let shown = 0;
    for (const column of columns) {
        const index = state.ids.indexOf(column.getAttribute(`${P}-column`) || "");
        place.set((column as HTMLTableCellElement).cellIndex, index);
        if (index >= 0) shown++;
    }
    const compare = shown > 1;
    let differing = 0;
    let section: HTMLElement | null = null;
    let filled = false;
    const closeSection = () => {
        if (section) section.hidden = !filled;
    };
    for (const row of [...table.querySelectorAll<HTMLTableRowElement>("tr")]) {
        attr(row, "role", "row");
        if (row.hasAttribute(`${P}-section`)) {
            closeSection();
            section = row;
            filled = false;
            [...row.cells].forEach((cell) => attr(cell, "role", "rowheader"));
            continue;
        }
        const inHead = row.parentElement?.tagName === "THEAD";
        const values: string[] = [];
        // On a phone each value has the row's label over it, and takes it along
        // as it is swiped: the CSS writes it from here.
        const label = inHead || place.has(0) ? "" : (row.cells[0]?.textContent || "").replace(/\s+/g, " ").trim();
        for (const cell of [...row.cells]) {
            const index = place.get(cell.cellIndex);
            if (index === undefined) {
                attr(cell, "role", cell.tagName === "TH" ? "rowheader" : "cell");
                continue;
            }
            attr(cell, "role", inHead && cell.tagName === "TH" ? "columnheader" : "cell");
            if (!inHead) attr(cell, `${P}-label`, label || null);
            cell.hidden = index < 0;
            const order = index < 0 ? "" : String(index + 1);
            if (cell.style.order !== order) cell.style.order = order;
            if (index >= 0) values.push(valueOf(cell));
        }
        if (row.parentElement?.tagName !== "TBODY") continue;
        const differs = compare && values.some((v) => v !== values[0]);
        const nothing = values.length > 0 && values.every((v) => NONE.test(v));
        if (differs) differing++;
        attr(row, `${P}-differs`, differs ? "" : null);
        row.hidden = nothing || (state.only && compare && !differs);
        if (!row.hidden) filled = true;
    }
    closeSection();
    table.style.setProperty("--pg-comparer-columns", String(Math.max(shown, 1)));
    attr(table, `${P}-ready`, "");
    return differing;
}

function fillSelect(select: HTMLSelectElement, options: [string, string][], chosen: string | null) {
    // The site's own options, or ours: those we wrote carry the mark.
    const own = [...select.options].some((o) => o.value && !o.hasAttribute(`${P}-option`));
    if (!own) {
        const now = [...select.options].filter((o) => o.hasAttribute(`${P}-option`));
        if (now.map((o) => `${o.value}\n${o.text}`).join("\t") !== options.map((o) => o.join("\n")).join("\t")) {
            now.forEach((o) => o.remove());
            for (const [id, name] of options) {
                const option = new Option(name, id);
                option.setAttribute(`${P}-option`, "");
                select.add(option);
            }
        }
    }
    const value = chosen ?? "";
    if (select.value !== value) select.value = value;
}

/* ---- The names on top -------------------------------------------------- */

const boxOf = (bar: Element) => bar.parentElement?.querySelector<HTMLElement>(at("scroll")) || null;

function placeBars() {
    document.querySelectorAll<HTMLElement>(at("bar")).forEach((bar) => {
        const box = boxOf(bar);
        const head = box?.querySelector("thead");
        if (!box || !head || box.hidden) return attr(bar, `${P}-shown`, null);
        const top = parseFloat(getComputedStyle(bar).top) || 0;
        const height = bar.firstElementChild?.getBoundingClientRect().height || 0;
        const shown = head.getBoundingClientRect().bottom <= top + height && box.getBoundingClientRect().bottom > top + height;
        attr(bar, `${P}-shown`, shown ? "" : null);
        const slots = bar.querySelector(at("slots"));
        if (slots && slots.scrollLeft !== box.scrollLeft) slots.scrollLeft = box.scrollLeft;
    });
    // How high the heads are: for an arrow in their middle, a line beside them.
    document.querySelectorAll<HTMLElement>(at("scroll")).forEach((box) => {
        const head = `${box.querySelector<HTMLElement>("thead")?.offsetHeight || 0}px`;
        const around = box.parentElement;
        if (around && around.style.getPropertyValue("--pg-comparer-head") !== head) around.style.setProperty("--pg-comparer-head", head);
    });
    // Wider than its place: it can be dragged, and the cursor says so.
    document.querySelectorAll(`${at("scroll")}, ${at("slots")}`).forEach((el) => attr(el, `${P}-swipes`, room(el) > 1 ? "" : null));
    // The arrows: there when something is out of view; one at its end is off.
    document.querySelectorAll<HTMLElement>(`${at("prev")}, ${at("next")}`).forEach((arrow) => {
        const box = besides(arrow);
        const all = box && !box.hidden ? room(box) : 0;
        const gone = box ? Math.abs(box.scrollLeft) : 0;
        const left = arrow.hasAttribute(`${P}-prev`) ? gone : all - gone;
        // Off before it shows, or one that fades would flash.
        attr(arrow, "aria-disabled", left <= 1 ? "true" : null);
        if (arrow.hidden !== all <= 1) arrow.hidden = all <= 1;
    });
}
/** The table's box an arrow is for: the nearest around it. */
function besides(arrow: Element): HTMLElement | null {
    for (let el = arrow.parentElement; el; el = el.parentElement) {
        const box = el.querySelector<HTMLElement>(at("scroll"));
        if (box) return box;
    }
    return null;
}

/* ---- Dragged, one at a time -------------------------------------------- */

const room = (el: Element) => el.scrollWidth - el.clientWidth;

/** From one column, or slot, to the next. */
function stepOf(box: Element): number {
    const all = box.querySelector(at("column")) ? columnsOf(box) : [...box.children];
    const lefts = all
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width)
        .map((r) => r.left)
        .sort((a, b) => a - b);
    return lefts.length > 1 ? lefts[1] - lefts[0] : box.clientWidth;
}

/**
 * Mouse and finger alike, the names on top too. However far, one drag is one
 * column: left to the browser, a hard swipe flies past two or three. Returns
 * the way to go one on (1) or back (-1), and the way to stop it.
 */
function dragging(): { go: (box: HTMLElement, way: number) => void; stop: () => void } {
    type Drag = { box: HTMLElement; id: number; x: number; y: number; from: number; step: number; moved: boolean };
    let drag: Drag | null = null;
    let frame = 0;
    let finish: () => void = () => {};
    let swallow = false;

    const settle = (box: HTMLElement, to: number) => {
        const from = box.scrollLeft;
        const end = () => {
            cancelAnimationFrame(frame);
            finish = () => {};
            box.scrollLeft = to;
            attr(box, `${P}-dragging`, null);
        };
        if (Math.abs(to - from) < 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
        finish = end;
        const start = performance.now();
        const go = (now: number) => {
            const t = Math.min(Math.max((now - start) / 280, 0), 1);
            if (t === 1) return end();
            box.scrollLeft = from + (to - from) * (1 - (1 - t) ** 3);
            frame = requestAnimationFrame(go);
        };
        frame = requestAnimationFrame(go);
    };

    /** One column to the right (1), to the left (-1), or back where it was. */
    const turn = (box: HTMLElement, from: number, step: number, way: number) => {
        let to = from;
        // The quarter: from the very end, which needn't be a column's edge,
        // the next one isn't a hair away.
        if (way > 0) to = Math.floor(from / step + 1.25) * step;
        if (way < 0) to = Math.ceil(from / step - 1.25) * step;
        const rtl = getComputedStyle(box).direction === "rtl";
        settle(box, Math.max(rtl ? -room(box) : 0, Math.min(rtl ? 0 : room(box), to)));
    };
    const go = (box: HTMLElement, way: number) => {
        finish(); // pressed again on the way: from where it was going
        attr(box, `${P}-dragging`, "");
        turn(box, box.scrollLeft, stepOf(box), getComputedStyle(box).direction === "rtl" ? -way : way);
    };

    const onDown = (event: PointerEvent) => {
        swallow = false;
        if (drag || event.button !== 0 || !event.isPrimary) return;
        const target = event.target as Element;
        const bar = target.closest?.(at("bar"));
        const box = bar ? boxOf(bar) : target.closest?.<HTMLElement>(`${at("scroll")}, ${at("slots")}`);
        if (!box || room(box) <= 1) return;
        // The mouse opens a select as it goes down; a finger, when it is lifted.
        const fields = "input, textarea, [contenteditable]";
        if (target.closest(event.pointerType === "mouse" ? `select, ${fields}` : fields)) return;
        if (target === box && event.offsetY >= box.clientHeight) return; // its scrollbar
        finish();
        const { pointerId: id, clientX: x, clientY: y } = event;
        drag = { box, id, x, y, from: box.scrollLeft, step: stepOf(box), moved: false };
    };
    const onMove = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = drag.x - event.clientX;
        const dy = drag.y - event.clientY;
        if (!drag.moved) {
            // Up or down: text being selected, or the page scrolled.
            if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx)) drag = null;
            if (!drag || Math.abs(dx) < 6) return;
            drag.moved = true;
            attr(drag.box, `${P}-dragging`, "");
            try {
                drag.box.setPointerCapture(drag.id);
            } catch {
                /* Already up. */
            }
        }
        getSelection()?.removeAllRanges();
        drag.box.scrollLeft = drag.from + Math.max(-drag.step, Math.min(drag.step, dx));
    };
    const onUp = (event: PointerEvent) => {
        if (!drag || event.pointerId !== drag.id) return;
        const { box, x, from, step, moved } = drag;
        drag = null;
        if (!moved) return;
        // What it began on isn't pressed.
        swallow = true;
        setTimeout(() => (swallow = false));
        const dx = event.type === "pointercancel" ? 0 : x - event.clientX;
        turn(box, from, step, dx > 24 ? 1 : dx < -24 ? -1 : 0);
    };
    const onClick = (event: MouseEvent) => {
        if (!swallow) return;
        swallow = false;
        event.preventDefault();
        event.stopPropagation();
    };
    // A picture or a link isn't carried off instead.
    const onDragStart = (event: DragEvent) => {
        if (drag) event.preventDefault();
    };

    // A mouse leaves the focus where it is: a button pressed, then a key, and
    // the button would have the keyboard's ring.
    const onMouseDown = (event: MouseEvent) => {
        if ((event.target as Element).closest?.(`${at("prev")}, ${at("next")}, ${at("toggle")}`)) event.preventDefault();
    };
    addEventListener("mousedown", onMouseDown);
    addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);
    addEventListener("click", onClick, true);
    addEventListener("dragstart", onDragStart);
    const stop = () => {
        finish();
        if (drag) attr(drag.box, `${P}-dragging`, null);
        removeEventListener("mousedown", onMouseDown);
        removeEventListener("pointerdown", onDown);
        removeEventListener("pointermove", onMove);
        removeEventListener("pointerup", onUp);
        removeEventListener("pointercancel", onUp);
        removeEventListener("click", onClick, true);
        removeEventListener("dragstart", onDragStart);
    };
    return { go, stop };
}

/* ---- Everything, as it now is ------------------------------------------ */

function draw(group: string) {
    const state = stateOf(group);
    const max = limitOf(group);
    const min = number(setting(group, "min"), 2);

    // The limit made smaller since: the first ones stay.
    if (state.ids.length > max) state.ids = state.ids.slice(0, max);

    const tables = parts(group, "table");
    for (const el of [...parts(group, "item"), ...tables.flatMap(columnsOf)]) {
        const id = el.getAttribute(`${P}-item`) ?? el.getAttribute(`${P}-column`) ?? "";
        const fields = fieldsOf(el);
        if (Object.keys(fields).length) state.items.set(id, { ...state.items.get(id), ...fields });
    }

    if (tables.length && state.ids.length) {
        const have = new Set(known(group).map(([id]) => id));
        have.forEach((id) => state.asked.delete(id));
        const missing = state.ids.filter((id) => !have.has(id) && !state.asked.has(id));
        if (missing.length) {
            if (send("need", { group, ids: missing })) state.ids = state.ids.filter((id) => !missing.includes(id));
            else missing.forEach((id) => state.asked.add(id));
        }
    }
    keep(group, state);
    writeAddress(group, state);

    const count = state.ids.length;
    for (const root of rootsOf(group)) {
        attr(root, `${P}-full`, count >= max ? "" : null);
        attr(root, `${P}-any`, count ? "" : null);
    }
    for (const button of parts(group, "toggle")) {
        const id = button.closest(at("item"))?.getAttribute(`${P}-item`) || "";
        attr(button, "aria-pressed", String(state.ids.includes(id)));
    }
    parts(group, "count").forEach((el) => text(el, String(count)));
    parts(group, "limit").forEach((el) => text(el, max === Infinity ? "∞" : String(max)));

    for (const tray of parts(group, "tray")) {
        // On the table's own page the tray has nothing to add.
        tray.hidden = !count || tables.length > 0;
        attr(tray, `${P}-minimised`, state.minimised ? "" : null);
        tray.querySelectorAll<HTMLElement>(at("tray-body")).forEach((el) => (el.hidden = state.minimised));
        tray.querySelectorAll<HTMLElement>(at("tray-pill")).forEach((el) => (el.hidden = !state.minimised));
        tray.querySelectorAll(at("tray-toggle")).forEach((el) => attr(el, "aria-expanded", String(!state.minimised)));
    }
    for (const list of parts(group, "slots")) {
        list.style.setProperty("--pg-comparer-columns", String(Math.max(count, 1)));
        drawSlots(list, state, max);
    }
    for (const link of parts(group, "go")) {
        attr(link, "aria-disabled", count < min ? "true" : null);
        if (!(link instanceof HTMLAnchorElement)) continue;
        const key = keyOf(group);
        const [path, hash] = (link.getAttribute("href") || "").split("#");
        const [page, query] = path.split("?");
        const rest = (query || "").split("&").filter((p) => p && p.split("=")[0] !== key);
        if (count) rest.push(`${key}=${state.ids.map(encodeURIComponent).join(",")}`);
        attr(link, "href", page + (rest.length ? `?${rest.join("&")}` : "") + (hash ? `#${hash}` : ""));
    }

    let differing = 0;
    for (const table of tables) {
        differing = Math.max(differing, drawTable(table, state));
        const box = table.closest<HTMLElement>(at("scroll"));
        if (box) box.hidden = !count;
    }
    parts(group, "difference-count").forEach((el) => text(el, String(differing)));
    for (const control of parts(group, "differences")) {
        if (control instanceof HTMLInputElement) control.checked = state.only;
        else attr(control, "aria-pressed", String(state.only));
        (control as HTMLInputElement | HTMLButtonElement).disabled = count < 2;
    }
    parts(group, "empty").forEach((el) => (el.hidden = count > 0));

    const options = known(group);
    for (const select of parts(group, "swap")) fillSelect(select as HTMLSelectElement, options, idOf(select));
    for (const select of parts(group, "add")) {
        fillSelect(select as HTMLSelectElement, options.filter(([id]) => !state.ids.includes(id)), null);
        (select as HTMLSelectElement).disabled = count >= max;
    }
}

/** Which item a button or a select is for. */
function idOf(el: Element): string | null {
    const holder = el.closest(`${at("chosen")}, ${at("column")}, ${at("item")}`);
    if (!holder) return null;
    return (
        holder.getAttribute(`${P}-chosen`) ?? holder.getAttribute(`${P}-column`) ?? holder.getAttribute(`${P}-item`)
    );
}

/* ---- Start ------------------------------------------------------------- */

/**
 * Starts it for the whole page, parts added later too. Returns the way to
 * stop it.
 */
export function initComparer(): () => void {
    if (typeof document === "undefined") return () => {};
    // The last to stop it does: React's StrictMode starts it twice.
    let stopped = false;
    const stop = () => {
        if (stopped) return;
        stopped = true;
        if (!--running) halt();
    };
    if (running++) return stop;

    let frame = 0;
    const watcher = new MutationObserver(() => later());
    const drawAll = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        const groups = new Set([...document.querySelectorAll(`[${P}]`)].map((r) => r.getAttribute(P) || ""));
        groups.forEach((group) => {
            try {
                draw(group);
            } catch (error) {
                console.error("comparer:", error);
            }
        });
        placeBars();
        watcher.takeRecords(); // what was just written is no news
    };
    const later = () => {
        if (!frame) frame = requestAnimationFrame(drawAll);
    };
    refresh = drawAll;

    const drags = dragging();
    let barFrame = 0;
    const onMove = () => {
        if (!barFrame)
            barFrame = requestAnimationFrame(() => {
                barFrame = 0;
                placeBars();
            });
    };

    // First in line, so a card that is a link isn't followed.
    const onClick = (event: MouseEvent) => {
        const target = event.target as Element | null;
        const button = target?.closest?.(
            ["toggle", "remove", "clear", "tray-toggle", "go", "differences", "prev", "next"].map(at).join(),
        ) as HTMLElement | null;
        const group = button && groupOf(button);
        if (!button || group === null) return;
        const is = (name: string) => button.hasAttribute(`${P}-${name}`);
        const state = stateOf(group);
        if (is("go")) {
            if (button.getAttribute("aria-disabled") === "true") event.preventDefault();
            return;
        }
        if (is("differences")) {
            if (button instanceof HTMLInputElement) return; // its change says
            only(group, !state.only);
            return;
        }
        event.preventDefault();
        if (is("prev") || is("next")) {
            const box = besides(button);
            if (box && button.getAttribute("aria-disabled") !== "true") drags.go(box, is("next") ? 1 : -1);
            return;
        }
        if (is("toggle")) {
            const id = idOf(button);
            if (!id) return;
            if (state.ids.includes(id)) choose(group, state.ids.filter((i) => i !== id));
            else add(group, id);
        } else if (is("remove")) {
            const id = idOf(button);
            const list = button.closest(at("slots"));
            const index = state.ids.indexOf(id || "");
            if (index < 0) return;
            choose(group, state.ids.filter((i) => i !== id));
            // The button has gone with its item: the next one has the focus.
            const next = list?.querySelectorAll<HTMLElement>(`${at("chosen")} ${at("remove")}`);
            if (next?.length) next[Math.min(index, next.length - 1)].focus({ preventScroll: true });
        } else if (is("clear")) choose(group, []);
        else if (is("tray-toggle")) {
            state.minimised = !state.minimised;
            keep(group, state);
            drawAll();
            const tray = button.closest(at("tray"));
            const other = [...(tray?.querySelectorAll<HTMLElement>(at("tray-toggle")) || [])].find(
                (el) => el.offsetParent !== null,
            );
            other?.focus({ preventScroll: true });
        }
    };
    const only = (group: string, value: boolean) => {
        const state = stateOf(group);
        state.only = value;
        drawAll();
    };
    const onChange = (event: Event) => {
        const el = event.target;
        if (!(el instanceof HTMLElement)) return;
        const group = groupOf(el);
        if (group === null) return;
        const { ids } = stateOf(group);
        if (el.matches(at("differences"))) only(group, (el as HTMLInputElement).checked);
        else if (el.matches(at("add"))) {
            const { value } = el as HTMLSelectElement;
            if (value) add(group, value);
        } else if (el.matches(at("swap"))) {
            const from = idOf(el);
            const to = (el as HTMLSelectElement).value;
            const inBar = el.closest(at("bar"));
            if (!from || !to || from === to) return;
            // One already in the table: the two trade places.
            choose(group, ids.map((id) => (id === from ? to : id === to ? from : id)));
            const home = inBar || el.closest(at("table"));
            [...(home?.querySelectorAll<HTMLElement>(at("swap")) || [])]
                .find((s) => idOf(s) === to)
                ?.focus({ preventScroll: true });
        }
    };
    // Another tab chose.
    const onStorage = (event: StorageEvent) => {
        for (const [group, state] of states) {
            if (event.key !== storeOf(group) && event.key !== null) continue;
            if (state.borrowed) continue;
            const kept = read(group);
            kept.items.forEach(([id, fields]) => state.items.set(id, fields));
            state.ids = kept.ids;
            drawAll();
            send("change", { group, ids: [...state.ids] });
        }
    };

    document.addEventListener("click", onClick, true);
    document.addEventListener("change", onChange);
    document.addEventListener("scroll", onMove, { passive: true, capture: true });
    addEventListener("resize", onMove);
    addEventListener("storage", onStorage);
    watcher.observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [P, ...["item", "column", "field", "value", "max", "min", "address"].map((n) => `${P}-${n}`)],
    });
    drawAll();

    halt = () => {
        drags.stop();
        cancelAnimationFrame(frame);
        cancelAnimationFrame(barFrame);
        watcher.disconnect();
        document.removeEventListener("click", onClick, true);
        document.removeEventListener("change", onChange);
        document.removeEventListener("scroll", onMove, true);
        removeEventListener("resize", onMove);
        removeEventListener("storage", onStorage);
        refresh = () => {};
        states.clear();
    };
    return stop;
}

export declare const VERSION = "1.1.1";
type Detail = {
    group: string;
    ids: string[];
};
/** pg-comparer:need's detail: the items without a column. */
export type ComparerNeed = Detail & {
    /** They can't be had — all of them, or these: the column says so. */
    fail: (ids?: string[]) => void;
};
/** The ids chosen, in order. */
export declare function getCompared(group?: string): string[];
/** Choose from code; more than data-pg-comparer-max are left out. */
export declare function setCompared(ids: string[], group?: string): void;
/**
 * Starts it for the whole page, parts added later too. Returns the way to
 * stop it.
 */
export declare function initComparer(): () => void;
export {};

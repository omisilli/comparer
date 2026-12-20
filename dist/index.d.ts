export declare const VERSION = "1.0.0";
/** The ids chosen, in order. */
export declare function getCompared(group?: string): string[];
/** Choose from code; more than data-pg-comparer-max are left out. */
export declare function setCompared(ids: string[], group?: string): void;
/**
 * Starts it for the whole page, parts added later too. Returns the way to
 * stop it.
 */
export declare function initComparer(): () => void;

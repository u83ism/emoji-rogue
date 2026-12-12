/**
 * The game's release, as in package.json (appVersion.test.ts keeps the two
 * the same). A replay is written with it and plays only on the release that
 * recorded it: any release may change how a run plays out, and nothing
 * converts one release's run into another's (decided 2026-12-09, from
 * 1.0.0). A save carries it for reference only — saves stay readable across
 * releases (saveFormat.test.ts's fixtures).
 */
export const APP_VERSION = "1.1.0";

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The languages this site really serves, English first. Each entry is the
// page's path on flisk.sh and the attributes its picker row must carry.
const LANGUAGES = [
	{ code: "en", lang: "en", hreflang: "en", href: "/", label: "English" },
	{ code: "zh-Hans", lang: "zh-Hans", hreflang: "zh", href: "/zh/", label: "中文" },
];

const PAGES = [
	{ file: "index.html", current: "en", pill: "EN" },
	{ file: "zh/index.html", current: "zh-Hans", pill: "中文" },
];

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

const headerOf = (html) => html.slice(html.indexOf("<header"), html.indexOf("</header>") + "</header>".length);

const rowsOf = (header) =>
	[...header.matchAll(/<a href="([^"]+)" hreflang="([^"]+)" lang="([^"]+)"( aria-current="true")?>([^<]+)<\/a>/g)].map(
		(m) => ({ href: m[1], hreflang: m[2], lang: m[3], current: Boolean(m[4]), label: m[5] }),
	);

for (const page of PAGES) {
	test(`${page.file} header lists exactly the site's languages, English first`, () => {
		const rows = rowsOf(headerOf(read(page.file)));
		assert.deepEqual(
			rows.map(({ href, hreflang, lang, label }) => ({ href, hreflang, lang, label })),
			LANGUAGES.map(({ href, hreflang, lang, label }) => ({ href, hreflang, lang, label })),
		);
	});

	test(`${page.file} marks only the current language with aria-current`, () => {
		const rows = rowsOf(headerOf(read(page.file)));
		const current = rows.filter((row) => row.current).map((row) => row.lang);
		assert.deepEqual(current, [page.current]);
	});

	test(`${page.file} pill shows the current label and is a real details/summary`, () => {
		const header = headerOf(read(page.file));
		assert.equal(header.split('<details class="lang-picker">').length - 1, 1);
		assert.match(header, /<summary aria-label="Language">\s*<svg[^>]*>[\s\S]*?<\/svg>\s*<span>([^<]+)<\/span>\s*<\/summary>/);
		assert.equal(header.match(/<span>([^<]+)<\/span>/)[1], page.pill);
	});

	test(`${page.file} places the picker in the header, before main, and drops the old in-body switcher`, () => {
		const html = read(page.file);
		assert.ok(html.indexOf("<header") < html.indexOf("<main>"));
		assert.doesNotMatch(html.slice(html.indexOf("<main>")), /hreflang=/);
		assert.doesNotMatch(html, /class="lang"/);
	});

	test(`${page.file} does not redirect by browser language and closes on Escape and outside click`, () => {
		const html = read(page.file);
		assert.match(html, /<script src="\/assets\/lang-picker\.js" defer><\/script>/);
		const script = read("assets/lang-picker.js");
		assert.doesNotMatch(html + script, /navigator\.language/);
		assert.doesNotMatch(html, /Accept-Language/i);
		assert.doesNotMatch(html, /http-equiv="refresh"/i);
		assert.doesNotMatch(html + script, /location\.(href|replace|assign)\s*=/);
		assert.match(script, /event\.key === "Escape"/);
		assert.match(script, /picker\.contains\(event\.target\)/);
	});
}

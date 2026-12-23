import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// Every page kind loads Flisk Sans from the shared stylesheet on flisk.si, before the site stylesheet.
const LINK = '<link rel="stylesheet" href="https://flisk.si/assets/fonts/flisk-sans.css?v=1">';
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

for (const page of ["index.html", "zh/index.html", "checks/index.html"]) {
	test(`${page} links the Flisk Sans stylesheet`, () => {
		const html = read(page);
		assert.equal(html.split(LINK).length - 1, 1);
		const site = html.indexOf("/assets/site.css");
		if (site !== -1) assert.ok(html.indexOf(LINK) < site);
	});
}

for (const page of ["index.html", "zh/index.html"]) {
	test(`${page} tells visitors GitHub receives their IP address`, () => {
		assert.match(read(page), /raw\.githubusercontent\.com/);
	});
}

test("site.css uses Flisk Sans first and no old text font", () => {
	const css = read("assets/site.css");
	assert.match(css, /font-family: "Flisk Sans", ui-sans-serif/);
	assert.doesNotMatch(css, /font:\s*[\d.]+px(\/\d+)? ui-sans-serif/);
	assert.match(css, /font-weight: 450;[\s\S]*letter-spacing: -0\.016em/);
});

test("no page sets a CSP that blocks the font hosts", () => {
	for (const page of ["index.html", "zh/index.html", "checks/index.html"]) {
		assert.doesNotMatch(read(page), /Content-Security-Policy/i);
	}
});

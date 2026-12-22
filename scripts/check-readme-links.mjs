import { readFileSync } from 'node:fs';

// Every flisk-cli source link in README.md must point at a file that exists.
// Checked through the GitHub API: github.com answers HEAD requests from CI runners with 503.
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const links = [
  ...new Set(readme.match(/https:\/\/github\.com\/flisk-sh\/flisk-cli\/blob\/[^\s)]+/g) ?? []),
];
const headers = { accept: 'application/vnd.github+json', 'user-agent': 'flisk-readme-links' };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

if (!links.length) {
  console.error('no flisk-cli source links found in README.md');
  process.exitCode = 1;
} else {
  const broken = [];
  for (const url of links) {
    const [, repo, ref, path] = /^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/([^/]+)\/(.+)$/.exec(url);
    try {
      const response = await fetch(`https://api.github.com/repos/${repo}/contents/${path}?ref=${ref}`, { headers });
      if (!response.ok) broken.push(`${url}: HTTP ${response.status}`);
    } catch (error) {
      broken.push(`${url}: ${error.message}`);
    }
  }
  if (broken.length) {
    console.error(broken.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`${links.length} flisk-cli source link(s) exist`);
  }
}

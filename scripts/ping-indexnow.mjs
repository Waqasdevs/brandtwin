#!/usr/bin/env node
/**
 * Submit all canonical www.klyvr.art URLs to IndexNow after deployment.
 * Usage: node scripts/ping-indexnow.mjs
 */

const HOST = 'www.klyvr.art';
const KEY = 'klyvr2026indexnow8f4a9c2e1b7d3056';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const URL_LIST = [
  `https://${HOST}/`,
  `https://${HOST}/cpg-meta-ads`,
  `https://${HOST}/dieline-to-3d-photography`,
  `https://${HOST}/work/herb-roots-co`,
  `https://${HOST}/work/asa-cha`,
  `https://${HOST}/work/calibre`,
  `https://${HOST}/work/story-book`,
  `https://${HOST}/work/dip-n-drip`,
  `https://${HOST}/privacy`,
  `https://${HOST}/terms`,
];

async function main() {
  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList: URL_LIST,
  };

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const text = await res.text().catch(() => '');
  console.log(`IndexNow status: ${res.status} ${res.statusText}`);
  if (text) console.log(text);
  if (!res.ok) process.exitCode = 1;
}

main().catch((err) => {
  console.error('IndexNow submission failed:', err);
  process.exit(1);
});

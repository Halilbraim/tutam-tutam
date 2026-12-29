// Ekran karelerini tek resimde yan yana dizer: `node test/tablo.mjs <ad> <sütun> <kare1> <kare2> ...` (test/cikti içinden, uzantısız) -> test/cikti/tablo_<ad>.jpg
import { readFileSync, existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import { CIKTI } from './tarayici.mjs';
const [ad, sutun, ...l] = process.argv.slice(2), b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true }), p = await b.newPage(); await p.setViewport({ width: 1800, height: 900 });
const k = l.filter(a => existsSync(`${CIKTI}${a}.jpg`) || console.log('yok:', a)).map(a => `<figure><img src="data:image/jpeg;base64,${readFileSync(`${CIKTI}${a}.jpg`).toString('base64')}"><figcaption>${a}</figcaption></figure>`).join('');
await p.setContent(`<style>*{margin:0}body{display:grid;grid-template-columns:repeat(${sutun},1fr);gap:4px;background:#222;align-items:start}img{width:100%;display:block}figure{position:relative}figcaption{position:absolute;left:0;bottom:0;background:#000b;color:#fff;font:14px sans-serif;padding:2px 6px}</style>${k}`); await p.screenshot({ path: `${CIKTI}tablo_${ad}.jpg`, type: 'jpeg', quality: 84, fullPage: true }); await b.close();

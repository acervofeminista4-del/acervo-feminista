import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseSubtitle, subtitleCues } from '../client/subtitle-format.js';
const html = fs.readFileSync('src/pages/index.html', 'utf8');
const item = vm.runInNewContext(html.match(/const MOOLAadeItem=([\s\S]*?);\n/)[0] + ';MOOLAadeItem;');
assert.equal(item.subtitles.find(s => s.lang === 'pt').src, '/legendas/moolaade-pt.vtt');
assert.equal(item.subtitle, '/legendas/moolaade-pt.vtt');
assert.equal(item.poster, '/assets/audiovisual/moolaade-cover.png');
assert.ok(fs.statSync('public' + item.poster).size > 0);
for (const sub of item.subtitles) {
  assert.ok(sub.src.startsWith('/legendas/'));
  const cues = subtitleCues(parseSubtitle(fs.readFileSync('public' + sub.src, 'utf8')));
  assert.ok(cues.length > 0);
}
const pt = subtitleCues(parseSubtitle(fs.readFileSync('public/legendas/moolaade-pt.vtt', 'utf8')));
assert.equal(pt[0].start, 3.97); assert.equal(pt[0].text, 'Empurrem crianças,\nempurrem com força!');
// Preserve the supplied Portuguese edition, including its final cue and timing.
assert.equal(pt.length, 903);
assert.equal(pt.at(-1).end, 6992.483);
assert.equal(pt.at(-1).text, 'Eu sou e continuarei\na ser uma Bilakoro!');
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.style = {}; this.listeners = {}; this.hidden = false; this.textContent = ''; this.textTracks = []; }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.append(child); if (child.tag === 'track') this.textTracks.push(child.track); }
  setAttribute() {}
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  dispatch(type) { for (const fn of this.listeners[type] || []) fn(); }
  querySelectorAll(tag) { return this.children.filter(child => child.tag === tag); }
}
const wrap = new Element('div');
const document = new Element('document');
document.createElement = tag => { const e = new Element(tag); if (tag === 'track') { e.track = { cues: [], mode: 'disabled', get language() { return e.srclang; } }; e.readyState = 0; } return e; };
const el = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text || ''; return e; };
const build = html.slice(html.indexOf(' function buildMedia('), html.indexOf(' let disposeYoutubeCaptions'));
const context = vm.createContext({document, el, $: () => wrap, subsOf: x => x.subtitles, preferredLang: () => 'pt', SUB_LANGS: [['pt','Português'],['en','English']], location: {href: 'https://preview.test/',origin: 'https://preview.test'}, URL, localStorage: {setItem() {}}, setTimeout: fn => fn()});
vm.runInContext(build + ';buildMedia(item, item.url, false);', vm.createContext({...context, item}));
const video = wrap.children[0].children[0];
const select = wrap.children[2].children[0].children[0];
const status = wrap.children[3];
assert.equal(select.value, 'pt');
assert.equal(video.textTracks[0].mode, 'showing');
const track = video.children[0];
track.readyState = 3; track.dispatch('error'); assert.equal(status.hidden, false); assert.match(status.textContent, /Não foi possível/);
select.value = 'off'; select.dispatch('change'); assert.equal(status.hidden, true); assert.equal(video.textTracks[0].mode, 'disabled');
select.value = 'pt'; select.dispatch('change'); assert.equal(status.hidden, false);
track.readyState = 2; track.dispatch('load'); assert.equal(status.hidden, true);
assert.ok(html.includes('/assets/media/selo-acervo-v3.webp'));
assert.equal(fs.readFileSync('public/assets/media/selo-acervo-v3.webp').subarray(0,4).toString(), 'RIFF');
for (const page of ['src/pages/secao/audiovisual/index.html','src/pages/audiovisual/documentarios-e-filmes/index.html']) {
  const generated = fs.readFileSync(page, 'utf8');
  assert.ok(generated.includes('/assets/media/selo-acervo-v3.webp'));
  assert.ok(!generated.includes('media%2Fpublic%2Fmoolaade-pt.vtt'));
}
console.log('PASS Moolaadé: 11 static VTTs valid, Portuguese selected/showing, errors visible and cleared on recovery/off, new seal in generated pages. Supplied Portuguese edition: 903 cues through 01:56:32.483.');

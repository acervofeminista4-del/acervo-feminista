import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import vm from 'node:vm';

function pages(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = `${dir}/${entry.name}`;
    return entry.isDirectory() ? pages(file) : file.endsWith('.html') ? [file] : [];
  });
}
let checked = 0;
for (const file of pages('src/pages')) {
  const html = readFileSync(file, 'utf8');
  const start = html.indexOf('function getFilteredEntries(');
  if (start < 0) continue;
  const entries = [
    { id: 'lelia', title: 'Lélia Gonzalez', author: 'Autora', category: 'Autoras', summary: 'Biografia', axes: ['Memória'], language: 'pt', year: 1988 },
    { id: 'traducao', title: 'Reprodução social', author: 'Conceição', category: 'Traduções', summary: 'Crítica e história', translator: 'Márcia', axes: ['Teoria'], language: 'pt', year: 2024 },
    { id: 'english', title: 'History', author: 'Author', category: 'Articles', summary: 'English text', axes: [], language: 'en', year: 2025 },
  ];
  const before = JSON.stringify(entries);
  const inputs = { 'search-input': '', 'language-filter': 'all', 'sort-select': 'recent' };
  const state = { entries, category: 'all', axis: 'all', onlyReadingList: false, readingList: ['lelia'] };
  const context = vm.createContext({ state, document: { getElementById: id => ({ value: inputs[id] }) } });
  vm.runInContext(html.slice(start, html.indexOf('function toggleBookmark(', start)), context);
  const find = q => { inputs['search-input'] = q; return Array.from(context.getFilteredEntries(), item => item.id); };
  for (const term of ['Lélia', 'lelia', 'LÉLIA', '  lelia  ', 'Le\u0301lia', 'Gonzalez']) assert.deepEqual(find(term), ['lelia'], `${file}: ${term}`);
  for (const term of ['reproducao', 'reprodução', 'conceicao', 'traducoes', 'critica', 'marcia', 'teoria']) assert.deepEqual(find(term), ['traducao'], `${file}: ${term}`);
  assert.deepEqual(find('memoria'), ['lelia'], file);
  assert.deepEqual(find('termo inexistente'), [], file);
  assert.equal(find('').length, 3, file);
  state.category = 'Traduções'; assert.deepEqual(find('lelia'), [], file); assert.deepEqual(find('reproducao'), ['traducao'], file); state.category = 'all';
  state.axis = 'Teoria'; assert.deepEqual(find('lelia'), [], file); state.axis = 'all';
  inputs['language-filter'] = 'en'; assert.deepEqual(find('lelia'), [], file); inputs['language-filter'] = 'all';
  state.onlyReadingList = true; assert.deepEqual(find('reproducao'), [], file); assert.deepEqual(find('lelia'), ['lelia'], file); state.onlyReadingList = false;
  inputs['sort-select'] = 'year-desc'; assert.deepEqual(find(''), ['english', 'traducao', 'lelia'], file);
  assert.equal(JSON.stringify(entries), before, `${file}: não alterar textos nem registros`);
  checked++;
}
assert.equal(checked, 24);
console.log(`PASS search: ${checked} real page filters accept accents, case and decomposed Unicode; metadata fields, categories, axes, languages, reading list, sorting and original content preserved.`);

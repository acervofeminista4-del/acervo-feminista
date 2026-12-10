// Administrative edits are applied last, after all curated enrichment.
(function () {
  const norm = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function apply(items, managed) {
    let result = [...items];
    for (const edit of managed.filter(item => item.editorOverride)) {
      const source = edit.editorSource || edit;
      result = result.filter(item => item.key !== edit.key && item.key !== source.key &&
        !(norm(item.title) === norm(source.title) && norm(item.author) === norm(source.author)));
      result.push(edit);
    }
    return result;
  }
  window.acervoLibraryEdits = {apply};
})();

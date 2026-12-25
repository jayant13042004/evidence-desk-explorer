const stop = new Set("what when who where which how why long much is are do does did can could would will to for in at of and or by with about on the a an me please tell".split(" "));
const aliases = new Map([
  ["exports", "export"], ["retains", "retain"], ["retention", "retain"],
  ["supports", "supported"], ["refreshes", "refresh"],
  ["hosted", "host"], ["location", "host"], ["used", "use"],
  ["users", "user"], ["limits", "limit"], ["records", "record"],
]);
function tokens(text) {
  return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter(t => !stop.has(t)).map(t => aliases.get(t) || t);
}

export function passages(name, text) {
  const result = [];
  const lines = text.split(/\r\n?|\n/);
  lines.forEach((line, i) => {
    const words = line.trim().split(/\s+/);
    if (!words[0]) return;
    for (let start = 0; start < words.length; start += 100) {
      result.push({name, location:"line " + (i + 1), text:words.slice(start, start + 120).join(" ")});
      if (start + 120 >= words.length) break;
    }
  });
  return result;
}

// BM25 with positive IDF. Names of sample products restrict the search scope.
export function search(rows, question, sample = false) {
  const words = new Set(tokens(question));
  const products = sample ? new Set(rows.map(r => r.name.slice(0,-4).toLowerCase())) : new Set();
  const named = [...words].filter(t => products.has(t));
  const terms = [...words].filter(t => !products.has(t));
  if (!terms.length || !rows.length) return [];
  const docs = rows.map(row => {
    const terms = tokens(row.text);
    const count = new Map();
    for (const t of terms) count.set(t,(count.get(t) || 0) + 1);
    return {row, count, length:terms.length};
  });
  const avg = docs.reduce((s,d) => s + d.length, 0) / docs.length || 1;
  const weights = terms.map(term => {
    const df = docs.filter(d => d.count.has(term)).length;
    return [term, Math.log(1 + (docs.length - df + .5) / (df + .5))];
  });
  const hits = [];
  for (const {row, count, length} of docs) {
    if (named.length && !named.includes(row.name.slice(0,-4).toLowerCase())) continue;
    let score = 0;
    let matches = 0;
    for (const [term,idf] of weights) {
      const tf = count.get(term) || 0;
      if (tf) matches++;
      score += idf * tf * 2.5 / (tf + 1.5 * (.25 + .75 * length / avg));
    }
    if (matches >= Math.ceil(terms.length / 2)) hits.push({...row,score});
  }
  return hits.sort((a,b) => b.score - a.score).slice(0,5);
}

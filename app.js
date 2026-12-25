import {passages, search} from "./search.mjs";

const el = id => document.getElementById(id);
const node = (tag, text) => {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
};
async function load(file) {
  const response = await fetch(file);
  if (!response.ok) throw Error("File unavailable");
  return response.json();
}
let samples = [], rows = [];
const list = el("passages");

function showResults() {
  list.replaceChildren();
  const hits = search(rows, el("question").value, rows === samples);
  if (!hits.length) {
    list.textContent = "Insufficient keyword matches. Try a more specific term or another document.";
    return;
  }
  hits.forEach((row,i) => {
    const article = node("article","");
    article.append(node("h3", "[" + (i+1) + "] " + row.name + " · " + row.location), node("p", row.text));
    list.append(article);
  });
}

function restore() {
  rows = samples;
  el("scope").textContent = "10 synthetic product sheets · 80 passages";
  el("files").value = "";
  el("error").textContent = "";
  el("examples").hidden = false;
  el("question").value = "Where is Beacon hosted?";
  showResults();
}
el("search").onsubmit = event => {
  event.preventDefault();
  showResults();
};
for (const button of document.querySelectorAll("[data-question]")) {
  button.onclick = () => {
    el("question").value = button.dataset.question;
    showResults();
  };
}
el("reset").onclick = restore;
el("files").onchange = async event => {
  const files = [...event.target.files];
  if (!files.length) return;
  el("files").disabled = el("reset").disabled = true;
  try {
    if (files.length > 10 || files.reduce((sum, file) => sum + file.size, 0) > 1000000)
      throw Error("Choose up to ten files totalling 1 MB or less.");
    const next = [];
    for (const file of files) {
      if (!/\.(txt|csv)$/i.test(file.name)) throw Error("Choose TXT or CSV files.");
      const text = new TextDecoder("utf-8",{fatal:true}).decode(await file.arrayBuffer());
      if (text.includes("\0")) throw Error("Use plain UTF-8 text.");
      for (const row of passages(file.name, text)) {
        if (next.length >= 10000) throw Error("Choose fewer than 10,000 passages.");
        next.push(row);
      }
    }
    if (!next.length) throw Error("No readable text found.");
    rows = next;
    el("error").textContent = "";
    el("scope").textContent = files.map(f => f.name).join(", ") + " · " + rows.length + " passages";
    el("examples").hidden = true;
    el("question").value = "";
    el("question").focus();
    list.textContent = "Ready to search. Results show the original file and line number.";
  } catch (error) {
    el("error").textContent = error instanceof TypeError ? "Choose UTF-8 text files." : error.message;
    event.target.value = "";
  } finally {
    el("files").disabled = el("reset").disabled = false;
  }
};

async function benchmark() {
  const report = await load("v1-results.json");
  const lookup = new Map(samples.map(row => [row.name + "#" + row.location, row.text]));
  const select = el("case");
  select.replaceChildren();
  for (const item of report.cases.filter(x => x.mode === "dense"))
    select.add(new Option(item.id + ". " + item.question, item.id));
  select.value = "2";
  select.disabled = false;
  const labels = {dense:"Dense",hybrid:"Hybrid",rerank:"Hybrid + reranking"};
  select.onchange = () => {
    const cases = report.cases.filter(item => item.id === Number(select.value));
    const gold = cases[0].gold_passages;
    const panel = el("comparison");
    panel.replaceChildren(node("p", gold.length ? "Expected evidence · " + gold.map(id => lookup.get(id)).join(" ") : "The sample sheets do not answer this question. A retrieval hit alone cannot establish an answer."));
    for (const item of cases) {
      const details = node("details","");
      const found = item.hits.filter(id => gold.includes(id)).length;
      details.append(node("summary",labels[item.mode] + " · " + (gold.length ? found + "/" + gold.length + " sources found" : "No gold source") + " · " + item.scores.retrieval_ms.toFixed(1) + " ms"));
      const ranked = node("ol","");
      for (const id of item.hits) {
        const li = node("li",lookup.get(id));
        if (gold.includes(id)) li.className = "correct";
        li.append(node("small",(gold.includes(id) ? "Matched · " : "") + id.replace("#"," · ")));
        ranked.append(li);
      }
      details.append(ranked);
      panel.append(details);
    }
  };
  select.onchange();
}

async function init() {
  try {
    const data = await load("corpus.json");
    samples = Object.entries(data).flatMap(([name, parts]) => parts.map(part => ({name:name+".txt", ...part})));
    if (!rows.length) restore();
  } catch {
    el("scope").textContent = "Sample sheets unavailable. Reload to retry.";
    el("case").replaceChildren(new Option("Sample sheets unavailable"));
    return;
  }
  try { await benchmark(); }
  catch { el("case").replaceChildren(new Option("Results unavailable. Reload to retry.")); }
}
init();

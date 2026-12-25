const stop = new Set(["what","which","who","where","how","does","the","for","is","are","to","a","an","of","in","about"]);
const tokenize = value => (value.toLowerCase().match(/[a-z0-9]+/g) || []).filter(word => !stop.has(word));
const list = document.querySelector("#passages");
let corpus = [];
fetch("corpus.json").then(response => response.json()).then(data => {
  corpus = Object.entries(data).flatMap(([document, sections]) => sections.map(section => ({document, ...section})));
}).catch(() => { list.textContent = "Sample documents could not be loaded."; });
document.querySelector("#search").addEventListener("submit", event => {
  event.preventDefault();
  const words = tokenize(document.querySelector("#question").value);
  list.replaceChildren();
  if (!corpus.length) { list.textContent = "Sample documents are loading. Try again."; return; }
  const ranked = corpus.map(row => {
    const tokens = tokenize(row.text);
    const hits = words.filter(word => tokens.includes(word)).length;
    const named = words.includes(row.document.toLowerCase()) ? 3 : 0;
    return {...row, score:hits+named};
  }).filter(row => row.score > 0).sort((a,b) => b.score-a.score).slice(0,5);
  if (!ranked.length) { list.textContent = "No matching sample passage found."; return; }
  for (const row of ranked) {
    const article = document.createElement("article");
    const heading = document.createElement("h3");
    heading.textContent = row.document + ".txt · " + row.location;
    const paragraph = document.createElement("p");
    paragraph.textContent = row.text;
    article.append(heading, paragraph);
    list.append(article);
  }
});
document.querySelectorAll("[data-question]").forEach(button => button.addEventListener("click", () => {
  document.querySelector("#question").value = button.dataset.question;
  document.querySelector("#search").requestSubmit();
}));

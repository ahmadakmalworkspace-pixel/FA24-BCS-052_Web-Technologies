const products = [
  "EP-133 K.O. II Sampler",
  "OP-1 Field Synthesizer",
  "TP-7 Field Recorder",
  "CM-15 Condenser Microphone",
  "OB-4 Portable Speaker",
  "PO-33 Pocket Operator",
  "PO-12 Rhythm Machine",
  "TX-6 Mixer Sampler",
  "OP-XY Sequencer",
  "M-1 Headphones"
];

const searchInput = document.getElementById("search");
const resultsList = document.getElementById("results");
const countEl = document.getElementById("count");

function render(query) {
  const term = query.trim().toLowerCase();
  const matches = products.filter((name) => name.toLowerCase().includes(term));

  resultsList.innerHTML = "";

  matches.forEach(function (name) {
    const item = document.createElement("li");
    item.className = "list-group-item";
    item.textContent = name;
    resultsList.appendChild(item);
  });

  if (matches.length === 0) {
    const empty = document.createElement("li");
    empty.className = "list-group-item text-muted";
    empty.textContent = "No products match your search.";
    resultsList.appendChild(empty);
  }

  countEl.textContent = `Showing ${matches.length} of ${products.length} products`;
}

searchInput.addEventListener("input", function () {
  render(searchInput.value);
});

render("");

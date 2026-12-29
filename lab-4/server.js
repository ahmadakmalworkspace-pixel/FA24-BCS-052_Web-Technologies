const path = require("path");
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

const products = [
  { id: 1, name: "EP-133 K.O. II", price: 4500, category: "Sampler" },
  { id: 2, name: "OP-1 Field", price: 9800, category: "Synthesizer" },
  { id: 3, name: "TP-7", price: 7200, category: "Recorder" },
  { id: 4, name: "CM-15 black", price: 3900, category: "Microphone" },
  { id: 5, name: "OB-4", price: 6100, category: "Speaker" },
  { id: 6, name: "PO-33", price: 2800, category: "Pocket Operator" }
];

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/products", (req, res) => {
  res.status(200).json(products);
});

app.listen(PORT, () => {
  console.log(`Lab 4 server running on http://localhost:${PORT}`);
});

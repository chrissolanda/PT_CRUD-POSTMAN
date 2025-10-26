const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Path to your data file
const dataFile = path.join(__dirname, "data.json");

// Load existing data
let items = [];
if (fs.existsSync(dataFile)) {
  const data = fs.readFileSync(dataFile, "utf-8");
  items = JSON.parse(data || "[]");
}

// Helper to save to file
function saveData() {
  fs.writeFileSync(dataFile, JSON.stringify(items, null, 2));
}

// CREATE
app.post("/api/items", (req, res) => {
  const { name, description } = req.body;
  if (!name || !description) return res.status(400).json({ error: "Missing fields" });

  const newItem = { id: Date.now(), name, description };
  items.push(newItem);
  saveData();
  res.status(201).json(newItem);
});

// READ
app.get("/api/items", (req, res) => {
  res.json(items);
});

// UPDATE
app.put("/api/items/:id", (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  const item = items.find(i => i.id == id);
  if (!item) return res.status(404).json({ error: "Item not found" });

  item.name = name;
  item.description = description;
  saveData();
  res.json(item);
});

// DELETE
app.delete("/api/items/:id", (req, res) => {
  const { id } = req.params;
  items = items.filter(i => i.id != id);
  saveData();
  res.json({ message: "Item deleted" });
});

app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
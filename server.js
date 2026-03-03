const express = require("express");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
const PORT = 5000;
const SECRET = "krishi_secret_key";

app.use(express.json());
app.use(express.static("public"));

const USERS_FILE = "users.json";

if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

/* REGISTER */
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;

  const users = JSON.parse(fs.readFileSync(USERS_FILE));

  const existing = users.find(u => u.username === username);
  if (existing) return res.status(400).json({ message: "User exists" });

  const hashed = await bcrypt.hash(password, 10);
  users.push({ username, password: hashed });

  fs.writeFileSync(USERS_FILE, JSON.stringify(users));
  res.json({ message: "Registered" });
});

/* LOGIN */
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;
  const users = JSON.parse(fs.readFileSync(USERS_FILE));

  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign({ username }, SECRET);
  res.json({ token });
});

/* DASHBOARD PROTECTED ROUTE */
app.get("/api/dashboard", (req, res) => {
  const token = req.headers.authorization;
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, SECRET);
    res.json({ message: "Welcome " + decoded.username });
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:5000");
});
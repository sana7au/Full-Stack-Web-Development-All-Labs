import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const booksFile = path.join(__dirname, "data", "books.json");
const membersFile = path.join(__dirname, "data", "members.json");
const loansFile = path.join(__dirname, "data", "loans.json");

const PORT = 5000;
const MAX_BOOKS = 3;
const LOAN_DAYS = [7, 14, 21];
const MEMBER_TYPES = ["Student", "Faculty", "Staff"];
const DAY_MS = 24 * 60 * 60 * 1000;

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf-8"));
const writeJson = (file, data) =>
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
const nextId = (list, start) =>
  list.length ? Math.max(...list.map((item) => item.id)) + 1 : start;

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/books", (req, res) => {
  res.json(readJson(booksFile));
});

app.get("/api/books/:id", (req, res) => {
  const book = readJson(booksFile).find((b) => b.id === Number(req.params.id));
  if (!book) {
    return res.status(404).json({ message: "Book not found" });
  }
  res.json(book);
});

app.get("/api/stats", (req, res) => {
  const books = readJson(booksFile);
  const members = readJson(membersFile);
  const loans = readJson(loansFile);
  res.json({
    books: books.length,
    copies: books.reduce((sum, b) => sum + b.available, 0),
    members: members.length,
    activeLoans: loans.filter((l) => l.status === "Issued").length,
  });
});

app.get("/api/members", (req, res) => {
  res.json(readJson(membersFile));
});

app.post("/api/members", (req, res) => {
  const { name, email, type } = req.body;
  const members = readJson(membersFile);

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Name is required" });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: "A valid email is required" });
  }
  if (!MEMBER_TYPES.includes(type)) {
    return res.status(400).json({ message: "Invalid member type" });
  }
  if (members.some((m) => m.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(400).json({ message: "This email is already registered" });
  }

  const member = {
    id: nextId(members, 1),
    name: name.trim(),
    email: email.trim(),
    type,
    joinedAt: new Date().toISOString().slice(0, 10),
  };
  members.push(member);
  writeJson(membersFile, members);
  res.status(201).json(member);
});

app.delete("/api/members/:id", (req, res) => {
  const id = Number(req.params.id);
  const members = readJson(membersFile);
  const loans = readJson(loansFile);

  if (loans.some((l) => l.member.id === id && l.status === "Issued")) {
    return res
      .status(400)
      .json({ message: "This member still has books that are not returned" });
  }

  const remaining = members.filter((m) => m.id !== id);
  if (remaining.length === members.length) {
    return res.status(404).json({ message: "Member not found" });
  }
  writeJson(membersFile, remaining);
  res.json({ message: "Member removed" });
});

app.get("/api/loans", (req, res) => {
  res.json([...readJson(loansFile)].reverse());
});

app.post("/api/loans", (req, res) => {
  const { memberId, bookIds, days } = req.body;
  const member = readJson(membersFile).find((m) => m.id === Number(memberId));

  if (!member) {
    return res.status(400).json({ message: "Select a member" });
  }
  if (!Array.isArray(bookIds) || bookIds.length === 0) {
    return res.status(400).json({ message: "The basket is empty" });
  }
  if (bookIds.length > MAX_BOOKS) {
    return res
      .status(400)
      .json({ message: `Only ${MAX_BOOKS} books can be issued at a time` });
  }
  if (new Set(bookIds).size !== bookIds.length) {
    return res.status(400).json({ message: "Duplicate books in the request" });
  }
  if (!LOAN_DAYS.includes(Number(days))) {
    return res.status(400).json({ message: "Invalid loan period" });
  }

  const books = readJson(booksFile);
  const selected = [];

  for (const id of bookIds) {
    const book = books.find((b) => b.id === Number(id));
    if (!book) {
      return res.status(400).json({ message: "Book not found" });
    }
    if (book.available < 1) {
      return res.status(400).json({ message: `${book.title} is not available` });
    }
    selected.push(book);
  }

  selected.forEach((book) => {
    book.available -= 1;
  });
  writeJson(booksFile, books);

  const loans = readJson(loansFile);
  const issuedAt = new Date();
  const loan = {
    id: nextId(loans, 1001),
    member: { id: member.id, name: member.name },
    books: selected.map((b) => ({ id: b.id, title: b.title, icon: b.icon })),
    issuedAt: issuedAt.toISOString(),
    dueDate: new Date(issuedAt.getTime() + Number(days) * DAY_MS).toISOString(),
    returnedAt: null,
    status: "Issued",
  };
  loans.push(loan);
  writeJson(loansFile, loans);
  res.status(201).json(loan);
});

app.patch("/api/loans/:id/return", (req, res) => {
  const loans = readJson(loansFile);
  const loan = loans.find((l) => l.id === Number(req.params.id));

  if (!loan) {
    return res.status(404).json({ message: "Loan not found" });
  }
  if (loan.status === "Returned") {
    return res.status(400).json({ message: "This loan is already returned" });
  }

  const books = readJson(booksFile);
  loan.books.forEach((item) => {
    const book = books.find((b) => b.id === item.id);
    if (book) {
      book.available = Math.min(book.total, book.available + 1);
    }
  });

  loan.status = "Returned";
  loan.returnedAt = new Date().toISOString();
  writeJson(booksFile, books);
  writeJson(loansFile, loans);
  res.json(loan);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

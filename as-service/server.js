const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const db = new sqlite3.Database("./db.sqlite");

// DB 테이블 생성
db.run(`CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  phone TEXT,
  product TEXT,
  issue TEXT,
  status TEXT DEFAULT '접수',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

// 접수 페이지
app.get("/", (req, res) => {
  res.render("index");
});

// 접수 처리
app.post("/submit", (req, res) => {
  const { name, phone, product, issue } = req.body;
  db.run(
    "INSERT INTO requests (name, phone, product, issue) VALUES (?, ?, ?, ?)",
    [name, phone, product, issue],
    () => res.redirect("/")
  );
});

// 관리자 페이지
app.get("/admin", (req, res) => {
  db.all("SELECT * FROM requests ORDER BY created_at DESC", (err, rows) => {
    res.render("admin", { requests: rows });
  });
});

// 상태 업데이트
app.post("/update/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  db.run("UPDATE requests SET status=? WHERE id=?", [status, id], () => {
    res.redirect("/admin");
  });
});

// 고객 조회 페이지
app.get("/search", (req, res) => {
  res.render("search");
});

app.post("/search", (req, res) => {
  const { phone } = req.body;
  db.all("SELECT * FROM requests WHERE phone=?", [phone], (err, rows) => {
    res.render("search_result", { requests: rows });
  });
});

// 상세 조회 페이지 (공개형)
app.get("/detail/:id", (req, res) => {
  const { id } = req.params;
  db.get("SELECT * FROM requests WHERE id=?", [id], (err, row) => {
    if (!row) return res.send("해당 접수 건이 없습니다.");
    res.render("detail", { request: row });
  });
});

app.listen(3000, () => console.log("서버 실행 중: http://localhost:3000"));
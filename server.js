const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const session = require("express-session");

const app = express();
app.use(express.urlencoded({ extended: true }));

// ===== Session =====
app.use(session({
  secret: "secret123",
  resave: false,
  saveUninitialized: true
}));

function checkAuth(req, res, next) {
  if (!req.session.user) return res.redirect("/login");
  next();
}

// ===== Upload folder =====
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// ===== Database =====
const db = new sqlite3.Database("contract.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT UNIQUE,
      password TEXT,
      role TEXT
    )
  `);

  db.run(`INSERT OR IGNORE INTO users VALUES (1,'vivek saha','123','admin')`);
  db.run(`INSERT OR IGNORE INTO users VALUES (2,'maker','123','maker')`);

  db.run(`
    CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT,
      contract_with TEXT,
      start TEXT,
      end TEXT,
      remarks TEXT,
      file TEXT,
      user TEXT,
      status TEXT
    )
  `);
});

// ===== Login =====
app.get("/login", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Login</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-dark d-flex justify-content-center align-items-center vh-100">
<div class="card p-4 shadow" style="width:350px;">
<h3 class="text-center mb-3">🔐 Login</h3>
<form method="POST">
<input name="username" placeholder="Username" class="form-control mb-2" required>
<input type="password" name="password" placeholder="Password" class="form-control mb-3" required>
<button class="btn btn-primary w-100">Login</button>
</form>
</div>
</body>
</html>
  `);
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  db.get(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, user) => {
      if (!user) return res.send("User not found");
      req.session.user = user;
      res.redirect("/");
    }
  );
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/login"));
});

// ===== Upload setup =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// ===== Home / Upload =====
app.get("/", checkAuth, (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Upload Contract</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<nav class="navbar navbar-dark bg-primary">
<div class="container">
<span class="navbar-brand">📄 Contract Manager</span>
<div>
<a href="/dashboard" class="btn btn-light">Dashboard</a>
<a href="/logout" class="btn btn-danger ms-2">Logout</a>
</div>
</div>
</nav>

<div class="container mt-5">
<div class="card shadow p-4">
<h3 class="mb-4">Upload Contract</h3>
<form action="/upload" method="POST" enctype="multipart/form-data">

<label>Contract Type</label>
<select name="type" class="form-control mb-3">
<option>Service</option>
<option>Vendor</option>
<option>Employee</option>
</select>

<label>Contract With</label>
<input type="text" name="contract_with" placeholder="Contract With" class="form-control mb-3" required>

<label>Start Date</label>
<input type="date" name="start" class="form-control mb-3" required>

<label>Expiry Date</label>
<input type="date" name="end" class="form-control mb-3" required>

<label>Remarks</label>
<input type="text" name="remarks" placeholder="Remarks" class="form-control mb-3">

<label>Upload File</label>
<input type="file" name="file" class="form-control mb-3">

<button class="btn btn-success w-100">Upload Contract</button>
</form>
</div>
</div>

</body>
</html>
  `);
});

app.post("/upload", checkAuth, upload.single("file"), (req, res) => {
  const { type, contract_with, start, end, remarks } = req.body;
  const file = req.file ? req.file.filename : "";
  db.run(`
    INSERT INTO contracts
    (type, contract_with, start, end, remarks, file, user, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending')
  `,
  [type, contract_with, start, end, remarks, file, req.session.user.username],
  () => res.redirect("/dashboard"));
});

// ===== Edit Contract =====
app.get("/edit/:id", checkAuth, (req, res) => {
  const id = req.params.id;
  db.get("SELECT * FROM contracts WHERE id=?", [id], (err, contract) => {
    if (!contract) return res.send("Contract not found");
    if (req.session.user.role === "maker" && contract.user !== req.session.user.username)
      return res.send("Access denied");

    res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Edit Contract</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<div class="container mt-5">
<div class="card shadow p-4">
<h3 class="mb-4">Edit Contract</h3>
<form action="/edit/${id}" method="POST" enctype="multipart/form-data">

<label>Contract Type</label>
<select name="type" class="form-control mb-3">
<option ${contract.type==="Service"?"selected":""}>Service</option>
<option ${contract.type==="Vendor"?"selected":""}>Vendor</option>
<option ${contract.type==="Employee"?"selected":""}>Employee</option>
</select>

<label>Contract With</label>
<input type="text" name="contract_with" value="${contract.contract_with}" class="form-control mb-3" required>

<label>Start Date</label>
<input type="date" name="start" value="${contract.start}" class="form-control mb-3" required>

<label>Expiry Date</label>
<input type="date" name="end" value="${contract.end}" class="form-control mb-3" required>

<label>Remarks</label>
<input type="text" name="remarks" value="${contract.remarks}" class="form-control mb-3">

<label>Replace File (optional)</label>
<input type="file" name="file" class="form-control mb-3">

<button class="btn btn-primary w-100">Update Contract</button>
</form>
</div>
</div>
</body>
</html>
    `);
  });
});

app.post("/edit/:id", checkAuth, upload.single("file"), (req, res) => {
  const id = req.params.id;
  const { type, contract_with, start, end, remarks } = req.body;

  db.get("SELECT * FROM contracts WHERE id=?", [id], (err, contract) => {
    if (!contract) return res.send("Contract not found");
    if (req.session.user.role === "maker" && contract.user !== req.session.user.username)
      return res.send("Access denied");

    let file = contract.file;
    if (req.file) file = req.file.filename;

    db.run(`UPDATE contracts SET
      type=?, contract_with=?, start=?, end=?, remarks=?, file=?, status='Pending'
      WHERE id=?`,
      [type, contract_with, start, end, remarks, file, id],
      () => res.redirect("/dashboard"));
  });
});

// ===== Approve / Reject =====
app.get("/approve/:id", checkAuth, (req, res) => {
  if (req.session.user.role !== "admin") return res.send("Access denied");
  db.run("UPDATE contracts SET status='Approved' WHERE id=?", [req.params.id], () => res.redirect("/dashboard"));
});

app.get("/reject/:id", checkAuth, (req, res) => {
  if (req.session.user.role !== "admin") return res.send("Access denied");
  db.run("UPDATE contracts SET status='Rejected' WHERE id=?", [req.params.id], () => res.redirect("/dashboard"));
});

// ===== Dashboard =====
app.get("/dashboard", checkAuth, (req, res) => {
  let query = "SELECT * FROM contracts";
  if (req.session.user.role === "maker") query += ` WHERE user='${req.session.user.username}'`;

  db.all(query, [], (err, rows) => {
    const badge = (status) => {
      if (status === "Approved") return "success";
      if (status === "Rejected") return "danger";
      return "warning";
    };

    let table = rows.map(r => {
      let actions = `<a href="/edit/${r.id}" class="btn btn-info btn-sm">Edit</a>`;
      if (req.session.user.role === "admin" && r.status === "Pending") {
        actions += `
        <a href="/approve/${r.id}" class="btn btn-success btn-sm ms-1">Approve</a>
        <a href="/reject/${r.id}" class="btn btn-danger btn-sm ms-1">Reject</a>`;
      }

      return `
<tr>
<td>${r.type}</td>
<td>${r.contract_with}</td>
<td>${r.user}</td>
<td>${r.start}</td>
<td>${r.end}</td>
<td>${r.remarks}</td>
<td><span class="badge bg-${badge(r.status)}">${r.status}</span></td>
<td>${actions}</td>
</tr>`;
    }).join("");

    res.send(`
<!DOCTYPE html>
<html>
<head>
<title>Dashboard</title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-light">
<nav class="navbar navbar-dark bg-primary">
<div class="container">
<span class="navbar-brand">📊 Dashboard</span>
<a href="/" class="btn btn-light">Home</a>
<a href="/logout" class="btn btn-danger ms-2">Logout</a>
</div>
</nav>

<div class="container mt-5">
<div class="card shadow p-4">
<h3 class="mb-4">Contracts</h3>
<table class="table table-hover table-bordered">
<thead class="table-dark">
<tr>
<th>Type</th>
<th>With</th>
<th>User</th>
<th>Start Date</th>
<th>Expiry Date</th>
<th>Remarks</th>
<th>Status</th>
<th>Action</th>
</tr>
</thead>
<tbody>
${table}
</tbody>
</table>
</div>
</div>
</body>
</html>
    `);
  });
});

// ===== Start Server =====
app.listen(3000, () =>
  console.log("👉 Server running: http://localhost:3000/login")
);

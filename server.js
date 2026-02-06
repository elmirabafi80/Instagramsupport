const http = require("http");
const fs = require("fs");
const path = require("path");

// ⚠️ پورت برای Render
const PORT = process.env.PORT || 3000;

// مسیر فایل‌ها
const indexPath = path.join(__dirname, "index.html");
const usersPath = path.join(__dirname, "users.json");

// چاپ مسیر فایل برای اطمینان
console.log("users.json path:", usersPath);

// اگر فایل JSON وجود نداره، بسازش به صورت آرایه خالی
if (!fs.existsSync(usersPath)) {
  fs.writeFileSync(usersPath, "[]", "utf8");
  console.log("Created empty users.json");
}

const server = http.createServer((req, res) => {

  // GET HTML
  if (req.method === "GET" && req.url === "/") {
    const html = fs.readFileSync(indexPath, "utf8");
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(html);
  }

  // POST /change-password
  if (req.method === "POST" && req.url === "/change-password") {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
    });

    req.on("end", () => {
      console.log("Received body:", body);

      try {
        const newEntry = JSON.parse(body);

        let users = [];
        const fileContent = fs.readFileSync(usersPath, "utf8");
        if (fileContent) users = JSON.parse(fileContent);

        users.push({
          ...newEntry,
          time: new Date().toISOString()
        });

        fs.writeFileSync(usersPath, JSON.stringify(users, null, 2), "utf8");
        console.log("✅ Saved:", newEntry);

        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: true }));

      } catch (err) {
        console.error("❌ Error:", err);

        res.writeHead(500, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });

    return;
  }

  // GET users.json
  if (req.method === "GET" && req.url === "/users.json") {
    const data = fs.readFileSync(usersPath, "utf8");
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(data);
  }

  // مسیر غیرمجاز
  res.writeHead(404);
  res.end("Not Found");
});

// ⚠️ شروع سرور روی پورت Render
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

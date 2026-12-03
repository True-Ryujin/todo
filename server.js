// Zero-dependency server: no npm install, no database.
const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const PORT = process.env.PORT || 80;
let instance = { id: os.hostname(), az: "local" };

// Read this EC2 instance's ID and zone (IMDSv2)
async function loadInstanceInfo() {
  const base = "http://169.254.169.254/latest";
  try {
    const token = await fetch(base + "/api/token", {
      method: "PUT",
      headers: { "X-aws-ec2-metadata-token-ttl-seconds": "21600" },
      signal: AbortSignal.timeout(1000),
    }).then((r) => { if (!r.ok) throw new Error("no IMDS"); return r.text(); });
    const get = (p) =>
      fetch(base + "/meta-data/" + p, {
        headers: { "X-aws-ec2-metadata-token": token },
        signal: AbortSignal.timeout(1000),
      }).then((r) => { if (!r.ok) throw new Error("no IMDS"); return r.text(); });
    instance = { id: await get("instance-id"), az: await get("placement/availability-zone") };
  } catch (e) { /* not on EC2 */ }
}

const page = fs.readFileSync(path.join(__dirname, "public", "index.html"));

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");

  if (url.pathname === "/health") {            // ALB health check
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("ok");
  }
  if (url.pathname === "/api/info") {          // which instance answered?
    res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    return res.end(JSON.stringify(instance));
  }
  if (url.pathname === "/heavy") {             // CPU burner for load tests: /heavy?ms=100 (max 500)
    const ms = Math.min(parseInt(url.searchParams.get("ms")) || 100, 500);
    const end = Date.now() + ms;
    while (Date.now() < end) Math.sqrt(Math.random());
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("done by " + instance.id);
  }
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
  res.end(page);
});

loadInstanceInfo().then(() =>
  server.listen(PORT, "0.0.0.0", () => console.log(`Running on ${PORT} (${instance.id}, ${instance.az})`))
);

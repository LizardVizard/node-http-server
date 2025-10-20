import http from "node:http";
import fs from "node:fs/promises";

const hostname = "127.0.0.1";
const port = 3000;

const escapeHTML = (str) => {
  if (str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const errorPage = (reason) => {
  const cleanReason = escapeHTML(reason);
  return `
    <!doctype html>
    <html>
        <head>
            <title>Error page</title>
            <link href="style.css" rel="stylesheet"/>
        </head>
        <body>
            <div class="content">
                <h1>Something went wrong (${cleanReason})</h1>
            </div>
        </body>
    </html>
    `;
};

const notFoundFile = "./not-found.html";
const routes = {
  "/": { file: "./index.html", type: "text/html" },
  "/about": { file: "./about.html", type: "text/html" },
  "/contact-me": { file: "./contact.html", type: "text/html" },
  "/style.css": { file: "./style.css", type: "text/css" },
};

const server = http.createServer(async (req, res) => {
  let statusCode = -1;
  let contentType = "type is not set";
  let filePath = "path is not set";

  const route = routes[req.url];

  if (route) {
    statusCode = 200;
    contentType = route.type;
    filePath = route.file;
  } else {
    statusCode = 404;
    contentType = "text/html";
    filePath = notFoundFile;
  }

  res.statusCode = statusCode;
  res.setHeader("Content-Type", contentType);
  let page;

  try {
    page = await fs.readFile(filePath, "utf8");
    // throw new Error("Error while reading files");
  } catch (error) {
    console.log("Page file read error: ", error);
    page = errorPage("The page failed to load");
  }

  res.end(page);
});

server.listen(port, hostname, () => {
  console.log(`Running server at http://${hostname}:${port}`);
});

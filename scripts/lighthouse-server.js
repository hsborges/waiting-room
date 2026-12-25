// Serves dist/ like GitHub Pages: compressed, under /waiting-room/, with the redirect of
// /config to /config/ and with 404.html for unknown paths.
const fs = require("node:fs");
const compression = require("compression");
const express = require("express");

const notFound = fs.readFileSync("dist/404.html", "utf8");

const app = express();
app.use(compression());
app.use("/waiting-room", express.static("dist"), (_request, response) =>
  response.status(404).send(notFound)
);
app.listen(4015, "localhost", error => {
  // Express 5 calls this also when the port is taken.
  if (error) throw error;
  console.log("Serving dist/ on port 4015");
});

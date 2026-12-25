// Serves dist/ like GitHub Pages: compressed, under /waiting-room/, with the redirect of
// /config to /config/ and with 404.html for unknown paths.
const path = require("node:path");
const compression = require("compression");
const express = require("express");

const app = express();
app.use(compression());
app.use("/waiting-room", express.static("dist"), (_request, response) =>
  response.status(404).sendFile(path.resolve("dist/404.html"))
);
app.listen(4015, "localhost", () => console.log("Serving dist/ on port 4015"));

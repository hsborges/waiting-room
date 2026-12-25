// Serves dist/ like GitHub Pages: compressed, under /waiting-room/ and with 404 for unknown paths.
// Difference: /config answers with index.html, while the published site still returns 404 (#34).
const compression = require("compression");
const express = require("express");

const app = express();
app.use(compression());
app.use("/waiting-room", express.static("dist"));
app.get("/waiting-room/config", (req, res) =>
  res.sendFile("index.html", { root: "dist" })
);
app.listen(4015, () => console.log("Serving dist/ on port 4015"));

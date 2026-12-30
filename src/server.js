import "./env.js";
import express from "express";
import { router } from "./routes.js";

const app = express();
app.use(express.json({ limit: "1mb" }));
app.get("/", (req, res) => res.json({ status: "Email Priority Classifier API is running" }));
app.use("/emails", router);

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.status === 400 ? "Invalid JSON body" : "Server error" });
});

const port = process.env.PORT || 3000;
app.listen(port, (error) => {
  if (error) {
    console.error(`Could not start: ${error.message}`);
    process.exit(1);
  }
  console.log(`API running at http://localhost:${port}`);
});

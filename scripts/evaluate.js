// Compares AI output with your hand labels, for prompt v1 (before) and v2 (after)
import "../src/env.js";
import { readFileSync, writeFileSync } from "node:fs";
import { classifyEmail } from "../src/classifier.js";

const emails = JSON.parse(readFileSync("data/sample-emails.json", "utf8"));
const keys = ["category", "priority", "deadline"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = {};

for (const version of ["v1", "v2"]) {
  const correct = { category: 0, priority: 0, deadline: 0 };
  const mistakes = [];
  let done = 0;

  for (const email of emails) {
    try {
      const ai = await classifyEmail(email, version);
      done++;
      for (const k of keys) {
        if (ai[k] === email.label[k]) correct[k]++;
        else mistakes.push({ subject: email.subject, field: k, mine: email.label[k], ai: ai[k] });
      }
    } catch (err) {
      console.error(`\n${version} failed on "${email.subject}": ${err.message}`);
    }
    process.stdout.write(`\r${version}: ${done}/${emails.length}`);
    await sleep(4500); // stay under rate limits
  }

  const accuracy = Object.fromEntries(
    keys.map((k) => [k, done ? `${((100 * correct[k]) / done).toFixed(1)}%` : "n/a"])
  );
  report[version] = { evaluated: done, accuracy, mistakes };
  console.log("");
}

console.table({ "Before (v1)": report.v1.accuracy, "After (v2)": report.v2.accuracy });
writeFileSync("accuracy-report.json", JSON.stringify(report, null, 2));
console.log("Details saved to accuracy-report.json");

import { readFileSync } from "node:fs";
import { db, insertEmail } from "../src/db.js";

const emails = JSON.parse(readFileSync("data/sample-emails.json", "utf8"));
db.exec("DELETE FROM emails; DELETE FROM sqlite_sequence WHERE name='emails';");
emails.forEach(insertEmail);
console.log(`Seeded ${emails.length} emails (old rows cleared).`);

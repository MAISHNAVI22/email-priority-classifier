# Email Priority Classifier (Backend)
Node.js, Express, SQLite (built into Node) and the Gemini API.

## Setup
1. Install Node.js 22.13 or newer (`node -v` to check).
2. Unzip, then in VS Code: File > Open Folder > `email-priority-classifier`.
3. Terminal: `npm install`
4. Copy `.env.example` to `.env` and paste your key from https://aistudio.google.com/apikey
5. `npm run seed` then `npm start` (or press F5).

An "SQLite is experimental" warning is harmless.

## Postman
Import `postman/EmailClassifier.postman_collection.json`, then run requests 01 to 10 in order.
Request 02 saves the new id, which 04, 08, 09 and 10 use.
Note: `?priority=high` is empty until some emails have been classified.

## Routes
| Method | Route | Use |
|---|---|---|
| POST | /emails | Paste one email |
| POST | /emails/import | Import many: `{ "emails": [...] }` |
| GET | /emails?priority=high | List and filter (also category, user_id) |
| GET/PUT/DELETE | /emails/:id | Read, update, delete |
| POST | /emails/:id/classify | Returns `{category, priority, deadline, reply}` |

## Accuracy
1. Check every `label` in `data/sample-emails.json` and change any you disagree with.
2. `npm run evaluate` (60 AI calls, several minutes).
3. Report the before/after table. Mistakes are listed in `accuracy-report.json`.

v2 was written with these labelling rules in mind, so for a fair result also test on a few
new emails that you did not use while improving the prompt.

No login is included: user_id is taken from the request. Use it locally with sample emails only.

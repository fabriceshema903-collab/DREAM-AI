# DREAM AI — starter project

## What this version does
- Collects a student's grade, school, country, subjects, interests and goals.
- Sends the profile only for the current search request.
- Uses the Gemini API with Google Search grounding to find current opportunities.
- Shows Gemini's answer and the source links returned by the API.
- Does not create accounts or save student profiles to a database.

## Important: Gemini account vs Gemini API
A normal Gemini website subscription/login is not automatically the same as API access.
Create an API key in Google AI Studio. API usage follows the Gemini API project's limits and pricing.
Keep the key private. Never put it in `public/script.js` or `public/index.html`.

## Requirements
Install Node.js 22 LTS or later from https://nodejs.org/ . No Python is needed.

## Setup
1. Extract the DREAM_AI folder.
2. Open the folder.
3. Copy `.env.example` and rename the copy to `.env`.
4. Open `.env` in Notepad and replace `PASTE_YOUR_GEMINI_API_KEY_HERE` with your key.
5. Open Command Prompt in the DREAM_AI folder.
6. Run:
   npm install
7. Then run:
   npm start
8. Open http://localhost:3000 in your browser.

Keep the Command Prompt window open while using the site. Press Ctrl+C there to stop it.

## Where to edit
- `public/index.html` — page wording, form fields, headings and page structure.
- `public/style.css` — colors, fonts, spacing, sizes, glow effects and responsive layout.
- `public/script.js` — form behavior, loading state and how results/sources appear.
- `server.js` — Gemini connection, prompt/instructions, validation and search behavior.
- `.env` — private Gemini API key, model name and local port. Do not share this file.
- `package.json` — installed Node packages and start command.

## Changing the design colors
At the top of `public/style.css`, edit the CSS variables in `:root`.
- `--bg` is the page background.
- `--green` and `--green2` are green accents.
- `--yellow` is the yellow accent.
- `--panel` is the panel background.

## Changing Gemini behavior
Open `server.js` and edit the text inside `const prompt = \`...\`;`.
For example, you can change the number of opportunities, the countries to prioritize, or the advice format.

## Privacy and deployment
The app does not intentionally store student profiles. The server processes each submitted profile in memory for the request. The hosting provider and Google API may process request data under their own terms, so publish a clear privacy notice before making the app public. Do not deploy the development server as-is for a large public audience; add rate limiting, abuse protection and appropriate hosting controls first.

The API key belongs to the project owner, but usage is charged/limited according to the API key's Google AI Studio project, not the consumer Gemini chat subscription.

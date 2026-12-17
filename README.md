# AI Employee Roster Generator

Plans a month of staff shifts from an existing August 2025 roster, then reviews the result with Google Gemini.

![AI roster review showing notes on low Sunday cover, manager gaps and long work runs](docs/screenshots/ai-review.png)

## Features

- **AI roster review:** Gemini points out low cover, departments with nobody on duty, long work runs and uneven days off.
- **Any month from one roster:** upload a CSV or Excel file and the weekly shifts are rotated across the month you choose.
- **Clear roster grid:** each shift is a bar placed on the day, coloured by type, with a daily headcount and filters.
- **New employees:** each new starter follows someone with the same shift and job title.
- **Several datasets:** analyse more than one roster and switch between them.
- **Export:** colour-coded Excel, or CSV.

## Screenshots

All names and addresses shown are made up.

### Monthly roster

![Monthly roster grid with coloured shift bars and the number of people on duty each day](docs/screenshots/roster.png)

### Dataset analysis

![Dataset analysis in progress, with a scan line moving across a map of every shift](docs/screenshots/ai-analysis.png)

### New employees

![Generated roster for four new employees](docs/screenshots/new-employees.png)

### Start screen

![Start screen with options to upload a roster or analyse the sample data](docs/screenshots/start.png)

## Run it locally

1. Install Node.js 20 or newer, then run `npm install`.
2. Copy `.env.example` to `.env` and add a [Gemini API key](https://aistudio.google.com/apikey).
3. Run `npm run dev`.

Everything except **Review with AI** works without a key.

## What the AI does

- **AI roster review** is a Gemini call. The app calculates cover, work runs and days off, and Gemini writes short notes about them.
- Names are replaced with numbers before sending. Addresses and vans are never sent. Dates, job titles and department names are.
- Roster generation itself is a fixed weekly rotation, not an AI model.

## Built with

React, TypeScript, Vite, Tailwind CSS, Netlify Functions and the Gemini API.

## Deploy to Netlify

1. Fork this repository, or push your own copy to GitHub.
2. In Netlify, choose **Add new project**, then import the repository. `netlify.toml` already holds the build settings.
3. Under the project's environment variables, add `GEMINI_API_KEY`.
4. Deploy.

Never commit `.env`. The sample data in `src/data` is fictional; don't replace it with real staff details in a public repository.

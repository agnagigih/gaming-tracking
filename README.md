# Game Backlog Manager

Nuxt 4 · TypeScript · Tailwind CSS · Nuxt UI · Apache ECharts · Google Sheets as the database · Vercel.

Tracks owned / wishlist / playing / completed games, purchase price, playtime, cost per hour and completion rate.

## 1. Google Sheet setup

1. Create a Google Sheet. Rename the first tab to **`Games`**.
2. Put this header in row 1 (A1:J1):
   `id | title | platform | status | price | hours | rating | addedAt | completedAt | notes`
3. In Google Cloud Console: create a project → enable **Google Sheets API** → create a **service account** → add a JSON key.
4. Share the sheet with the service account's email as **Editor**.
5. Copy `.env.example` to `.env` and fill in the email, private key (from the JSON) and the sheet ID (the long string in the sheet URL).

## 2. Run

```bash
npm install
npm run dev
```

## 3. Deploy

Push to GitHub, import the repo in Vercel (Nuxt is auto-detected), and add the same four env vars
(`NUXT_GOOGLE_SERVICE_ACCOUNT_EMAIL`, `NUXT_GOOGLE_PRIVATE_KEY`, `NUXT_GOOGLE_SHEET_ID`, `NUXT_PUBLIC_CURRENCY`).

**Auth:** the app has none, and anyone with the URL can edit your sheet. Turn on Vercel *Deployment Protection* (password/SSO) in project settings.

## Metrics

- **Cost per hour** = price / hours (blank until a game has playtime).
- **Avg cost per hour** = spend on games you've played / total hours (unplayed purchases excluded).
- **Completion rate** = completed / everything owned (owned + playing + completed); wishlist excluded.

## Layout

```
shared/types.ts          types + cost/hour + summary maths (used by app and server)
server/utils/sheets.ts   Sheets REST client, row mapping, validation
server/api/games/*       GET / POST / PUT / DELETE
app/pages/index.vue      dashboard (stats + ECharts)
app/pages/games.vue      table, filter, add/edit modal
```

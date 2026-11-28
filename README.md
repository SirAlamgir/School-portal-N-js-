# School Result Manager — Next.js (frontend + backend ek hi project)

Ek hi app: pages (`src/app`) aur API (`src/app/api`) dono Next.js mein hain, isliye sirf **ek** deploy karna hota hai.

## Local par chalana
```bash
npm install
npm run dev          # http://localhost:3000
```
`.env.local` mein MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD pehle se hain.
Pehli dafa chalne par admin khud ban jata hai: `admin@school.com` / `admin123`.

## Vercel par deploy
1. Project GitHub par push karein (`.env.local` push nahi hota, gitignore mein hai).
2. Vercel -> New Project -> repo chunein (Framework: Next.js, koi setting badalni nahi).
3. Environment Variables mein ye 4 add karein: `MONGODB_URI`, `JWT_SECRET` (lambi random string), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
4. MongoDB Atlas -> Network Access -> `0.0.0.0/0` allow karein (Vercel ke IP badalte rehte hain).
5. Deploy. Frontend aur API ek hi domain par chalenge.

## Folder map
- `src/app/api/**`  : saari API (auth, users, classes, subjects, students, requests, marks, results, notifications)
- `src/server/**`   : database connection, models, helpers
- `src/app/**`      : pages (login, admin, teacher, notifications)
- `src/views`, `src/components` : screens aur UI components

Rules: marks sirf number ya A/a; pass mark har subject mein 40%; missing marks ka alert class incharge ko.

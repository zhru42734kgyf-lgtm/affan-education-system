# Affan Education System

School teachers ke liye online class register. Teacher apni class kholte hain, students ki details likhte hain aur roz ki hazri lagate hain.

## Abhi kya hai

- `/`: home page
- `/panel`: teacher panel, students ki list aur details
- `/panel/hazri`: roz ki hazri

Abhi sab kuch sample data par chalta hai. Page refresh karne par data reset ho jata hai, aur login abhi nahi hai. Isliye asli students ki details abhi na likhein.

## Technology

TanStack Start (React 19, TypeScript), Tailwind CSS 4, shadcn/ui, React Hook Form, Zod. Hosting Netlify par.

## Apne computer par chalana

Node 22.13+ ya 24 aur pnpm chahiye.

```bash
pnpm install
pnpm dev
```

Phir `http://localhost:3000` kholein.

## Aage ka kaam

Teacher login, data hamesha save hona, admin panel, marks, fees, homework aur reports. Poori list [PLAN.md](PLAN.md) mein hai.

# Home Chatter Trade

A Vite + React + Supabase marketplace app with product posting, chat inbox, seller dashboard, and payment boost tiers.

## Setup

1. Install dependencies:
   - `npm install` or `pnpm install` or `yarn install`
2. Run locally:
   - `npm run dev`
3. Build for production:
   - `npm run build`

## Notes

- This project depends on packages in `package.json`; install them before opening the workspace for accurate diagnostics.
- Supabase function files in `supabase/functions` use Deno-compatible imports and require Supabase function deployment.
- Configure environment variables in `.env` or your Supabase project before running.

## GitHub Push

- Review `.gitignore` to ensure `node_modules`, build outputs, and local log files are excluded.
- Commit all changes, then push to the remote GitHub repository.

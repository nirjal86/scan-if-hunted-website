# Final Deployment Checklist

## Build and files

- [x] `npm run build` passes locally.
- [x] Windows installer exists in `public/downloads`.
- [x] Windows installer is included in `dist/downloads` after build.
- [x] Netlify SPA routing is configured with `public/_redirects`.
- [x] Vercel SPA routing is configured with `vercel.json`.

## Required deployment environment variables

Add these in Netlify or Vercel project settings:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Never add a Supabase service-role key to frontend code or frontend deployment variables.

## Supabase dashboard reminders

- [ ] Enable the Email auth provider.
- [ ] Set the production Site URL.
- [ ] Add production redirect URLs.
- [ ] Keep the anon/public key in frontend variables only.
- [ ] If profile tables are added later, enable Row Level Security and user-scoped policies.

## Manual production test checklist

- [ ] Home page loads with Scan If Hunted / CyberShield Nepal branding.
- [ ] Login page renders and shows clear errors for invalid login.
- [ ] Signup page renders and creates users through Supabase Auth.
- [ ] Protected pages redirect unauthenticated users to Login.
- [ ] Authenticated users can open Dashboard, Download, Reports, Settings, Security, and Help.
- [ ] Logout returns the user to Login.
- [ ] Download button points to `/downloads/Scan_If_Hunted_Setup_v1.0.0.exe`.
- [ ] Installer download works from the deployed domain.
- [ ] Refreshing `/dashboard`, `/login`, `/signup`, `/download`, and `/help` works after deployment.
- [ ] Academic/prototype safety guidance is visible in Help/FAQ and Download areas.
- [ ] No page instructs users to run Python, extract an archive, or use an old package flow.

## Known non-blocking build warnings

- Browserslist data may be outdated.
- `mammoth.browser.js` emits an `eval` warning.
- Bundle chunks may exceed 500 KB.

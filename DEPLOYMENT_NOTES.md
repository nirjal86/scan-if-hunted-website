# Deployment Notes

## Build settings

- Build command: `npm run build`
- Publish directory: `dist`

## Required environment variables

Add these in Netlify or Vercel project settings before deploying:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Use the Supabase anon/public key only. Never add a Supabase service-role key to frontend code, `.env` files, Netlify, or Vercel client-side variables.

## Supabase Auth settings

In the Supabase dashboard:

- Enable the Email auth provider.
- Set the Site URL to the deployed website URL.
- Add deployed URLs to the allowed redirect URLs.
- If profile tables are added later, enable Row Level Security and create user-scoped policies.

## Installer file

The production installer must be copied to:

```text
public/downloads/Scan_If_Hunted_Setup_v1.0.0.exe
```

The website download URL is:

```text
/downloads/Scan_If_Hunted_Setup_v1.0.0.exe
```

Do not use a placeholder installer for production.

# Home Digital Twin

A mobile-first private home renovation and digital twin web application.

## Architecture
- **GitHub Pages:** public static React + TypeScript application.
- **Supabase Auth:** existing authorized owner account only. No public signup UI.
- **Supabase Storage:** **private** `house-models` bucket for GLB scans. Models are never deployed with the static site.
- **Supabase RLS:** access restricted to explicit `allowed_users` rows and per-user storage paths.
- **Three.js:** interactive model viewer with touch gestures and object visibility controls.

## Security setup (required before uploading any home scans)
1. Create the Supabase project and keep database password/service role credentials secret.
2. Under **Authentication > Users**, create an email/password account for yourself. Confirm its email. Save its UUID.
3. Under **Authentication > Providers** / **Sign In / Providers**, turn **Allow new users to sign up** off. Keep email confirmation and configure MFA as desired.
4. Run `supabase/setup.sql` in **SQL Editor**.
5. Run `insert into public.allowed_users(user_id) values ('YOUR-UUID') on conflict do nothing;` substituting your UUID.
6. Under **Authentication > URL Configuration**, set Site URL to `https://swegdeg.github.io/home-digital-twin/` and add that exact redirect URL.
7. Check that Storage > `house-models` shows **Private** (not public). The SQL setup creates it automatically.
8. Test an unauthenticated request and an unapproved account: neither should be able to list/download objects.

### GitHub Pages deployment
Go to repository **Settings > Pages > Build and deployment > Source** and choose **GitHub Actions**. Pushes to `main` use `.github/workflows/deploy.yml` to build and publish the website.

### Start locally
```bash
npm install
npm run dev
```

The Supabase **publishable** browser key is safe to embed in web code; it is not an authorization boundary. **Never** use the secret/service-role key or database password in browser files or GitHub Pages.

**Only upload .glb files once the SQL and allowlist are configured.** The first floor scan includes a garage that was not fully scanned. Polycam's room labels are provisional, and all scan measurements require verification.

### Current prototype
- Secure login page with authorization allowlist check
- Mobile-friendly dashboard
- Authenticated private storage upload/download
- Three.js GLB viewer with orbit, pan, zoom, fullscreen and named ceiling/furniture toggles

Next: floor-specific navigation, semantic object mapping, measurement annotation, editing, renovation variants, additional room scans and owner-managed media.

## Ongoing development

See DEVELOPMENT_PROGRESS.md for the latest completed work, limitations and exact next task; ROADMAP.md and SPECIFICATION.md retain the full development scope. ARCHITECTURE.md describes storage compatibility and coordinate assumptions. Run npm test, npm run typecheck, npm run build, and npm run test:e2e (install Playwright Chromium first). Supabase changes are documented in supabase/MIGRATIONS.md and are never applied automatically.

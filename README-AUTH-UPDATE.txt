YOUR UNIVERSE — SUPABASE AUTHENTICATION UPDATE

1. Extract this ZIP into the root of your existing Vite project (the folder containing package.json).
2. Allow the files to merge and overwrite the matching files.
3. Keep your existing .env.local file. Do not replace it with .env.example.
4. Check that .env.local contains:
   VITE_SUPABASE_URL=https://zahpypcgzsymmwasxtxz.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-existing-publishable-key
5. In the VS Code terminal, run: npm install
6. Then run: npm run dev
7. Click SIGN IN in the top-right corner and test with an email address you can access.

This update adds the shared Supabase client, an authentication context, and an email magic-link sign-in modal. It does not yet migrate My Universe profile answers, fruit votes, riddles, leaderboard data, or time capsules into the database. Those are the next integration steps.

Never add a Supabase service_role or sb_secret key to a Vite environment variable or frontend source file.

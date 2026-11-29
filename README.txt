Update 2026-11-29 - Spaceship Wolves tab

Copy these files into the dashboard project, keeping the same paths:

  pages/index.js                 (modified)  - adds the "Spaceship Wolves" tab + panel
  pages/api/spaceship-wolves.js  (NEW)       - API: reviewed_matches + before/current total_duels
  public/dashboard.js            (modified)  - tab rendering + Download CSV

1) Run _RUN_IN_SUPABASE_ONLY/spaceship_wolves_views.sql in Supabase SQL editor FIRST.
2) Then deploy as usual.

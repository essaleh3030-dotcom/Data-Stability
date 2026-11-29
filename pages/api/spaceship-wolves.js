// pages/api/spaceship-wolves.js — Reviewed matches with Before / Current total duels
import { createClient } from '@supabase/supabase-js';

let _cache = null;
let _cacheTime = 0;
const CACHE_TTL = 60_000;

async function fetchAll(supabase, table, cols) {
  const all = [];
  const PAGE = 1000;
  let from = 0;
  while (true) {
    const { data, error } = await supabase.from(table).select(cols).range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    if (!data || !data.length) break;
    all.push(...data);
    if (data.length < PAGE) break;
    from += PAGE;
  }
  return all;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (_cache && Date.now() - _cacheTime < CACHE_TTL) return res.status(200).json(_cache);

  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'SUPABASE_URL / SUPABASE_SERVICE_KEY not configured' });
  }

  try {
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const [beforeRows, currentRows] = await Promise.all([
      fetchAll(supabase, 'spaceship_wolves_before', 'match_id,part_id,total_duels,review_date'),
      fetchAll(supabase, 'dashboard_current', 'match_id,part_id,total_duels'),
    ]);
    beforeRows.forEach((r) => { r.review_date = r.review_date ? String(r.review_date).slice(0, 10) : ''; });

    const sortFn = (a, b) => (a.match_id - b.match_id) || (a.part_id - b.part_id);
    beforeRows.sort(sortFn);
    currentRows.sort(sortFn);

    _cache = { before: beforeRows, current: currentRows };
    _cacheTime = Date.now();
    res.status(200).json(_cache);
  } catch (err) {
    console.error('spaceship-wolves error:', err);
    res.status(500).json({ error: err.message });
  }
}

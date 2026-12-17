import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mphbzgppiiiheubvrsmd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1waGJ6Z3BwaWlpaGV1YnZyc21kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODk2MzI3NDgsImV4cCI6MjEwNTIwODc0OH0.UvJxIMPOw1JofbJ7Ay9PM8Gyy421r5WFBnOpmzESeNk';

const supabase = createClient(supabaseUrl, supabaseKey);

// ---------- Agent "act as" (broker works as one of the profiles they manage) ----------
const ACT_KEY = 'vg_act_as';
export const getActAs = () => { try { return JSON.parse(sessionStorage.getItem(ACT_KEY) || 'null'); } catch { return null; } };
export const setActAs = (v) => { try { if (v) sessionStorage.setItem(ACT_KEY, JSON.stringify(v)); else sessionStorage.removeItem(ACT_KEY); } catch { /* ignore */ } };

// While acting, the app thinks the logged-in user IS the managed profile (same token, different id).
// The server double-checks every request through the X-Act-As header.
const _getSession = supabase.auth.getSession.bind(supabase.auth);
supabase.auth.getSession = async (...a) => {
  const r = await _getSession(...a);
  const act = getActAs();
  if (act && r && r.data && r.data.session) r.data.session = { ...r.data.session, user: { ...r.data.session.user, id: act.id } };
  return r;
};
const _getUser = supabase.auth.getUser.bind(supabase.auth);
supabase.auth.getUser = async (...a) => {
  const r = await _getUser(...a);
  const act = getActAs();
  if (act && r && r.data && r.data.user) r.data.user = { ...r.data.user, id: act.id };
  return r;
};

export default supabase;
  

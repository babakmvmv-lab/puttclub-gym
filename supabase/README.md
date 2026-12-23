# Gym database SQL (schema `gym` + gateway `public.gym_api`)

All workout gym objects live in the dedicated schema **`gym`** on the academy Supabase project. The web app and the staff admin panel call a **single RPC gateway**: `POST /rest/v1/rpc/gym_api` with `{ "p_action": "...", "p_payload": { ... } }` and the signed-in user's Supabase JWT.

## Isolation rules (hard guarantees)
- Academy tables (`ga_plan_features`, `ga_subscriptions`, `tpl_*`, etc.) are **never modified** by these migrations. Plan access for the gym is read through `gym.access_for` (`ga_subscriptions` × `ga_plan_features` group «باشگاه پات‌کلاب») and may only be overridden in gym-owned tables (`gym.member_access`, `gym.plan_access` via `plan_access_save` / `member_access_save` / `program_*` actions).
- Row Level Security is enabled on gym tables (`gym.exercises` = 79 active exercises, seeded from `tools/exercises.sql` / `tools/exercises2.py`).

## Contents
- `migrations/20261221_gym_admin_v2_full.sql` — full admin-v2 migration **applied live on 2026-12-21** (HTTP 201 via Supabase Management `POST /v1/projects/<ref>/database/query`; rollback probes verified atomic failure on bad program code, `kg=0` preservation, `assign`/`assign_bulk` by `code` with explicit `usernames` only, staff-only authorization on admin actions).
- `live_snapshot/*.sql` — function definitions pulled read-only from the live database after applying the migration on 2026-12-21, for reference and diffing (`public.gym_api.sql` is the full dispatch function).

## Actions in `gym_api`
- Member: `bootstrap`, `workout_save`, `workout_delete`, `meas_save`, `meas_delete`, `settings_save` (each write gated by `gym.train.session` / `gym.progress.meas` feature flags; `feature_off` returned when plan denies the node).
- Staff-only (403 `forbidden` for non-staff tokens): `admin_stats` (`{days}` 1..365, default 28), `admin_members`, `admin_member` (`{username}` → access, `maccess`, read-only `sub`, `profile`, `history` up to 15, `assigned`, `settings`, `workouts` up to 800, `meas` up to 300), `programs`, `program_save`, `program_duplicate`, `program_archive`, `assign`, `assign_bulk` (explicit `usernames`, never `all:true`), `unassign`, `access_meta` (`nodes` = 18 `gym.*` ids, `plan_access`, `base`), `plan_access_save`, `member_access_save` (sparse `feats` overrides of only the 18 `gym.*` nodes, `gym_override` = `inherit|allow|deny`, `grant_until`, `note`, optional `reset_feats`).

## Contracts relied on by admin v3 / member v3
- **Muscles:** `gym.mus_norm` maps aliases `chest → pec`, `delt → deltA`, `tri → triceps` into the 20 canonical `PC_MUS` groups. `admin_stats.mus` already aggregates by `gym.mus_norm`; the client still normalizes defensively and renders all 20 groups.
- **Workouts (`gym.workout_json`):** `{id, date, day, ex, dur, vol, e1rm, nsets, pid, note, sets:[{kg, reps, done}]}` where `date` = ISO timestamp of the session's shared `started_at` — all exercises of one multi-exercise session share the exact same `date` (client groups by `date`). `workout_save` ids match `^[A-Za-z0-9_-]{4,64}$` and dates are within -3 years .. +1 day, max 50 sets per exercise log. Sets with `kg=0` (bodyweight) are stored and kept in `sets` with `done`; `nsets` counts `done && reps>0` and `vol` sums `kg*reps` (`e1rm` uses `kg>0`).
- **Measurements (`gym.meas_json`):** uses `jsonb_strip_nulls`, so body fields (`height, weight, neck, biceps, forearm, chest, waist, hip, thigh, calf`) and `extra` are **omitted when null** — always read defensively (`!= null`).
- **Privacy in UI:** staff admin panel renders initials avatars only — **zero `<img>` tags inside `#adminApp`** and never renders `profile.photo` (even though `admin_member` profile JSON includes it for completeness).

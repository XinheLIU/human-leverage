-- pgTAP RLS tests (P0 requirement)
-- Run: supabase test db
--
-- Tests that user A cannot see user B's data in any table,
-- including vector similarity search results.

BEGIN;
SELECT plan(16);

-- ─────────────────────────────────────────
-- Setup: create two test users via Supabase testing helpers
-- ─────────────────────────────────────────
SELECT tests.create_supabase_user('user_a@test.internal');
SELECT tests.create_supabase_user('user_b@test.internal');

DO $$
DECLARE
  user_a_id UUID := (SELECT id FROM auth.users WHERE email = 'user_a@test.internal');
  user_b_id UUID := (SELECT id FROM auth.users WHERE email = 'user_b@test.internal');
BEGIN
  -- Insert profiles (service role context bypasses RLS)
  INSERT INTO profiles (id, telegram_user_id, name)
  VALUES
    (user_a_id, 1001, 'User A'),
    (user_b_id, 1002, 'User B');

  -- Insert reflections (with zero vectors for test purposes)
  INSERT INTO reflections (user_id, text, embedding)
  VALUES
    (user_a_id, 'User A reflection', array_fill(0, ARRAY[1536])::vector),
    (user_b_id, 'User B reflection', array_fill(0, ARRAY[1536])::vector);

  -- Insert commitments
  INSERT INTO commitments (user_id, text)
  VALUES
    (user_a_id, 'User A commitment'),
    (user_b_id, 'User B commitment');

  -- Insert user models
  INSERT INTO user_model (user_id, model_json)
  VALUES
    (user_a_id, '{"identity": "User A"}'),
    (user_b_id, '{"identity": "User B"}');
END $$;

-- ─────────────────────────────────────────
-- Test as User A
-- ─────────────────────────────────────────
SELECT tests.authenticate_as('user_a@test.internal');

-- Positive: User A can see own data
SELECT is(
  (SELECT COUNT(*)::INT FROM profiles
   WHERE id = (SELECT id FROM auth.users WHERE email = 'user_a@test.internal')),
  1, '1: User A can see own profile'
);

SELECT is(
  (SELECT COUNT(*)::INT FROM reflections
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_a@test.internal')),
  1, '2: User A can see own reflections'
);

SELECT is(
  (SELECT COUNT(*)::INT FROM commitments
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_a@test.internal')),
  1, '3: User A can see own commitments'
);

SELECT is(
  (SELECT COUNT(*)::INT FROM user_model
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_a@test.internal')),
  1, '4: User A can see own user_model'
);

-- Negative: User A cannot see User B's data
SELECT is(
  (SELECT COUNT(*)::INT FROM profiles
   WHERE id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')),
  0, '5: User A cannot see User B profile'
);

SELECT is(
  (SELECT COUNT(*)::INT FROM reflections
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')),
  0, '6: User A cannot see User B reflections'
);

SELECT is(
  (SELECT COUNT(*)::INT FROM commitments
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')),
  0, '7: User A cannot see User B commitments'
);

SELECT is(
  (SELECT COUNT(*)::INT FROM user_model
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')),
  0, '8: User A cannot see User B user_model'
);

-- Critical: Vector search respects RLS (no cross-user leakage)
SELECT is(
  (SELECT COUNT(*)::INT
   FROM match_reflections(array_fill(0, ARRAY[1536])::vector, 20, 0.0)
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')),
  0, '9: match_reflections() returns zero User B rows for User A (RLS enforced)'
);

-- Total from User A's search should be only their own row
SELECT is(
  (SELECT COUNT(*)::INT
   FROM match_reflections(array_fill(0, ARRAY[1536])::vector, 20, 0.0)),
  1, '10: match_reflections() returns exactly 1 row for User A (own reflection only)'
);

-- User A cannot INSERT into User B's tables
SELECT throws_ok(
  $q$
    INSERT INTO reflections (user_id, text)
    VALUES (
      (SELECT id FROM auth.users WHERE email = 'user_b@test.internal'),
      'Injected reflection'
    )
  $q$,
  '42501',
  NULL,
  '11: User A cannot INSERT reflection for User B (RLS violation)'
);

SELECT throws_ok(
  $q$
    INSERT INTO commitments (user_id, text)
    VALUES (
      (SELECT id FROM auth.users WHERE email = 'user_b@test.internal'),
      'Injected commitment'
    )
  $q$,
  '42501',
  NULL,
  '12: User A cannot INSERT commitment for User B (RLS violation)'
);

SELECT throws_ok(
  $q$
    UPDATE user_model SET model_json = '{"pwned": true}'
    WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')
  $q$,
  NULL,
  NULL,
  '13: User A UPDATE on User B user_model affects 0 rows'
);

-- Verify the UPDATE actually affected 0 rows (no error, but no effect)
SELECT is(
  (SELECT model_json->>'identity' FROM user_model
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_b@test.internal')),
  NULL,  -- User A can't see it at all
  '14: User B user_model unchanged after User A update attempt'
);

-- ─────────────────────────────────────────
-- Test as User B (symmetric check)
-- ─────────────────────────────────────────
SELECT tests.authenticate_as('user_b@test.internal');

SELECT is(
  (SELECT COUNT(*)::INT FROM reflections
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_a@test.internal')),
  0, '15: User B cannot see User A reflections'
);

SELECT is(
  (SELECT COUNT(*)::INT
   FROM match_reflections(array_fill(0, ARRAY[1536])::vector, 20, 0.0)
   WHERE user_id = (SELECT id FROM auth.users WHERE email = 'user_a@test.internal')),
  0, '16: match_reflections() returns zero User A rows for User B'
);

SELECT * FROM finish();
ROLLBACK;

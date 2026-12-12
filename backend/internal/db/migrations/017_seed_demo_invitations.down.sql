-- Removes the seeded demos (templates.demo_invitation_id becomes NULL via ON DELETE SET NULL;
-- children and wishes are removed by ON DELETE CASCADE).
DELETE FROM tbl_invitations
WHERE slug LIKE 'demo-%'
  AND created_by IN (SELECT id FROM tbl_users WHERE lower(username) = 'demo_seed');

DELETE FROM tbl_users WHERE lower(username) = 'demo_seed';
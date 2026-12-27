
-- Rollback template: Lá Phong Nơ
DELETE FROM tbl_templates t
WHERE t.code = 'laphongno'
  AND NOT EXISTS (
    SELECT 1
    FROM tbl_invitations i
    WHERE i.template_id = t.id
  );


-- Remove Thu Mộc if it is not being used
DELETE FROM tbl_templates t
WHERE t.code = 'thumoc'
  AND NOT EXISTS (
      SELECT 1
      FROM tbl_invitations i
      WHERE i.template_id = t.id
  );

-- Remove Tơ Hồng if it is not being used
DELETE FROM tbl_templates t
WHERE t.code = 'tohong'
  AND NOT EXISTS (
      SELECT 1
      FROM tbl_invitations i
      WHERE i.template_id = t.id
  );

-- Only removes templates when no invitation uses them.
DELETE FROM tbl_templates t
WHERE t.code IN ('peonyred', 'tohongdo')
  AND NOT EXISTS (
    SELECT 1
    FROM tbl_invitations i
    WHERE i.template_id = t.id
  );
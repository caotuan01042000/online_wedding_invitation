-- Rollback template: Nơ Đỏ
DELETE FROM tbl_templates t
WHERE t.code = 'nodo2'
  AND NOT EXISTS (
    SELECT 1
    FROM tbl_invitations i
    WHERE i.template_id = t.id
  );

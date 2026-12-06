-- Migration DOWN: drop tbl_wishes
-- Lưu ý: thao tác này sẽ xóa toàn bộ lời chúc đang lưu trong bảng.

BEGIN;

DROP TABLE IF EXISTS tbl_wishes;
DROP INDEX IF EXISTS idx_wishes_invitation_visible_created;
COMMIT;

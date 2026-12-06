-- Migration DOWN: drop tbl_wishes
-- Lưu ý: thao tác này sẽ xóa toàn bộ lời chúc đang lưu trong bảng.

BEGIN;

DROP TABLE IF EXISTS tbl_wishes;

COMMIT;

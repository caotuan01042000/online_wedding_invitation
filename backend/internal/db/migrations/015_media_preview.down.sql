DELETE FROM tbl_media WHERE kind = 'preview';
ALTER TABLE tbl_media DROP CONSTRAINT IF EXISTS tbl_media_kind_check;
ALTER TABLE tbl_media ADD CONSTRAINT tbl_media_kind_check
  CHECK (kind IN ('cover', 'hero', 'groom', 'bride', 'photo', 'background', 'qr', 'music'));
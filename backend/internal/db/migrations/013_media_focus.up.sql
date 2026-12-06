-- Focal point of an image, in percent. Default y=30 because faces are usually in the upper part.
ALTER TABLE tbl_media
  ADD COLUMN IF NOT EXISTS focus_x smallint NOT NULL DEFAULT 50 CHECK (focus_x BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS focus_y smallint NOT NULL DEFAULT 30 CHECK (focus_y BETWEEN 0 AND 100);
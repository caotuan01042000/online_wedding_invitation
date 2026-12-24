
-- Seed template: Tạp Chí
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
  'tapchido',
  'Tạp Chí',
  'Thiệp cưới phong cách tạp chí hiện đại, trình bày như một ấn phẩm cưới thanh lịch.',
  '{
    "sections": {
      "album": true,
      "countdown": true,
      "map": true,
      "schedule": true,
      "dresscode": true,
      "guestbook": true,
      "gifts": true
    }
  }'::jsonb
)
ON CONFLICT (code) DO NOTHING;


-- Seed template: Song Hỷ
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
  'songhy',
  'Song Hỷ',
  'Thiệp cưới phong cách Song Hỷ, mang nét truyền thống Á Đông kết hợp thiết kế hiện đại và sang trọng.',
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

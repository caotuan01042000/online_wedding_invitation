
-- Seed template: Lá Phong Nơ
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
  'laphongno',
  'Lá Phong Nơ',
  'Thiệp cưới phong cách Lá Phong Nơ, kết hợp họa tiết lá phong và điểm nhấn nơ cưới thanh lịch.',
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

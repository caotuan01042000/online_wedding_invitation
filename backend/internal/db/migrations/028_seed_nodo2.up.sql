-- Seed template: Nơ Đỏ
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
  'nodo2',
  'Nơ Đỏ',
  'Thiệp cưới phong cách Nơ Đỏ, nổi bật với sắc đỏ trang nhã và điểm nhấn nơ cưới.',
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

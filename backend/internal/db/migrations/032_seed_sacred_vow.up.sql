
-- Seed template: Sacred Vow
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
  'sacredvow',
  'Sacred Vow',
  'Thiệp cưới phong cách Sacred Vow, thiết kế trang trọng, tinh tế và sang trọng.',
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

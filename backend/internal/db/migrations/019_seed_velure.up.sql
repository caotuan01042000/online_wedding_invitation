INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('velure', 'Velure', 'Thiệp cưới phong cách thanh lịch, nền xanh sage, giấy kem và điểm nhấn vàng champagne',
   '{"theme":{"dark":"#1B3A2F","darker":"#0F2A21","cream":"#F7F3EB","gold":"#C9A96E","softGold":"#D4B896","muted":"#5C5C5C","sage":"#6B7F6E"},"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;
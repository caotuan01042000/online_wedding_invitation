INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('hacsendo', 'Hạc Sen Đỏ', 'Thiệp cưới phong cách Hạc Sen Đỏ, điểm nhấn họa tiết hạc và hoa sen',
   '{"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;
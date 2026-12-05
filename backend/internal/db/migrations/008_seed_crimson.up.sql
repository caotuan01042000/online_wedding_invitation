-- Idempotent: safe to run again.
INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('crimson', 'Long Phụng - Đỏ', 'Nền đỏ thẫm, chữ vàng, rồng phượng, chữ 囍 bay, song ngữ Việt - Hán',
   '{"theme":{"page":"#2A0408","bg":"#8C121E","card":"#A31C2B","txt":"#F6E2B3","acc":"#E8C26A","dim":"#E0A98F","cover":"#2A0408"},"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;

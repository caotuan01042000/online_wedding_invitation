-- Idempotent: safe to run again.
INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('songhac', 'Song Hạc - Đỏ son', 'Nền đỏ, giấy kem viền vàng, đôi hạc, mây và hoa mẫu đơn, chữ song hỷ',
   '{"theme":{"page":"#FFFFFF","bg":"#8B0000","paper":"#F7EFE9","ink":"#8B0000","navy":"#14213D","gold":"#FFD76A","txt":"#FFE9A8","cover":"#6E0A14","card":"#9A1210"},"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;
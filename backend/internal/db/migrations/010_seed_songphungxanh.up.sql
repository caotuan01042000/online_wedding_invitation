-- Idempotent: safe to run again.
INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('songphungxanh', 'Song Phụng - Xanh lục', 'Giấy kem, dải xanh rêu đậm, đôi phượng và chữ Hỷ, hoa văn line art mờ',
   '{"theme":{"page":"#F3EBE2","ink":"#19472D","paper":"#FFF0E7","mid":"#122F1E","deep":"#0C2216","leaf":"#2D6A4F","mint":"#52B788","gold":"#D4AF37","card":"#FFFFFF"},"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;
INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('jadesilk', 'Lụa ngọc xanh', 'Nền lụa xanh ngọc, giấy kem, khung ảnh bát giác, nút thắt đồng tâm',
   '{"theme":{"jade":"#0b3c2b","deep":"#071b16","ink":"#123e31","ivory":"#eee0c4","paper":"#f1e3ca","red":"#a72e23","gold":"#b78b40"},"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;
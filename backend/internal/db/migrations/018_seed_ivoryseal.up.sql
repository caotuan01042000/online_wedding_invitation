-- Idempotent: safe to run again.
INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('ivoryseal', 'Vân ngà - Dấu sáp', 'Trắng ngà, hai cánh bìa mở bằng dấu sáp vàng, phong bì trồi ảnh cưới, hồng phấn đung đưa, album ô ảnh tự đổi',
   '{"theme":{"ivory":"#FFFDF9","cream":"#F8F1E6","rose":"#C98A8F","gold":"#B08A4F","goldl":"#D9C29A","ink":"#4A3F38","soft":"#8A7B70","line":"#EADFCD"},"tags":["Trắng ngà","Dấu sáp","Hoa hồng"],"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;

INSERT INTO tbl_templates (code, name, description, config) VALUES
  ('glassgarden', 'Vườn kính - Xanh nhạt', 'Nền hoa lá nhạt, khung kính mờ, cành lá olive, phong bì kính',
   '{"theme":{"page":"#FFFFFF","pri":"#7A8635","sec":"#333C00","card":"#FBFDF5"},"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb)
ON CONFLICT (code) DO NOTHING;
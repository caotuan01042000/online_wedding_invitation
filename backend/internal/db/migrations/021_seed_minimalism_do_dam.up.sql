INSERT INTO tbl_templates (code, name, description, config) VALUES
  (
    'minimalismdodam',
    'Minimalism Đỏ Đậm',
    'Thiệp cưới phong cách tối giản với tông màu đỏ đậm',
    '{"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb
  )
ON CONFLICT (code) DO NOTHING;
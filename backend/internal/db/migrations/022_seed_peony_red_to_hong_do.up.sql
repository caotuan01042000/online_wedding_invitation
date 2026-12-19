INSERT INTO tbl_templates (code, name, description, config) VALUES
  (
    'peonyred',
    'Peony Red',
    'Thiệp cưới phong cách hoa mẫu đơn đỏ, thanh lịch và sang trọng',
    '{"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb
  ),
  (
    'tohongdo',
    'Tơ Hồng Đỏ',
    'Thiệp cưới phong cách tơ hồng đỏ, truyền thống kết hợp hiện đại',
    '{"sections":{"album":true,"countdown":true,"map":true,"schedule":true,"dresscode":true,"guestbook":true,"gifts":true}}'::jsonb
  )
ON CONFLICT (code) DO NOTHING;
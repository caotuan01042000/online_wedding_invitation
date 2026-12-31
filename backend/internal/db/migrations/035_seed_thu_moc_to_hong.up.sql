
-- Seed template Thu Mộc
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'thumoc',
    'Thu Mộc',
    'Thiệp cưới phong cách Thu Mộc, mang vẻ đẹp mộc mạc, tự nhiên và thanh lịch.',
    '{
        "sections": {
            "album": true,
            "countdown": true,
            "map": true,
            "schedule": true,
            "dresscode": true,
            "guestbook": true,
            "gifts": true
        }
    }'::jsonb
)
ON CONFLICT (code) DO NOTHING;

-- Seed template Tơ Hồng
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'tohong',
    'Tơ Hồng',
    'Thiệp cưới phong cách Tơ Hồng, mang nét truyền thống, lãng mạn và tinh tế.',
    '{
        "sections": {
            "album": true,
            "countdown": true,
            "map": true,
            "schedule": true,
            "dresscode": true,
            "guestbook": true,
            "gifts": true
        }
    }'::jsonb
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'laphongxanh',
    'Lá Phong Xanh',
    'Thiệp cưới phong cách Lá Phong Xanh, nhẹ nhàng và lãng mạn.',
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

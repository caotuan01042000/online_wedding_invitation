INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'giayngahong',
    'Giấy Ngà Hồng',
    'Thiệp cưới phong cách giấy ngà hồng, thanh lịch và nhẹ nhàng.',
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

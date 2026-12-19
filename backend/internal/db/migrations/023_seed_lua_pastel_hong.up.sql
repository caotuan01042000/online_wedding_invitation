INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'luapastelhong',
    'Lụa Pastel Hồng',
    'Thiệp cưới phong cách lụa pastel hồng, nhẹ nhàng và thanh lịch',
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

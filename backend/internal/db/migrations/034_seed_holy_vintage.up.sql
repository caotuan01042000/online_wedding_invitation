
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'holyvintage',
    'Holy Vintage',
    'Thiệp cưới phong cách Holy Vintage, mang nét cổ điển, trang trọng và tinh tế.',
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
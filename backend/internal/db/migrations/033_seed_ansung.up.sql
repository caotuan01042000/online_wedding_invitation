
INSERT INTO tbl_templates (code, name, description, config)
VALUES (
    'ansung',
    'An Sủng',
    'Thiệp cưới phong cách An Sủng, trang nhã và tinh tế.',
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

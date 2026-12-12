-- Seed one demo invitation for every template and link it via tbl_templates.demo_invitation_id.
-- Idempotent: a template that already has a demo is skipped.
-- Photos / music / QR are NOT seeded (upload them later in /admin/templates/{id}/demo).
--
-- The owner is a disabled system user ("demo_seed"): it cannot log in (is_active = false),
-- and this migration does not depend on the admin account (which is created at server start).

INSERT INTO tbl_users (role_id, username, password_hash, full_name, is_active)
SELECT r.id, 'demo_seed', '!disabled', 'Demo (system)', false
FROM tbl_roles r
WHERE r.code = 'user'
  AND NOT EXISTS (SELECT 1 FROM tbl_users WHERE lower(username) = 'demo_seed' AND deleted_at IS NULL);

DO $$
DECLARE
  r        record;
  owner_id uuid;
  tpl_id   uuid;
  inv_id   uuid;
BEGIN
  SELECT id INTO owner_id FROM tbl_users WHERE lower(username) = 'demo_seed' AND deleted_at IS NULL;
  IF owner_id IS NULL THEN
    RAISE EXCEPTION 'demo_seed user missing (role "user" not found, did migration 002 run?)';
  END IF;

  FOR r IN
    SELECT * FROM (VALUES
      -- code, groom(short, full, rank, father, mother, address), bride(...), ceremony_at, party_at, lunar,
      -- venue, venue_address, dress_code, dress_colors, closing, tags
      ('rose',
        'Hoàng Long', 'Nguyễn Hoàng Long', 'Trưởng nam', 'Nguyễn Văn Hùng', 'Trần Thị Lan', 'Biên Hòa, Đồng Nai',
        'Bảo Ngọc', 'Lê Bảo Ngọc', 'Út nữ', 'Lê Văn Tâm', 'Phạm Thị Hoa', 'Quận 1, TP. Hồ Chí Minh',
        '2027-01-17 10:00:00+07', '2027-01-17 11:30:00+07', 'Tức ngày 9 tháng 12 năm Bính Ngọ',
        'Nhà hàng tiệc cưới Hoa Mẫu Đơn', '123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
        'Tông hồng phấn, trắng hoặc kem', ARRAY['#F8D3DD','#FFFFFF','#FFF0E5'],
        'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',
        '["Hiện đại","Phong bì"]'),
      ('dragon',
        'Trung Hiếu', 'Phạm Trung Hiếu', 'Con trai cả', 'Phạm Quốc Bảo', 'Võ Thị Mai', 'Thủ Đức, TP. Hồ Chí Minh',
        'Thanh Hà', 'Đỗ Thanh Hà', 'Con gái thứ', 'Đỗ Minh Khoa', 'Hồ Thị Thu', 'Dĩ An, Bình Dương',
        '2027-01-16 09:00:00+07', '2027-01-16 11:30:00+07', 'Tức ngày 8 tháng 12 năm Bính Ngọ',
        'Trung tâm tiệc cưới Rồng Vàng', '45 Đại lộ Bình Dương, Thuận An, Bình Dương',
        'Trang phục dự tiệc, tông hồng đậm', ARRAY['#8E2D55','#D9708F','#F8D3DD'],
        'Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!',
        '["Truyền thống","Chữ Hỷ"]'),
      ('emerald',
        'Tuấn Kiệt', 'Vũ Tuấn Kiệt', 'Trưởng nam', 'Vũ Đình Phong', 'Nguyễn Thị Thủy', 'Quận 7, TP. Hồ Chí Minh',
        'Thu Hà', 'Trịnh Thu Hà', 'Con gái út', 'Trịnh Công Sơn', 'Lý Thị Hương', 'Nhà Bè, TP. Hồ Chí Minh',
        '2027-01-23 10:00:00+07', '2027-01-23 11:30:00+07', 'Tức ngày 15 tháng 12 năm Bính Ngọ',
        'Nhà hàng Lục Bảo Palace', '88 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh',
        'Tông xanh rêu, vàng kem', ARRAY['#17261A','#EBD09B','#A39A70'],
        'Your presence is the greatest gift to us!',
        '["Sang trọng","Rồng phượng"]'),
      ('forest',
        'Hải Nam', 'Bùi Hải Nam', 'Con trai cả', 'Bùi Văn Thắng', 'Đặng Thị Loan', 'Long Thành, Đồng Nai',
        'Khánh Linh', 'Ngô Khánh Linh', 'Con gái đầu', 'Ngô Văn Đức', 'Mai Thị Yến', 'Quận 3, TP. Hồ Chí Minh',
        '2027-01-24 10:30:00+07', '2027-01-24 12:00:00+07', 'Tức ngày 16 tháng 12 năm Bính Ngọ',
        'Sảnh tiệc Rừng Xanh', '12 Phạm Ngọc Thạch, Quận 3, TP. Hồ Chí Minh',
        'Tông xanh lá, kem hoặc trắng', ARRAY['#213B27','#C8F0DA','#FEF5EA'],
        'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',
        '["Thiên nhiên","Khung vòm"]'),
      ('botanical',
        'Minh Quân', 'Đinh Minh Quân', 'Trưởng nam', 'Đinh Hữu Nghĩa', 'Cao Thị Bích', 'Tân Phú, TP. Hồ Chí Minh',
        'Ngọc Anh', 'Lương Ngọc Anh', 'Út nữ', 'Lương Văn Hải', 'Tạ Thị Kim', 'Bình Thạnh, TP. Hồ Chí Minh',
        '2027-01-10 10:00:00+07', '2027-01-10 11:30:00+07', 'Tức ngày 2 tháng 12 năm Bính Ngọ',
        'Nhà hàng Vườn Xanh', '67 Xô Viết Nghệ Tĩnh, Bình Thạnh, TP. Hồ Chí Minh',
        'Tông xanh olive, nâu đất, kem', ARRAY['#2B2825','#9C8670','#F1EDE3'],
        'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',
        '["Thiên nhiên","Hoa lá"]'),
      ('crimson',
        'Gia Khánh', 'Lâm Gia Khánh', 'Con trai thứ', 'Lâm Quang Vinh', 'Châu Thị Ngân', 'Chợ Lớn, Quận 5, TP. Hồ Chí Minh',
        'Quỳnh Anh', 'Tô Quỳnh Anh', 'Con gái cả', 'Tô Thành Nam', 'Diệp Thị Hạnh', 'Quận 6, TP. Hồ Chí Minh',
        '2027-01-30 09:30:00+07', '2027-01-30 11:30:00+07', 'Tức ngày 22 tháng 12 năm Bính Ngọ',
        'Nhà hàng Long Phụng', '250 Hồng Bàng, Quận 5, TP. Hồ Chí Minh',
        'Tông đỏ, vàng hoặc trắng', ARRAY['#8C121E','#E8C26A','#FFFFFF'],
        'Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!',
        '["Truyền thống","Long phụng"]'),
      ('songhac',
        'Đức Anh', 'Hoàng Đức Anh', 'Trưởng nam', 'Hoàng Minh Tuấn', 'Phan Thị Nhung', 'Gò Vấp, TP. Hồ Chí Minh',
        'Phương Thảo', 'Kiều Phương Thảo', 'Con gái thứ ba', 'Kiều Văn Lộc', 'Dương Thị Sen', 'Hóc Môn, TP. Hồ Chí Minh',
        '2027-01-31 10:00:00+07', '2027-01-31 11:30:00+07', 'Tức ngày 23 tháng 12 năm Bính Ngọ',
        'Trung tâm hội nghị Song Hạc', '9 Quang Trung, Gò Vấp, TP. Hồ Chí Minh',
        'Tông đỏ, kem hoặc xanh navy', ARRAY['#8B0000','#F7EFE9','#14213D'],
        'Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!',
        '["Truyền thống","Song hạc"]'),
      ('songphungxanh',
        'Quốc Bảo', 'Mai Quốc Bảo', 'Con trai cả', 'Mai Văn Lợi', 'Huỳnh Thị Cúc', 'Vũng Tàu',
        'Diễm My', 'Trương Diễm My', 'Con gái út', 'Trương Văn Phát', 'Lâm Thị Oanh', 'Bà Rịa, Bà Rịa - Vũng Tàu',
        '2027-01-09 10:00:00+07', '2027-01-09 11:30:00+07', 'Tức ngày 1 tháng 12 năm Bính Ngọ',
        'Nhà hàng Song Phụng', '15 Lê Lợi, TP. Vũng Tàu',
        'Tông xanh lục, kem hoặc trắng', ARRAY['#19472D','#52B788','#FFF0E7'],
        'Sự hiện diện của quý khách là món quà quý giá nhất của chúng tôi!',
        '["Sang trọng","Song phụng"]'),
      ('glassgarden',
        'Thanh Tùng', 'Đoàn Thanh Tùng', 'Trưởng nam', 'Đoàn Văn Thịnh', 'Bạch Thị Tuyết', 'Đà Lạt, Lâm Đồng',
        'Hồng Nhung', 'Âu Hồng Nhung', 'Con gái đầu', 'Âu Minh Châu', 'Lưu Thị Vân', 'Bảo Lộc, Lâm Đồng',
        '2027-01-16 10:00:00+07', '2027-01-16 11:30:00+07', 'Tức ngày 8 tháng 12 năm Bính Ngọ',
        'Trung tâm tiệc cưới Vườn Kính', '30 Hồ Xuân Hương, Đà Lạt, Lâm Đồng',
        'Tông xanh olive nhạt, trắng', ARRAY['#7A8635','#FBFDF5','#C9D6A8'],
        'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',
        '["Nhẹ nhàng","Khung kính"]'),
      ('jadesilk',
        'Anh Khoa', 'Tăng Anh Khoa', 'Con trai cả', 'Tăng Chí Cường', 'Quách Thị Mỹ', 'Quận 10, TP. Hồ Chí Minh',
        'Bích Phượng', 'Thái Bích Phượng', 'Con gái thứ hai', 'Thái Quốc Hưng', 'Từ Thị Liên', 'Tân Bình, TP. Hồ Chí Minh',
        '2027-01-24 09:30:00+07', '2027-01-24 11:30:00+07', 'Tức ngày 16 tháng 12 năm Bính Ngọ',
        'Nhà hàng Lụa Ngọc', '321 Lý Thái Tổ, Quận 10, TP. Hồ Chí Minh',
        'Tông xanh ngọc, kem hoặc đỏ đô', ARRAY['#0D4A35','#6F8A78','#EAD2B8','#A8231D'],
        'Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!',
        '["Sang trọng","Lụa ngọc"]')
    ) AS v(code,
           g_short, g_full, g_rank, g_father, g_mother, g_addr,
           b_short, b_full, b_rank, b_father, b_mother, b_addr,
           ceremony_at, party_at, lunar, venue, venue_addr, dress, colors, closing, tags)
  LOOP
    SELECT id INTO tpl_id FROM tbl_templates
    WHERE code = r.code AND demo_invitation_id IS NULL;
    CONTINUE WHEN tpl_id IS NULL;                         -- template missing or already has a demo
    CONTINUE WHEN EXISTS (SELECT 1 FROM tbl_invitations WHERE slug = 'demo-' || r.code);

    INSERT INTO tbl_invitations (user_id, template_id, slug, title, data, status, created_by)
    VALUES (owner_id, tpl_id, 'demo-' || r.code,
            'Đám cưới ' || r.g_short || ' & ' || r.b_short, '{}'::jsonb, 'draft', owner_id)
    RETURNING id INTO inv_id;

    INSERT INTO tbl_wedding_people
      (invitation_id, side, short_name, full_name, rank_label, father_name, mother_name, family_address)
    VALUES
      (inv_id, 'groom', r.g_short, r.g_full, r.g_rank, r.g_father, r.g_mother, r.g_addr),
      (inv_id, 'bride', r.b_short, r.b_full, r.b_rank, r.b_father, r.b_mother, r.b_addr);

    INSERT INTO tbl_wedding_infos
      (invitation_id, ceremony_at, ceremony_place, party_at, venue_name, venue_address,
       map_url, lunar_text, dress_code, dress_colors, closing_message)
    VALUES
      (inv_id, r.ceremony_at::timestamptz, 'Lễ thành hôn được cử hành tại tư gia', r.party_at::timestamptz,
       r.venue, r.venue_addr, '', r.lunar, r.dress, r.colors, r.closing);

    INSERT INTO tbl_wedding_schedules (invitation_id, at_time, title, sort_order) VALUES
      (inv_id, '11:00', 'Đón khách', 0),
      (inv_id, '11:30', 'Khai tiệc', 1),
      (inv_id, '11:45', 'Rót rượu, cắt bánh', 2),
      (inv_id, '12:00', 'Phục vụ món chính', 3),
      (inv_id, '14:00', 'Kết thúc tiệc', 4);

    INSERT INTO tbl_wedding_gifts (invitation_id, side, bank_name, account_no, account_name, sort_order) VALUES
      (inv_id, 'groom', 'Vietcombank', '0123456789', upper(regexp_replace(r.g_full, '\s+', ' ', 'g')), 0),
      (inv_id, 'bride', 'Techcombank', '9876543210', upper(regexp_replace(r.b_full, '\s+', ' ', 'g')), 1);

    INSERT INTO tbl_wishes (invitation_id, guest_name, message, is_visible) VALUES
      (inv_id, 'Gia đình cô Lan', 'Chúc hai cháu trăm năm hạnh phúc, sớm sinh quý tử!', true),
      (inv_id, 'Bạn Minh', 'Chúc mừng hai bạn! Mãi yêu thương nhau như ngày đầu nhé.', true),
      (inv_id, 'Đồng nghiệp công ty', 'Chúc hai bạn trọn đời bên nhau, vạn sự như ý!', true);

    UPDATE tbl_templates
    SET demo_invitation_id = inv_id,
        config = config || jsonb_build_object('tags', r.tags::jsonb)
    WHERE id = tpl_id;
  END LOOP;
END $$;
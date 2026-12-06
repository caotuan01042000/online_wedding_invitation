-- Migration UP: create tbl_wishes
-- Lưu lời chúc của khách mời gửi đến thiệp cưới.

BEGIN;

CREATE TABLE IF NOT EXISTS tbl_wishes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id   uuid NOT NULL REFERENCES tbl_invitations(id) ON DELETE CASCADE,
  guest_name      varchar(100) NOT NULL,
  content         text NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_messages_content_not_empty
    CHECK (length(trim(content)) > 0),
  CONSTRAINT chk_messages_guest_name_not_empty
    CHECK (length(trim(guest_name)) > 0)
);

CREATE INDEX IF NOT EXISTS idx_wishes_invitation
  ON tbl_wishes (invitation_id);

CREATE INDEX IF NOT EXISTS idx_wishes_invitation_status_created
  ON tbl_wishes (invitation_id, created_at DESC);
  
CREATE INDEX IF NOT EXISTS idx_wishes_invitation_visible_created
  ON tbl_wishes (invitation_id, created_at DESC) WHERE is_visible;
COMMIT;

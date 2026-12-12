ALTER TABLE tbl_templates
  ADD COLUMN IF NOT EXISTS demo_invitation_id uuid REFERENCES tbl_invitations(id) ON DELETE SET NULL;
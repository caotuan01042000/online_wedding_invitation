package wish

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrInvitationNotFound = errors.New("không tìm thấy thiệp")

type Wish struct {
	ID        string    `json:"id"`
	GuestName string    `json:"guest_name"`
	Message   string    `json:"message"`
	CreatedAt time.Time `json:"created_at"`
}

type Store struct{ pool *pgxpool.Pool }

func New(pool *pgxpool.Pool) *Store { return &Store{pool: pool} }

// Create lưu lời chúc cho thiệp ĐÃ XUẤT BẢN theo slug (1 câu SQL, không cần query id trước).
func (s *Store) Create(ctx context.Context, slug, guestName, message string) (*Wish, error) {
	var w Wish
	err := s.pool.QueryRow(ctx, `
		INSERT INTO tbl_wishes (invitation_id, guest_name, message)
		SELECT id, $2, $3 FROM tbl_invitations WHERE slug = $1 AND status = 'published'
		RETURNING id::text, guest_name, message, created_at`,
		slug, guestName, message).Scan(&w.ID, &w.GuestName, &w.Message, &w.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrInvitationNotFound
	}
	return &w, err
}
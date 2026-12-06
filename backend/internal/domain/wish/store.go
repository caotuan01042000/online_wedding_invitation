package user

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	RoleAdmin = "admin"
	RoleUser  = "user"
)

var (
	ErrNotFound      = errors.New("không tìm thấy")
	ErrUsernameTaken = errors.New("tên đăng nhập đã tồn tại")
	ErrEmailTaken    = errors.New("email đã được sử dụng")
)


type Wish struct {
	ID           string  `json:"id"`
	InvitationID string  `json:"invitation_id"`
	GuestName    *string `json:"guest_name"`
	Content      *string `json:"content"`
}

// NewWish is the data to create a wish. PasswordHash must be a bcrypt hash, NOT the raw password.
type NewWish struct {
	InvitationID string
	GuestName    *string
	Content      *string
}

type Store struct{ pool *pgxpool.Pool }


const (
	wishCols = `w.id::text, w.invitation_id, w.guest_name, w.content`
	wishFrom = ` FROM tbl_wishes w `
)

type scanner interface{ Scan(dest ...any) error }

func scan(row scanner) (*Wish, error) {
	var w Wish
	if err := row.Scan(&w.ID, &w.InvitationID, &w.GuestName, &w.Content); err != nil {
		if errors.Is(err, pgx.ErrNoRows) || pgCode(err) == "22P02" {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return &w, nil
}

func pgCode(err error) string {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		return pgErr.Code
	}
	return ""
}

func (s *Store) CreateWish(ctx context.Context, createdBy string, n NewWish) (*Wish, error) {
	t, err := scan(s.pool.QueryRow(ctx, `
		INSERT INTO tbl_wishes (invitation_id, guest_name, content)
		VALUES ($1, $2, $3)
		RETURNING `+wishCols,
		n.InvitationID, n.GuestName, n.Content))
	if pgCode(err) == "23505" { // unique_violation
		return nil, ErrNotFound
	}
	return t, err
}
package handler

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"

	"online-wedding-invitation/internal/domain/invitation"
	"online-wedding-invitation/internal/domain/wish"
)


type createWishReq struct {
	InvitationCode string         `json:"code"`          // required, 2-50 chars [a-z0-9_-], must match a key in the FE registry, immutable
	GuestName      string         `json:"guest_name"`    // required, max 150 chars
	Content        string         `json:"content"`       // required, max 500 chars
}

type PublicInvitationStore interface {
	RenderPublished(ctx context.Context, slug string) (*invitation.Render, error)
}

type PublicWishStore interface {
	Create(ctx context.Context, n wish.NewWish) (*wish.Wish, error)
}

type Public struct {
	Invitations PublicInvitationStore
}

// Render returns the data a template needs, for guests (no login).
//
//	GET /api/public/invitations/{slug}
//	200   : same payload as /api/admin/invitations/{id}/render
//	404   : slug does not exist or the invitation is not published
func (h *Public) Render(w http.ResponseWriter, r *http.Request) {
	out, err := h.Invitations.RenderPublished(r.Context(), r.PathValue("slug"))
	switch {
	case errors.Is(err, invitation.ErrNotFound):
		writeError(w, http.StatusNotFound, "không tìm thấy thiệp")
	case err != nil:
		log.Printf("public render: %v", err)
		writeError(w, http.StatusInternalServerError, "lỗi hệ thống")
	default:
		writeJSON(w, http.StatusOK, out)
	}
}

func( h *Public) SendWishs(w http.ResponseWriter, r *http.Request) {
	fmt.Println("ádasddd")

	var req createWishReq
	if err := decodeJSON(w, r, &req, 16<<10); err != nil {
		writeError(w, http.StatusBadRequest, "dữ liệu gửi lên không hợp lệ")
		return
	}
	
	t, err := h.Wishs.Create(r.Context(), wish.NewWish{
		InvitationID: req.InvitationCode,
		GuestName:    &req.GuestName,
		Content:        &req.Content,
	})
	if err != nil {
		h.failWish(w, err, "create wish")
		return
	}
	writeJSON(w, http.StatusCreated, t)
}

func (h *Admin) failWish(w http.ResponseWriter, err error, op string) {
	switch {
	case errors.Is(err, wish.ErrNotFound):
		writeError(w, http.StatusNotFound, err.Error())
	case errors.Is(err, wish.ErrCodeTaken), errors.Is(err, wish.ErrInUse):
		writeError(w, http.StatusConflict, err.Error())
	default:
		log.Printf("%s: %v", op, err)
		writeError(w, http.StatusInternalServerError, "lỗi hệ thống")
	}
}
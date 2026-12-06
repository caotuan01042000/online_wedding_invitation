package handler

import (
	"context"
	"errors"
	"log"
	"net/http"
	"strings"
	"unicode/utf8"

	"online-wedding-invitation/internal/domain/invitation"
	"online-wedding-invitation/internal/domain/wish"
)

type PublicInvitationStore interface {
	RenderPublished(ctx context.Context, slug string) (*invitation.Render, error)
}

type PublicWishStore interface {
	Create(ctx context.Context, slug, guestName, message string) (*wish.Wish, error)
}

type Public struct {
	Invitations PublicInvitationStore
	Wishes      PublicWishStore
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

type createWishReq struct {
	GuestName string `json:"guest_name"` // optional, max 150 ký tự, trống thì lưu "Khách mời"
	Message   string `json:"message"`    // bắt buộc, 1-1000 ký tự
}

// SubmitWish lưu lời chúc của khách.
//
//	POST /api/public/invitations/{slug}/wishes
//	Body  : {"guest_name":"Gia đình cô Lan","message":"Chúc hai cháu..."}  (tối đa 4KB)
//	201   : {"id","guest_name","message","created_at"}
//	400   : body không hợp lệ / có field lạ
//	404   : thiệp không tồn tại hoặc chưa xuất bản
//	422   : {"error": "...", "fields": {"message": "..."}}
//	429   : gửi quá nhiều (middleware rateLimit)
func (h *Public) SubmitWish(w http.ResponseWriter, r *http.Request) {
	var req createWishReq
	if err := decodeJSON(w, r, &req, 4<<10); err != nil {
		writeError(w, http.StatusBadRequest, "dữ liệu gửi lên không hợp lệ")
		return
	}
	req.GuestName = strings.TrimSpace(req.GuestName)
	req.Message = strings.TrimSpace(req.Message)

	fields := map[string]string{}
	if utf8.RuneCountInString(req.GuestName) > 150 {
		fields["guest_name"] = "tối đa 150 ký tự"
	}
	if n := utf8.RuneCountInString(req.Message); n == 0 || n > 1000 {
		fields["message"] = "bắt buộc, tối đa 1000 ký tự"
	}
	if len(fields) > 0 {
		writeFields(w, fields)
		return
	}
	if req.GuestName == "" {
		req.GuestName = "Khách mời"
	}

	slug := strings.ToLower(strings.TrimSpace(r.PathValue("slug")))
	out, err := h.Wishes.Create(r.Context(), slug, req.GuestName, req.Message)
	switch {
	case errors.Is(err, wish.ErrInvitationNotFound):
		writeError(w, http.StatusNotFound, "không tìm thấy thiệp")
	case err != nil:
		log.Printf("submit wish: %v", err)
		writeError(w, http.StatusInternalServerError, "lỗi hệ thống")
	default:
		writeJSON(w, http.StatusCreated, out)
	}
}
package handler

import (
	"context"
	"errors"
	"log"
	"net/http"
	"strconv"
	"strings"
	"unicode/utf8"

	"online-wedding-invitation/internal/domain/invitation"
	"online-wedding-invitation/internal/domain/template"
	"online-wedding-invitation/internal/domain/wish"
)
const publicTemplatesPageSize = 20

type PublicInvitationStore interface {
	RenderPublished(ctx context.Context, slug string) (*invitation.Render, error)
	RenderByID(ctx context.Context, id string) (*invitation.Render, error)
}

type PublicWishStore interface {
	Create(ctx context.Context, slug, guestName, message string) (*wish.Wish, error)
}

type Public struct {
	Invitations PublicInvitationStore
	Wishes      PublicWishStore
	Templates   PublicTemplateStore
}

type PublicTemplateStore interface {
	ListPublic(ctx context.Context, limit, offset int) ([]template.PublicItem, int, error)
	DemoInvitationID(ctx context.Context, code string) (string, error)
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


// ListTemplates returns one page of active templates for the public gallery.
//
//	GET /api/public/templates?page=1
//	200   : {"items": [...], "total": 45, "page": 1, "page_size": 20}
func (h *Public) ListTemplates(w http.ResponseWriter, r *http.Request) {
	page, err := strconv.Atoi(r.URL.Query().Get("page"))
	if err != nil || page < 1 {
		page = 1
	}
	page = min(page, 100000) // tránh tràn số khi tính offset

	items, total, err := h.Templates.ListPublic(r.Context(), publicTemplatesPageSize, (page-1)*publicTemplatesPageSize)
	if err != nil {
		log.Printf("public list templates: %v", err)
		writeError(w, http.StatusInternalServerError, "lỗi hệ thống")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"items":     items,
		"total":     total,
		"page":      page,
		"page_size": publicTemplatesPageSize,
	})
}

// DemoRender returns the render payload of a template's demo invitation.
//
//	GET /api/public/templates/{code}/demo
//	200   : same payload as /api/public/invitations/{slug}
//	404   : template does not exist, is inactive, or has no demo yet
func (h *Public) DemoRender(w http.ResponseWriter, r *http.Request) {
	id, err := h.Templates.DemoInvitationID(r.Context(), strings.ToLower(r.PathValue("code")))
	if err == nil {
		var out *invitation.Render
		if out, err = h.Invitations.RenderByID(r.Context(), id); err == nil {
			writeJSON(w, http.StatusOK, out)
			return
		}
	}
	if errors.Is(err, template.ErrNotFound) || errors.Is(err, invitation.ErrNotFound) {
		writeError(w, http.StatusNotFound, "mẫu này chưa có demo")
		return
	}
	log.Printf("public demo render: %v", err)
	writeError(w, http.StatusInternalServerError, "lỗi hệ thống")
}
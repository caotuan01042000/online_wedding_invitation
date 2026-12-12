package router

import (
	"net/http"

	"online-wedding-invitation/internal/handler"
)

func registerPublicRoutes(mux *http.ServeMux, h *handler.Public, limit middleware) {
	mux.HandleFunc("GET /api/public/invitations/{slug}", h.Render)
	mux.Handle("POST /api/public/invitations/{slug}/wishes", limit(http.HandlerFunc(h.SubmitWish)))
	mux.HandleFunc("GET /api/public/templates", h.ListTemplates)
	mux.HandleFunc("GET /api/public/templates/{code}/demo", h.DemoRender)
}
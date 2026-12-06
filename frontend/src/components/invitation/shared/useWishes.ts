"use client";

import { useCallback, useState } from "react";
import type { InvitationData } from "@/types/invitation";

export interface WishItem { name: string; text: string; at: string }

export function useWishes(data: InvitationData, preview?: boolean) {
  const [wishes, setWishes] = useState<WishItem[]>(() =>
    data.wishes.map((w) => ({ name: w.guest_name, text: w.message, at: w.created_at })),
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Trả true khi gửi xong để template xóa form / đóng modal.
  const send = useCallback(async (name: string, text: string): Promise<boolean> => {
    const message = text.trim();
    if (!message || sending) return false;
    setError("");
    const add = (w: WishItem) => setWishes((list) => [w, ...list]);

    // Xem thử / demo: không ghi dữ liệu thật
    if (preview) {
      add({ name: name.trim() || "Khách mời", text: message, at: new Date().toISOString() });
      return true;
    }

    setSending(true);
    try {
      const res = await fetch(`/api/public/invitations/${encodeURIComponent(data.slug)}/wishes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guest_name: name.trim(), message }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          res.status === 429 ? "Bạn gửi hơi nhanh, vui lòng thử lại sau ít phút"
            : body.fields?.message ?? body.error ?? "Không gửi được lời chúc",
        );
      }
      add({ name: body.guest_name, text: body.message, at: body.created_at });
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không gửi được lời chúc");
      return false;
    } finally {
      setSending(false);
    }
  }, [data.slug, preview, sending]);

  return { wishes, send, sending, error };
}
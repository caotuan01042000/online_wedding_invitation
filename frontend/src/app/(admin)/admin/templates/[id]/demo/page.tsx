"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import InvitationForm, { emptyForm, fromDetail, type Detail, type FormState, type Tpl } from "@/components/admin/InvitationForm";
import MediaManager, { type MediaItem } from "@/components/admin/MediaManager";
import { autoFillDemo } from "./autofill";

interface T extends Tpl { demo_invitation_id: string | null }

const msg = (e: unknown) => (e instanceof Error ? e.message : "Có lỗi xảy ra");

export default function TemplateDemoPage() {
  const { id } = useParams<{ id: string }>();
  const [tpl, setTpl] = useState<T | null>(null);
  const [initial, setInitial] = useState<FormState | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const t = await api<T>(`/api/admin/templates/${id}`);
      if (t.demo_invitation_id) {
        const [d, m] = await Promise.all([
          api<Detail>(`/api/admin/invitations/${t.demo_invitation_id}`),
          api<{ items: MediaItem[] }>(`/api/admin/invitations/${t.demo_invitation_id}/media`),
        ]);
        setInitial(fromDetail(d));
        setMedia(m.items);
      } else {
        setInitial(emptyForm(t.id));
        setMedia([]);
      }
      setTpl(t);
    } catch (e) {
      setError(msg(e));
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const reloadMedia = useCallback(async () => {
    if (!tpl?.demo_invitation_id) return;
    try {
      const m = await api<{ items: MediaItem[] }>(`/api/admin/invitations/${tpl.demo_invitation_id}/media`);
      setMedia(m.items);
    } catch (e) {
      setError(msg(e));
    }
  }, [tpl?.demo_invitation_id]);

  // The template and slug are fixed: one demo per template, slug "demo-<code>".
  const save = async (body: object) => {
    if (!tpl) return;
    const payload = JSON.stringify({ ...body, template_id: tpl.id, slug: `demo-${tpl.code}` });
    if (tpl.demo_invitation_id) {
      await api(`/api/admin/invitations/${tpl.demo_invitation_id}`, { method: "PUT", body: payload });
      return;
    }
    const res = await api<{ id: string }>("/api/admin/invitations", { method: "POST", body: payload });
    await api(`/api/admin/templates/${tpl.id}/demo`, { method: "PUT", body: JSON.stringify({ invitation_id: res.id }) });
    await load(); // switch the form to edit mode so photos and music can be uploaded
  };

  return (
    <>
      <h1>Demo mẫu: {tpl?.name ?? "..."}</h1>
      <p>Nhập thông tin mẫu cho khách xem thử. Lưu xong, nút &quot;Xem demo&quot; trên trang danh sách mẫu sẽ mở bản demo này.</p>
      {error && <p className="err" role="alert">{error}</p>}
      {!tpl && !error && <p>Đang tải...</p>}

      <div className="acts" style={{ margin: "12px 0 16px" }}>
        <Link className="b g" href="/admin/templates">← Danh sách mẫu</Link>
        {tpl?.demo_invitation_id && <a className="b g" href={`/demo/${tpl.code}`} target="_blank" rel="noreferrer">Xem demo</a>}
      </div>

      {tpl && initial && (
        <>
          <InvitationForm
            key={tpl.demo_invitation_id ?? "new"}
            mode={tpl.demo_invitation_id ? "edit" : "create"}
            templates={[tpl]}
            initial={initial}
            qrOptions={media.filter((m) => m.kind === "qr")}
            autoFill={(f) => autoFillDemo(f, tpl.code)}
            onSubmit={save}
          />
          {tpl.demo_invitation_id && <MediaManager forDemo invitationId={tpl.demo_invitation_id} items={media} onChange={reloadMedia} />}        </>
      )}
    </>
  );
}
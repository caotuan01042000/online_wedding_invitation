import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

// Link "Thêm vào lịch" của Google Calendar (giờ UTC, mặc định kéo dài 3 tiếng).
function calendarUrl(title: string, startIso: string | null | undefined, place: string) {
  if (!startIso) return "";
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const f = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${f(start)}/${f(end)}`,
    ctz: "Asia/Ho_Chi_Minh",
    details: place ? `${title} tại ${place}` : title,
    location: place,
  });
  return `https://www.google.com/calendar/render?${q.toString()}`;
}

// Ảnh riêng của cô dâu / chú rể (nếu API có). Không có thì template tự lấy ảnh trong album.
type WithPhoto = Person & { photo_url?: string | null; avatar_url?: string | null };

// Maps API data to the shape the Tơ Hồng template reads.
export function toToHong(d: InvitationData) {
  const e = d.event;
  const partyAt = e.party_at ?? e.ceremony_at;

  const side = (p: Person, title: string) => {
    const x = p as WithPhoto;
    return {
      title,
      short: p.short_name,
      full: p.full_name,
      role: p.rank ?? "", // dòng nhỏ dưới ảnh: "Trưởng nam", "Thứ nữ"...
      parents: parentLines(p), // ["Ông ...", "Bà ..."], missing parents are skipped
      addr: p.address,
      photo: x.photo_url ?? x.avatar_url ?? "",
    };
  };

  const partyPlace = [e.venue_name, e.venue_address].filter(Boolean).join(", ");
  const groom = side(d.couple.groom, "Nhà trai");
  const bride = side(d.couple.bride, "Nhà gái");
  const q = encodeURIComponent(partyPlace);
  // Nơi làm lễ: chỉ có chuỗi ceremony_place, map_url là của tiệc nên không dùng ở đây.
  const cq = encodeURIComponent(e.ceremony_place ?? "");

  return {
    groom,
    bride,
    closing: e.closing_message ?? "",

    // Lễ thành hôn (thẻ trong mục "Thông tin lễ cưới")
    ceremony: {
      label: "Lễ thành hôn",
      at: e.ceremony_at,
      time: hhmm(e.ceremony_at),
      place: e.ceremony_place ?? "",
      lunar: e.lunar_text ?? "",
      googleUrl: cq ? `https://www.google.com/maps/search/?api=1&query=${cq}` : "",
      mapEmbed: cq ? `https://maps.google.com/maps?q=${cq}&hl=vi&z=16&output=embed` : "",
      calendarUrl: calendarUrl(`Lễ thành hôn ${groom.short} & ${bride.short}`, e.ceremony_at, e.ceremony_place ?? ""),
    },

    // Tiệc cưới (lịch tháng, đếm ngược, bản đồ "Đường đến tiệc cưới")
    party: {
      at: partyAt,
      time: hhmm(partyAt),
      place: e.venue_name ?? "",
      address: e.venue_address ?? "",
      lunar: e.lunar_text ?? "",
      googleUrl: e.map_url || (partyPlace ? `https://www.google.com/maps/search/?api=1&query=${q}` : ""),
      appleUrl: partyPlace ? `https://maps.apple.com/?q=${q}` : "",
      // Bản đồ nhúng không cần API key
      mapEmbed: partyPlace ? `https://maps.google.com/maps?q=${q}&hl=vi&z=16&output=embed` : "",
      calendarUrl: calendarUrl(`Đám cưới ${groom.short} & ${bride.short}`, partyAt, partyPlace),
    },

    schedule: d.schedule.map((s) => ({ t: s.time, n: s.title })),
    gifts: d.gifts.map((g) => ({
      side: g.side === "groom" ? ("groom" as const) : ("bride" as const),
      bank: g.bank,
      no: g.account_no,
      name: g.account_name,
      qr: g.qr_url ?? "",
    })),
  };
}

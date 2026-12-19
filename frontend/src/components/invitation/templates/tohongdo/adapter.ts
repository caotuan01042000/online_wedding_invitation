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

// Maps API data to the shape the tohongdo (Tơ Hồng Đỏ) template reads.
export function toToHongDo(d: InvitationData) {
  const e = d.event;
  const partyAt = e.party_at ?? e.ceremony_at;
  const guest = d.schedule.find((s) => /đón khách/i.test(s.title)) ?? d.schedule[0];

  const side = (p: Person, title: string) => ({
    title,
    short: p.short_name,
    full: p.full_name,
    parents: parentLines(p), // ["Ông ...", "Bà ..."], missing parents are skipped
    addr: p.address,
  });

  const partyPlace = [e.venue_name, e.venue_address].filter(Boolean).join(", ");
  const ceremonyPlace = e.ceremony_place ?? "";
  const names = `${d.couple.groom.short_name} & ${d.couple.bride.short_name}`;

  return {
    groom: side(d.couple.groom, "Nhà trai"),
    bride: side(d.couple.bride, "Nhà gái"),
    closing: e.closing_message,

    // Lễ thành hôn: khối "Ngày mình chung đôi" (ảnh nhà / cổng nền mờ bên phải)
    ceremony: {
      label: "Lễ Thành Hôn",
      at: e.ceremony_at,
      time: hhmm(e.ceremony_at),
      place: ceremonyPlace,
      lunar: e.lunar_text ?? "",
      mapUrl: ceremonyPlace
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ceremonyPlace)}`
        : "",
    },

    // Tiệc mừng: khối "Thông tin tiệc cưới" (giờ, ngày, âm lịch, bản đồ, đếm ngược)
    party: {
      at: partyAt,
      time: hhmm(partyAt),
      guestTime: guest?.time ?? "", // "Đón khách" (bỏ trống thì ẩn)
      startTime: hhmm(partyAt), // "Khai tiệc"
      place: e.venue_name ?? "",
      address: e.venue_address ?? "",
      lunar: e.lunar_text ?? "",
      mapUrl:
        e.map_url ||
        (partyPlace
          ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(partyPlace)}`
          : ""),
      // Bản đồ nhúng không cần API key
      mapEmbed: partyPlace
        ? `https://maps.google.com/maps?q=${encodeURIComponent(partyPlace)}&hl=vi&z=16&output=embed`
        : "",
      calendarUrl: calendarUrl(`Đám cưới ${names}`, partyAt, partyPlace),
    },

    schedule: d.schedule.map((s) => ({ t: s.time, n: s.title })),
    gifts: d.gifts.map((g) => ({
      who: g.side === "groom" ? "Chú rể" : "Cô dâu",
      bank: g.bank,
      no: g.account_no,
      name: g.account_name,
      qr: g.qr_url ?? "",
    })),
  };
}

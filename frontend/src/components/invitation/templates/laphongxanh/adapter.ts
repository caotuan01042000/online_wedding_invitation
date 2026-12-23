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

// Maps API data to the shape the laphongxanh (Lá Phong Xanh) template reads.
export function toLaPhongXanh(d: InvitationData) {
  const e = d.event;
  const partyAt = e.party_at ?? e.ceremony_at;
  const guest = d.schedule.find((s) => /đón khách/i.test(s.title)) ?? d.schedule[0];

  const side = (p: Person, title: string) => ({
    title,
    short: p.short_name,
    full: p.full_name,
    rank: p.rank, // đoạn mô tả nhỏ, dùng cho khối "LoveStory" ở ảnh bìa
    parents: parentLines(p), // ["Ông ...", "Bà ..."], missing parents are skipped
    addr: p.address,
  });

  const partyPlace = [e.venue_name, e.venue_address].filter(Boolean).join(", ");
  const groom = side(d.couple.groom, "Nhà Trai");
  const bride = side(d.couple.bride, "Nhà Gái");

  return {
    groom,
    bride,
    // Đoạn giới thiệu nhỏ ở ảnh bìa: ghép mô tả của chú rể và cô dâu (bỏ trống thì ẩn)
    loveStory: [groom.rank, bride.rank].filter((x) => x && String(x).trim()).join("\n"),
    closing: e.closing_message ?? "",

    // Lễ thành hôn (khối bên phải, có viền dọc)
    ceremony: {
      label: "Lễ thành hôn",
      at: e.ceremony_at,
      time: hhmm(e.ceremony_at),
      place: e.ceremony_place ?? "",
      lunar: e.lunar_text ?? "",
    },

    // Thông tin tiệc cưới (khối bên trái, kèm giờ đón khách / khai tiệc, bản đồ)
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
      calendarUrl: calendarUrl(
        `Đám cưới ${groom.short} & ${bride.short}`,
        partyAt,
        partyPlace,
      ),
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

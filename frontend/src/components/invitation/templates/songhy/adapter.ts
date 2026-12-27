import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

const TZ = "Asia/Ho_Chi_Minh";

function dateParts(iso: string | null | undefined) {
  if (!iso) return null;
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return null;
  const num = (o: Intl.DateTimeFormatOptions) => Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(at));
  const d = num({ day: "numeric" }), m = num({ month: "numeric" }), y = num({ year: "numeric" });
  const two = (n: number) => String(n).padStart(2, "0");
  return {
    ms: at.getTime(), d, m, y,
    weekday: new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(at),
    dots: `${two(d)}.${two(m)}.${y}`,
  };
}

// Link "Thêm vào lịch" của Google Calendar, mặc định kéo dài 3 tiếng.
function calendarUrl(title: string, start: number | undefined, place: string) {
  if (start === undefined) return "";
  const f = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${f(start)}/${f(start + 3 * 3600_000)}`, ctz: TZ, location: place });
  return `https://www.google.com/calendar/render?${q}`;
}

// Maps API data to the shape the songhy (Song Hỷ) template reads.
export function toSongHy(d: InvitationData) {
  const e = d.event, media = d.media;
  const photos = media.photos;
  // Ảnh 1, 2 của album chỉ dùng làm chân dung khi có từ 6 ảnh và thiếu groom_url / bride_url
  const skip = photos.length >= 6 && !media.groom_url && !media.bride_url ? 2 : 0;

  const side = (p: Person, label: string, role: string, photo: string | null | undefined) => ({
    label,
    short: p.short_name,
    full: p.full_name || p.short_name,
    role: p.rank || role,
    parents: parentLines(p),
    addr: p.address,
    photo: photo || "",
  });
  const groom = side(d.couple.groom, "Nhà trai", "Chú rể", media.groom_url || photos[0]?.url);
  const bride = side(d.couple.bride, "Nhà gái", "Cô dâu", media.bride_url || photos[1]?.url);

  const partyAt = dateParts(e.party_at || e.ceremony_at);
  const place = [e.venue_name, e.venue_address].filter(Boolean).join(", ");
  const q = encodeURIComponent(place);
  const hero = media.hero_url || media.cover_url || photos[0]?.url || "";

  return {
    groom,
    bride,
    hero,
    heroPos: photos.find((p) => p.url === hero)?.pos || "50% 30%",
    background: media.background_url || "",
    music: media.music_url || "",
    album: photos.slice(skip),
    closing: e.closing_message || "",
    dressCode: e.dress_code || "",
    dressColors: e.dress_colors ?? [],
    ceremony: { date: dateParts(e.ceremony_at), time: hhmm(e.ceremony_at), place: e.ceremony_place || "" },
    party: {
      date: partyAt,
      time: hhmm(e.party_at || e.ceremony_at),
      place: e.venue_name || "",
      address: e.venue_address || "",
      mapUrl: e.map_url || (place ? `https://www.google.com/maps/search/?api=1&query=${q}` : ""),
      appleUrl: place ? `https://maps.apple.com/?q=${q}` : "",
      mapEmbed: place ? `https://maps.google.com/maps?q=${q}&hl=vi&z=16&output=embed` : "",
      calendarUrl: calendarUrl(`Đám cưới ${groom.short} & ${bride.short}`, partyAt?.ms, place),
    },
    lunar: e.lunar_text || "",
    schedule: d.schedule,
    gifts: d.gifts.map((g) => ({
      label: g.side === "groom" ? "Nhà trai" : "Nhà gái",
      bank: g.bank,
      no: g.account_no,
      name: g.account_name,
      qr: g.qr_url || "",
    })),
  };
}
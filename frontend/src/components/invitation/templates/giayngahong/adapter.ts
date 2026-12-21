import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

// Maps API data to the shape the giayngahong (Giấy Ngà Hồng) template reads.

const pad = (n: number) => String(n).padStart(2, "0");

/** Chữ cái đầu của tên gọi (từ cuối, ví dụ "Quang Khải" -> "K"), dùng cho con dấu sáp trên phong bì. */
const initial = (p: Person) => {
  const words = (p.short_name || p.full_name || "").trim().split(/\s+/);
  const last = (words[words.length - 1] ?? "").normalize("NFC");
  return (Array.from(last)[0] ?? "").toLocaleUpperCase("vi-VN");
};

/** "Tên địa điểm\nĐịa chỉ" -> { name, address }. Chỉ một dòng thì coi đó là tên địa điểm. */
const splitPlace = (s?: string | null) => {
  const [name = "", ...rest] = (s ?? "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  return { name, address: rest.join(", ") };
};

/** Định dạng thời gian UTC cho link Google Calendar: 20271114T040000Z */
const gcal = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

function calendarUrl(title: string, startIso: string, where: string) {
  const start = new Date(startIso);
  if (Number.isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + 3 * 3600 * 1000); // mặc định kéo dài 3 tiếng
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${gcal(start)}/${gcal(end)}`,
    ctz: "Asia/Ho_Chi_Minh",
    details: `Trân trọng kính mời bạn đến chung vui cùng ${title}`,
    location: where,
  });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
}

export function toGiayNgaHong(d: InvitationData) {
  const e = d.event;
  const partyAt = e.party_at ?? e.ceremony_at;
  const find = (re: RegExp) => d.schedule.find((s) => re.test(s.title));
  const guest = find(/đón khách/i) ?? d.schedule[0];
  const start = find(/khai tiệc|bắt đầu tiệc/i);

  const side = (p: Person, title: string) => ({
    title,
    short: p.short_name,
    full: p.full_name,
    rank: p.rank ?? "", // mô tả nhỏ dưới tên (con thứ mấy, nghề nghiệp, ...)
    parents: parentLines(p), // ["Ông ...", "Bà ..."], missing parents are skipped
    addr: p.address ?? "",
  });

  const groom = side(d.couple.groom, "Nhà trai");
  const bride = side(d.couple.bride, "Nhà gái");
  const ceremonyPlace = splitPlace(e.ceremony_place);
  const venueAddress = e.venue_address ?? "";
  const names = `${groom.short} & ${bride.short}`;

  return {
    groom,
    bride,
    names,
    initials: [initial(d.couple.groom), initial(d.couple.bride)] as [string, string],
    date: e.ceremony_at,
    lunar: e.lunar_text ?? "",
    closing: e.closing_message ?? "",
    mapUrl: e.map_url ?? "",
    guestTime: guest?.time ?? hhmm(partyAt),
    startTime: start?.time ?? "",
    calendarUrl: calendarUrl(
      `Đám cưới ${names}`,
      partyAt,
      [e.venue_name, venueAddress].filter(Boolean).join(", "),
    ),
    // Lễ thành hôn: chỉ hiện khi có địa điểm hoặc giờ khác với tiệc
    ceremony: {
      label: "Lễ thành hôn",
      at: e.ceremony_at,
      time: hhmm(e.ceremony_at),
      place: ceremonyPlace.name,
      address: ceremonyPlace.address,
    },
    // Tiệc mừng
    party: {
      label: "Tiệc mừng",
      at: partyAt,
      time: hhmm(partyAt),
      place: e.venue_name ?? "",
      address: venueAddress,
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

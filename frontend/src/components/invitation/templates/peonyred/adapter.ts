import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

const TZ = "Asia/Ho_Chi_Minh";

// Lấy ngày/tháng/năm theo giờ Việt Nam, không phụ thuộc múi giờ máy khách (tránh lệch SSR).
function vnParts(iso: string) {
  const d = new Date(iso);
  const n = (o: Intl.DateTimeFormatOptions) =>
    Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).format(d));
  const year = n({ year: "numeric" });
  const month = n({ month: "numeric" });
  const day = n({ day: "numeric" });
  const weekday = new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long" }).format(d);
  return {
    year,
    month,
    day,
    weekday,
    // Dữ liệu vẽ tờ lịch: thứ của ngày mùng 1 (Thứ 2 = 0 ... CN = 6) và số ngày trong tháng.
    firstOffset: (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7,
    daysInMonth: new Date(Date.UTC(year, month, 0)).getUTCDate(),
  };
}

// Maps API data to the shape the peony-red template reads.
export function toPeonyRed(d: InvitationData) {
  const e = d.event;
  const partyIso = e.party_at ?? e.ceremony_at;
  const partyTime = hhmm(partyIso);
  const guest = d.schedule.find((s) => /đón khách/i.test(s.title)) ?? d.schedule[0];
  const side = (p: Person, label: string, familyLabel: string) => ({
    label, // "Chú rể" | "Cô dâu"
    familyLabel, // "Nhà trai" | "Nhà gái"
    short: p.short_name,
    full: p.full_name || p.short_name,
    rank: p.rank,
    parents: parentLines(p), // ["Ông ...", "Bà ..."], missing parents are skipped
    addr: p.address,
  });
  return {
    groom: side(d.couple.groom, "Chú rể", "Nhà trai"),
    bride: side(d.couple.bride, "Cô dâu", "Nhà gái"),
    date: e.ceremony_at,
    partyAt: partyIso, // mốc đếm ngược
    cal: vnParts(partyIso), // ngày tiệc: day, month, year, weekday, firstOffset, daysInMonth
    lunar: e.lunar_text,
    ceremonyPlace: e.ceremony_place,
    ceremonyTime: hhmm(e.ceremony_at),
    partyTime,
    guestTime: guest?.time ?? partyTime,
    venue: e.venue_name,
    address: e.venue_address,
    mapUrl: e.map_url,
    dress: e.dress_code,
    dressColors: e.dress_colors,
    closing: e.closing_message,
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

export type PeonyW = ReturnType<typeof toPeonyRed>;

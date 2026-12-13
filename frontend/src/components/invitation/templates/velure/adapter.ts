import type { InvitationData, Person } from "@/types/invitation";
import { hhmm } from "../../format";

// Chuyển dữ liệu API sang cấu trúc mà mẫu Velure đọc.
export function toVelureW(d: InvitationData) {
  const e = d.event;
  const partyTime = hhmm(e.party_at ?? e.ceremony_at);
  const guest = d.schedule.find((s) => /đón khách/i.test(s.title)) ?? d.schedule[0];

  const side = (p: Person) => ({
    short: p.short_name,
    full: p.full_name,
    rank: p.rank,
    parents: [p.father, p.mother].filter(Boolean) as string[],
    address: p.address,
  });

  return {
    groom: side(d.couple.groom),
    bride: side(d.couple.bride),
    date: e.ceremony_at,
    ceremonyPlace: e.ceremony_place,
    ceremonyTime: hhmm(e.ceremony_at),
    partyTime,
    guestTime: guest?.time ?? partyTime,
    venue: e.venue_name,
    address: e.venue_address,
    mapUrl: e.map_url,
    dress: e.dress_code,
    dressColors: e.dress_colors ?? [],
    closing: e.closing_message,
    schedule: d.schedule.map((s) => ({ time: s.time, title: s.title })),
    gifts: d.gifts.map((g) => ({
      who: g.side === "groom" ? "Chú rể" : "Cô dâu",
      bank: g.bank,
      accountNo: g.account_no,
      accountName: g.account_name,
      qr: g.qr_url ?? "",
    })),
  };
}

import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

// Maps API data to the shape the ivoryseal template reads.
export function toIvorySealW(d: InvitationData) {
  const e = d.event;
  const partyTime = hhmm(e.party_at ?? e.ceremony_at);
  const side = (p: Person, title: string) => ({
    title,
    short: p.short_name,
    full: p.full_name,
    rank: p.rank,
    parents: parentLines(p), // ["Ông ...", "Bà ..."]
    addr: p.address,
  });
  return {
    groom: side(d.couple.groom, "Nhà trai"),
    bride: side(d.couple.bride, "Nhà gái"),
    date: e.ceremony_at,
    partyDate: e.party_at ?? e.ceremony_at,
    lunar: e.lunar_text,
    ceremonyPlace: e.ceremony_place,
    ceremonyTime: hhmm(e.ceremony_at),
    partyTime,
    venue: e.venue_name,
    address: e.venue_address,
    mapUrl: e.map_url,
    dress: e.dress_code,
    dressColors: e.dress_colors,
    closing: e.closing_message,
    schedule: d.schedule.map((s) => ({ t: s.time, n: s.title })),
    gifts: d.gifts.map((g) => ({
      who: g.side === "groom" ? "Mừng chú rể" : "Mừng cô dâu",
      side: g.side === "groom" ? "Nhà trai" : "Nhà gái",
      bank: g.bank,
      no: g.account_no,
      name: g.account_name,
      qr: g.qr_url ?? "",
    })),
  };
}

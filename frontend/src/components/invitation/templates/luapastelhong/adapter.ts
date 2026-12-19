import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

// Maps API data to the shape the luapastelhong (Lụa Pastel Hồng) template reads.
export function toLuaPastelHong(d: InvitationData) {
  const e = d.event;
  const partyAt = e.party_at ?? e.ceremony_at;
  const guest = d.schedule.find((s) => /đón khách/i.test(s.title)) ?? d.schedule[0];
  const side = (p: Person, title: string) => ({
    title,
    short: p.short_name,
    full: p.full_name,
    rank: p.rank, // đoạn mô tả nhỏ, hiện dưới ảnh cô dâu / chú rể
    parents: parentLines(p), // ["Ông ...", "Bà ..."], missing parents are skipped
    addr: p.address,
  });
  return {
    groom: side(d.couple.groom, "Nhà trai"),
    bride: side(d.couple.bride, "Nhà gái"),
    date: e.ceremony_at,
    lunar: e.lunar_text,
    closing: e.closing_message,
    mapUrl: e.map_url,
    guestTime: guest?.time ?? hhmm(partyAt),
    // Mỗi sự kiện hiển thị thành một khối riêng: nhãn, khung "Thứ | ngày | giờ", địa điểm, nút chỉ đường
    events: [
      {
        key: "ceremony",
        label: "Lễ Thành Hôn",
        at: e.ceremony_at,
        time: hhmm(e.ceremony_at),
        place: e.ceremony_place ?? "",
        address: "",
        mapUrl: "",
        lunar: e.lunar_text ?? "",
      },
      {
        key: "party",
        label: "Tiệc Mừng",
        at: partyAt,
        time: hhmm(partyAt),
        place: e.venue_name ?? "",
        address: e.venue_address ?? "",
        mapUrl: e.map_url ?? "",
        lunar: "",
      },
    ],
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

import type { InvitationData, Person } from "@/types/invitation";
import { hhmm, parentLines } from "../../format";

const TZ = "Asia/Ho_Chi_Minh";
const valid = (iso: string | null | undefined): iso is string => !!iso && !Number.isNaN(Date.parse(iso));
const dateText = (iso: string | null | undefined) =>
  valid(iso) ? new Intl.DateTimeFormat("vi-VN", { timeZone: TZ, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso)) : "";
const time = (iso: string | null | undefined) => (valid(iso) ? hhmm(iso) : "");
const search = (q: string) => (q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : "");

function calendarUrl(title: string, iso: string | null | undefined, place: string) {
  if (!valid(iso)) return "";
  const f = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = Date.parse(iso);
  const q = new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${f(start)}/${f(start + 3 * 3600_000)}`, ctz: TZ, location: place });
  return `https://www.google.com/calendar/render?${q}`;
}

export function toAnSung(d: InvitationData) {
  const e = d.event;
  const side = (p: Person, label: string) => ({
    label, short: p.short_name, full: p.full_name, rank: p.rank, parents: parentLines(p), address: p.address,
    parentNames: [p.father, p.mother].filter(Boolean).join(" & "),
  });
  const partyAt = e.party_at ?? e.ceremony_at;
  const partyPlace = [e.venue_name, e.venue_address].filter(Boolean).join(", ");
  const groom = side(d.couple.groom, "Nhà trai");
  const bride = side(d.couple.bride, "Nhà gái");
  const guest = d.schedule.find((s) => /đón khách/i.test(s.title));

  return {
    groom,
    bride,
    closing: e.closing_message,
    lunar: e.lunar_text,
    target: valid(e.ceremony_at) ? Date.parse(e.ceremony_at) : valid(partyAt) ? Date.parse(partyAt) : null,
    date: dateText(e.ceremony_at || partyAt),
    dateShort: valid(e.ceremony_at || partyAt)
      ? new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(e.ceremony_at || partyAt)).replace(/\//g, " . ")
      : "",
    ceremony: { time: time(e.ceremony_at), date: dateText(e.ceremony_at), place: e.ceremony_place, mapUrl: search(e.ceremony_place) },
    party: {
      time: time(partyAt), date: dateText(partyAt), guestTime: guest?.time ?? "",
      place: e.venue_name, address: e.venue_address,
      mapUrl: e.map_url || search(partyPlace),
      calendarUrl: calendarUrl(`Đám cưới ${groom.short} & ${bride.short}`, partyAt, partyPlace),
    },
    dressCode: e.dress_code,
    dressColors: e.dress_colors ?? [],
    schedule: d.schedule,
    gifts: d.gifts,
    photos: d.media.photos,
    hero: d.media.hero_url ?? d.media.cover_url ?? d.media.photos[0]?.url ?? null,
    music: d.media.music_url ?? "",
  };
}
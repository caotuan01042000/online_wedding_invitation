import { emptyForm, type FormState } from "@/components/admin/InvitationForm";

// Sample data for the demo screen only. Only empty fields are filled; photos, music and QR are never touched.

interface Preset {
  groom: [short: string, full: string];
  bride: [short: string, full: string];
  venue: string;
  address: string;
  dress: string;
  colors: string[];
}

const preset = (g: [string, string], b: [string, string], venue: string, address: string, dress: string, colors: string[]): Preset =>
  ({ groom: g, bride: b, venue, address, dress, colors });

const DEFAULT = preset(["Minh Tuấn", "Nguyễn Minh Tuấn"], ["Ngọc Anh", "Lê Ngọc Anh"],
  "Nhà hàng tiệc cưới Hoa Mẫu Đơn", "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh", "Trang phục lịch sự, tông sáng", ["#F8D3DD", "#FFFFFF", "#FFF0E5"]);

const RED = { dress: "Tông đỏ, vàng kem hoặc trắng", colors: ["#83040D", "#E8C26A", "#FFFFFF"] };
const PINK = { dress: "Tông hồng phấn, trắng hoặc kem", colors: ["#E8B3AB", "#F8E6E1", "#FFFFFF"] };

// Key = template code. Unknown codes use DEFAULT.
const PRESETS: Record<string, Preset> = {
  rose: preset(["Hoàng Long", "Nguyễn Hoàng Long"], ["Bảo Ngọc", "Lê Bảo Ngọc"], "Nhà hàng tiệc cưới Hoa Mẫu Đơn", "123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh", "Tông hồng phấn, trắng hoặc kem", ["#F8D3DD", "#FFFFFF", "#FFF0E5"]),
  dragon: preset(["Trung Hiếu", "Phạm Trung Hiếu"], ["Thanh Hà", "Đỗ Thanh Hà"], "Trung tâm tiệc cưới Rồng Vàng", "45 Đại lộ Bình Dương, Thuận An, Bình Dương", "Trang phục dự tiệc, tông hồng đậm", ["#8E2D55", "#D9708F", "#F8D3DD"]),
  emerald: preset(["Tuấn Kiệt", "Vũ Tuấn Kiệt"], ["Thu Hà", "Trịnh Thu Hà"], "Nhà hàng Lục Bảo Palace", "88 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh", "Tông xanh rêu, vàng kem", ["#17261A", "#EBD09B", "#A39A70"]),
  forest: preset(["Hải Nam", "Bùi Hải Nam"], ["Khánh Linh", "Ngô Khánh Linh"], "Sảnh tiệc Rừng Xanh", "12 Phạm Ngọc Thạch, Quận 3, TP. Hồ Chí Minh", "Tông xanh lá, kem hoặc trắng", ["#213B27", "#C8F0DA", "#FEF5EA"]),
  botanical: preset(["Minh Quân", "Đinh Minh Quân"], ["Ngọc Anh", "Lương Ngọc Anh"], "Nhà hàng Vườn Xanh", "67 Xô Viết Nghệ Tĩnh, Bình Thạnh, TP. Hồ Chí Minh", "Tông xanh olive, nâu đất, kem", ["#2B2825", "#9C8670", "#F1EDE3"]),
  crimson: preset(["Gia Khánh", "Lâm Gia Khánh"], ["Quỳnh Anh", "Tô Quỳnh Anh"], "Nhà hàng Long Phụng", "250 Hồng Bàng, Quận 5, TP. Hồ Chí Minh", "Tông đỏ, vàng hoặc trắng", ["#8C121E", "#E8C26A", "#FFFFFF"]),
  songhac: preset(["Đức Anh", "Hoàng Đức Anh"], ["Phương Thảo", "Kiều Phương Thảo"], "Trung tâm hội nghị Song Hạc", "9 Quang Trung, Gò Vấp, TP. Hồ Chí Minh", "Tông đỏ, kem hoặc xanh navy", ["#8B0000", "#F7EFE9", "#14213D"]),
  songphungxanh: preset(["Quốc Bảo", "Mai Quốc Bảo"], ["Diễm My", "Trương Diễm My"], "Nhà hàng Song Phụng", "15 Lê Lợi, TP. Vũng Tàu", "Tông xanh lục, kem hoặc trắng", ["#19472D", "#52B788", "#FFF0E7"]),
  glassgarden: preset(["Thanh Tùng", "Đoàn Thanh Tùng"], ["Hồng Nhung", "Âu Hồng Nhung"], "Trung tâm tiệc cưới Vườn Kính", "30 Hồ Xuân Hương, Đà Lạt, Lâm Đồng", "Tông xanh olive nhạt, trắng", ["#7A8635", "#FBFDF5", "#C9D6A8"]),
  jadesilk: preset(["Anh Khoa", "Tăng Anh Khoa"], ["Bích Phượng", "Thái Bích Phượng"], "Nhà hàng Lụa Ngọc", "321 Lý Thái Tổ, Quận 10, TP. Hồ Chí Minh", "Tông xanh ngọc, kem hoặc đỏ đô", ["#0D4A35", "#6F8A78", "#EAD2B8", "#A8231D"]),
  ivoryseal: { ...DEFAULT, dress: "Tông trắng ngà, kem hoặc hồng nhạt", colors: ["#FFFDF9", "#F3E6D3", "#E8C4C4", "#D9C29A"] },
  velure: { ...DEFAULT, dress: "Tông xanh sage, kem hoặc champagne", colors: ["#1B3A2F", "#6B7F6E", "#C9A96E"] },
  hacsendo: { ...DEFAULT, ...RED },
  minimalismdodam: { ...DEFAULT, ...RED },
  peonyred: { ...DEFAULT, ...RED },
  tohongdo: { ...DEFAULT, ...RED },
  luapastelhong: { ...DEFAULT, ...PINK },
  giayngahong: { ...DEFAULT, ...PINK },
};

const FAMILY = {
  groom: { rank: "Trưởng nam", father: "Nguyễn Văn Hùng", mother: "Trần Thị Lan", address: "Biên Hòa, Đồng Nai" },
  bride: { rank: "Út nữ", father: "Lê Văn Tâm", mother: "Phạm Thị Hoa", address: "Quận 1, TP. Hồ Chí Minh" },
};

const blank = (v: string) => !v.trim();
const or = (v: string, fallback: string) => (blank(v) ? fallback : v);
const pad = (n: number) => String(n).padStart(2, "0");

// Keeps short name and full name consistent when the user typed only one of them.
function person(cur: FormState["groom"], names: [string, string], family: typeof FAMILY.groom): FormState["groom"] {
  const [short, full] = names;
  const surname = (cur.father.trim() || family.father).split(/\s+/)[0];
  const fromFull = cur.full_name.trim().split(/\s+/).slice(-2).join(" ").slice(0, 50);
  const fromShort = `${surname} ${cur.short_name.trim()}`;
  return {
    short_name: or(cur.short_name, blank(cur.full_name) ? short : fromFull),
    full_name: or(cur.full_name, blank(cur.short_name) ? full : fromShort),
    rank: or(cur.rank, family.rank),
    father: or(cur.father, family.father),
    mother: or(cur.mother, family.mother),
    address: or(cur.address, family.address),
  };
}

// First Sunday at least 90 days from today, as "YYYY-MM-DD".
function futureSunday(): string {
  const d = new Date();
  d.setDate(d.getDate() + 90);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Uses the browser's Chinese calendar, which can rarely differ by a day from the Vietnamese one.
function lunarText(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const parts = new Intl.DateTimeFormat("en-u-ca-chinese", { timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric" })
    .formatToParts(new Date(Date.UTC(y, m - 1, d, 12)));
  const get = (type: string) => parts.find((p) => (p.type as string) === type)?.value ?? "";
  const year = Number(get("relatedYear"));
  const month = parseInt(get("month"), 10);
  if (!year || !month) return "";
  const can = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"][(year - 4) % 10];
  const chi = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"][(year - 4) % 12];
  const leap = get("month").includes("bis") ? " nhuận" : "";
  return `Tức ngày ${get("day")} tháng ${month}${leap} năm ${can} ${chi}`;
}

function shift(time: string, minutes: number): string {
  const [h, m] = time.split(":").map(Number);
  const t = Math.min(Math.max(h * 60 + m + minutes, 0), 23 * 60 + 59);
  return `${pad(Math.floor(t / 60))}:${pad(t % 60)}`;
}

const accountName = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toUpperCase().slice(0, 150);

export function autoFillDemo(f: FormState, code: string): FormState {
  const p = PRESETS[code] ?? DEFAULT;
  const groom = person(f.groom, p.groom, FAMILY.groom);
  const bride = person(f.bride, p.bride, FAMILY.bride);

  const e = f.event; // datetime-local values: "YYYY-MM-DDTHH:mm"
  const date = (e.ceremony_at || e.party_at).slice(0, 10) || futureSunday();
  const partyTyped = e.party_at.slice(11, 16);
  const ceremonyAt = e.ceremony_at || `${date}T${partyTyped && partyTyped < "10:00" ? partyTyped : "10:00"}`;
  const ceremonyTime = ceremonyAt.slice(11, 16);
  const partyAt = e.party_at || `${date}T${ceremonyTime < "11:30" ? "11:30" : ceremonyTime}`;
  const party = partyAt.slice(11, 16);

  // Replace the schedule only when it is empty or still the two default rows.
  const untouched = f.schedule.every((s) => blank(s.time) && blank(s.title))
    || JSON.stringify(f.schedule) === JSON.stringify(emptyForm(f.template_id).schedule);
  const schedule = untouched
    ? [
        { time: shift(party, -30), title: "Đón khách" },
        { time: party, title: "Khai tiệc" },
        { time: shift(party, 15), title: "Rót rượu, cắt bánh" },
        { time: shift(party, 30), title: "Phục vụ món chính" },
        { time: shift(party, 150), title: "Kết thúc tiệc" },
      ]
    : f.schedule;

  // Fake sample accounts. A row the user started is completed, because the server rejects partial rows.
  const sample = {
    groom: { side: "groom", bank: "Vietcombank", account_no: "0123456789", account_name: accountName(groom.full_name) },
    bride: { side: "bride", bank: "Techcombank", account_no: "9876543210", account_name: accountName(bride.full_name) },
  };
  const started = (g: FormState["gifts"][number]) => !blank(g.bank) || !blank(g.account_no) || !blank(g.account_name);
  const gifts = f.gifts.some(started)
    ? f.gifts.map((g) => {
        if (!started(g)) return g;
        const s = g.side === "bride" ? sample.bride : sample.groom;
        return { ...g, bank: or(g.bank, s.bank), account_no: or(g.account_no, s.account_no), account_name: or(g.account_name, s.account_name) };
      })
    : [sample.groom, sample.bride].map((s) => ({ ...s, qr_media_id: f.gifts.find((g) => g.side === s.side)?.qr_media_id ?? null }));

  return {
    ...f,
    title: or(f.title, `Đám cưới ${groom.short_name} & ${bride.short_name}`.slice(0, 200)),
    groom,
    bride,
    event: {
      ...e,
      ceremony_at: ceremonyAt,
      party_at: partyAt,
      ceremony_place: or(e.ceremony_place, "Lễ thành hôn được cử hành tại tư gia"),
      venue_name: or(e.venue_name, p.venue),
      venue_address: or(e.venue_address, p.address),
      lunar_text: or(e.lunar_text, lunarText(date)),
      dress_code: or(e.dress_code, p.dress),
      closing_message: or(e.closing_message, "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!"),
    },
    schedule,
    gifts,
    keep: { ...f.keep, dress_colors: f.keep.dress_colors.length ? f.keep.dress_colors : p.colors },
  };
}

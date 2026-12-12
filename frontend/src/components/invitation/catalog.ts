// Catalog of templates shown on the list page, the modal and the demo page.
// templateCode must be a key of registry.ts. Several catalog items may share one component until
// a dedicated one is written (change templateCode then).
export interface CatalogItem {
  slug: string;
  templateCode: string;
  title: string;
  description: string;
  tags: string[];
  groom: string;
  bride: string;
  badge: "Hot" | "Mới";
}

export const CATALOG: CatalogItem[] = [
  { slug: "rose", templateCode: "rose", title: "Hồng phấn - Phong bì", description: "Thiệp giấy kem, phong bì đỏ rượu, hoa khô", tags: ["Hiện đại", "Phong bì"], groom: "Hoàng Long", bride: "Bảo Ngọc", badge: "Hot" },
  { slug: "cream", templateCode: "botanical", title: "Kem - Polaroid", description: "Nền kem nhẹ nhàng, ảnh polaroid, hoa văn lá", tags: ["Tối giản", "Polaroid"], groom: "Hoàng Nam", bride: "Thảo Vy", badge: "Hot" },
  { slug: "green", templateCode: "forest", title: "Rừng xanh - Kem", description: "Mảng xanh rêu bán nguyệt, ảnh khung vòm", tags: ["Thiên nhiên", "Khung vòm"], groom: "Hải Nam", bride: "Khánh Linh", badge: "Hot" },
  { slug: "dragon", templateCode: "dragon", title: "Song Hỷ V2 - Đỏ", description: "Thiệp giấy kem chữ Hỷ, ảnh khung vòm, hoa văn sóng nước", tags: ["Truyền thống", "Chữ Hỷ"], groom: "Trung Hiếu", bride: "Thanh Hà", badge: "Hot" },
  { slug: "gold", templateCode: "emerald", title: "Lục bảo - Vàng", description: "Nền xanh rêu đậm, chữ vàng kem, họa tiết rồng phượng", tags: ["Sang trọng", "Rồng phượng"], groom: "Tuấn Kiệt", bride: "Thu Hà", badge: "Mới" },
  { slug: "pink", templateCode: "rose", title: "Hồng phấn - Hoa", description: "Tông hồng phấn, hoa lá nhẹ nhàng", tags: ["Lãng mạn", "Hoa"], groom: "Minh Quân", bride: "Thu Hà", badge: "Mới" },
  { slug: "red", templateCode: "dragon", title: "Đỏ - Chữ Hỷ", description: "Nền đỏ đô, chữ Hỷ vàng, ảnh cưới truyền thống", tags: ["Truyền thống", "Chữ Hỷ"], groom: "Gia Khánh", bride: "Quỳnh Anh", badge: "Mới" },
  { slug: "leaf", templateCode: "botanical", title: "Thiên nhiên - Xanh lá", description: "Nền giấy, hoa cỏ hai bên, ảnh vòm", tags: ["Thiên nhiên", "Hoa lá"], groom: "Minh Quân", bride: "Ngọc Anh", badge: "Mới" },
  { slug: "ivory", templateCode: "forest", title: "Ngà - Cổ điển", description: "Tông ngà, tiêu đề dải xanh, phong cách cổ điển", tags: ["Cổ điển"], groom: "Xuân Trường", bride: "Mai Anh", badge: "Mới" },
  { slug: "wine", templateCode: "emerald", title: "Đỏ rượu - Vàng", description: "Nền đỏ rượu, họa tiết chim và hoa văn vàng", tags: ["Sang trọng", "Đỏ rượu"], groom: "Tuấn Kiệt", bride: "Thanh Hà", badge: "Mới" },
];

export const getCatalogItem = (slug: string) => CATALOG.find((c) => c.slug === slug);

export const assetUrl = (slug: string, file: string) => `/templates/${slug}/${file}`;

// Shape of GET /api/public/templates items.
export interface PublicTemplate {
  id: string;
  code: string;
  name: string;
  description: string | null;
  thumbnail_url: string | null;
  tags: string[];
  has_demo: boolean;
}

export const demoPath = (code: string) => `/demo/${code}`;
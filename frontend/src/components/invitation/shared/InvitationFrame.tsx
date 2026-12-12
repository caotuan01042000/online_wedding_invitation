import type { ComponentType, CSSProperties } from "react";
import type { TemplateProps } from "@/types/invitation";
import "./frame.css";

// Bề rộng tối đa của cột nội dung theo từng mẫu (px). Giá trị đang bằng đúng bề rộng
// mỗi mẫu tự đặt trước đây, nên bọc vào không làm thay đổi giao diện.
// Muốn đổi bề rộng một mẫu: chỉ sửa ở đây.
export const COL_W: Record<string, number> = {
  rose: 560, // mẫu này dùng .w full width, không có .col nên số này chưa có tác dụng
  dragon: 520,
  emerald: 520,
  forest: 880,
  botanical: 880,
  crimson: 880,
  songhac: 720,
  songphungxanh: 600,
  glassgarden: 760,
  jadesilk: 600,
};
const DEFAULT_COL_W = 600;

// Từng thiệp có thể ghi đè trong settings: { "theme": { "col_w": "640" } }
function colWidth(code: string, theme: Record<string, string> | undefined): number {
  const custom = parseInt(theme?.col_w ?? "", 10);
  if (custom >= 320 && custom <= 1200) return custom;
  return COL_W[code] ?? DEFAULT_COL_W;
}

// Bọc một template bằng khung chung (.ivf). registry.ts gọi hàm này cho mọi mẫu.
export function framed(Template: ComponentType<TemplateProps>, code: string): ComponentType<TemplateProps> {
  function Framed(props: TemplateProps) {
    const style = { "--col-w": `${colWidth(code, props.data.theme)}px` } as CSSProperties;
    return (
      <div className="ivf" data-tpl={code} style={style}>
        <Template {...props} />
      </div>
    );
  }
  Framed.displayName = `Framed(${code})`;
  return Framed;
}

import type { ComponentType } from "react";
import type { TemplateProps } from "@/types/invitation";
import { framed } from "./shared/InvitationFrame";
import RoseTemplate from "./templates/rose";
import DragonTemplate from "./templates/dragon";
import EmeraldTemplate from "./templates/emerald";
import ForestTemplate from "./templates/forest";
import BotanicalTemplate from "./templates/botanical";
import CrimsonTemplate from "./templates/crimson";
import SongHacTemplate from "./templates/songhac";
import SongPhungXanhTemplate from "./templates/songphungxanh";
import GlassGardenTemplate from "./templates/glassgarden";
import JadeSilkTemplate from "./templates/jadesilk";
import IvorySealTemplate from "./templates/ivoryseal";
import VelureTemplate from "./templates/velure";
import HacSenDoTemplate from "./templates/hacsendo";
import MinimalismDoDamTemplate from "./templates/minimalismdodam";
import PeonyRedTemplate from "./templates/peonyred";
import ToHongDoTemplate from "./templates/tohongdo";
import LuaPastelHongTemplate from "./templates/luapastelhong";
import GiayNgaHongTemplate from "./templates/giayngahong";
import LaPhongXanhTemplate from "./templates/laphongxanh";
import NoDoTemplate from "./templates/nodo";
import TapChiTemplate from "./templates/tapchi";
import NoDo2Template from "./templates/nodo2";
import TapChiDoTemplate from "./templates/tapchido";
import LaPhongNoTemplate from "./templates/laphongno";
import SongHyTemplate from "./templates/songhy";
import SacredVowTemplate from "./templates/sacredvow";
import AnSungTemplate from "./templates/ansung";
import HolyVintageTemplate from "./templates/holyvintage";
import ThuMocTemplate from "./templates/thumoc";
import ToHongTemplate from "./templates/tohong";

// Key = tbl_templates.code. A new template = one folder + one line here.
const templates: Record<string, ComponentType<TemplateProps>> = {
  rose: RoseTemplate,
  dragon: DragonTemplate,
  emerald: EmeraldTemplate,
  forest: ForestTemplate,
  botanical: BotanicalTemplate,
  crimson: CrimsonTemplate,
  songhac: SongHacTemplate,
  songphungxanh: SongPhungXanhTemplate,
  glassgarden: GlassGardenTemplate,
  jadesilk: JadeSilkTemplate,
  ivoryseal: IvorySealTemplate,
  velure: VelureTemplate,
  hacsendo: HacSenDoTemplate,
  minimalismdodam: MinimalismDoDamTemplate,
  peonyred: PeonyRedTemplate,
  tohongdo: ToHongDoTemplate,
  luapastelhong: LuaPastelHongTemplate,
  giayngahong: GiayNgaHongTemplate,
  laphongxanh: LaPhongXanhTemplate,
  nodo: NoDoTemplate,
  tapchi: TapChiTemplate,
  nodo2: NoDo2Template,
  tapchido: TapChiDoTemplate,
  laphongno: LaPhongNoTemplate,
  songhy: SongHyTemplate,
  sacredvow: SacredVowTemplate,
  ansung: AnSungTemplate,
  holyvintage: HolyVintageTemplate,
  tohong: ToHongTemplate,
  thumoc: ThuMocTemplate
};

// Every template is wrapped in the shared responsive frame (shared/frame.css).
export const registry: Record<string, ComponentType<TemplateProps>> = Object.fromEntries(
  Object.entries(templates).map(([code, T]) => [code, framed(T, code)]),
);
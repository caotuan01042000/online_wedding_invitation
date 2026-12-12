import { registry } from "@/components/invitation/registry";
import { sampleData } from "@/components/invitation/sampleData";

export default function TemplatePage() {
  const Dragon = registry.dragon;
  return <Dragon data={sampleData} />;
}
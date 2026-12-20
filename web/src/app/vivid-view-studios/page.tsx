import { Studios } from "@/components/studios/Studios";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/vivid-view-studios");

export default function Page() {
  return <Studios />;
}

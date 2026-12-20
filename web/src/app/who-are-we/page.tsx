import { WhoAreWe } from "@/components/who/WhoAreWe";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/who-are-we");

export default function Page() {
  return <WhoAreWe />;
}

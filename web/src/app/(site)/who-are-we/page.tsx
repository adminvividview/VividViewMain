import { WhoAreWe } from "@/components/who/WhoAreWe";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/who-are-we");

export default function Page() {
  return <WhoAreWe />;
}

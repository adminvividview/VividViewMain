import { ExtraSections } from "@/components/blocks/ExtraSections";
import { WhoAreWe } from "@/components/who/WhoAreWe";
import { getClientLogos, getPage } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/who-are-we");

export default async function Page() {
  return (
    <>
      <WhoAreWe c={await getPage("who")} logos={await getClientLogos()} />
      <ExtraSections page="who" />
    </>
  );
}

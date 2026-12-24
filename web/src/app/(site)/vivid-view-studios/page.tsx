import { ExtraSections } from "@/components/blocks/ExtraSections";
import { Studios } from "@/components/studios/Studios";
import { getPage } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/vivid-view-studios");

export default async function Page() {
  return (
    <>
      <Studios c={await getPage("studios")} />
      <ExtraSections page="studios" />
    </>
  );
}

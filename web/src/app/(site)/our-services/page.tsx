import { ExtraSections } from "@/components/blocks/ExtraSections";
import { OurServices } from "@/components/services/OurServices";
import { getPage } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/our-services");

export default async function Page() {
  return (
    <>
      <OurServices c={await getPage("services")} />
      <ExtraSections page="services" />
    </>
  );
}

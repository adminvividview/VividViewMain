import { ExtraSections } from "@/components/blocks/ExtraSections";
import { DigitalMarketingHyderabad } from "@/components/seo/DigitalMarketingHyderabad";
import { getPage } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/digital-marketing-services-in-hyderabad");

export default async function Page() {
  return (
    <>
      <DigitalMarketingHyderabad c={await getPage("seo-landing")} />
      <ExtraSections page="seo-landing" />
    </>
  );
}

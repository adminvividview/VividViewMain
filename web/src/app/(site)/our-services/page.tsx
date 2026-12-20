import { OurServices } from "@/components/services/OurServices";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/our-services");

export default function Page() {
  return <OurServices />;
}

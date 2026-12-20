import { OurServices } from "@/components/services/OurServices";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/our-services");

export default function Page() {
  return <OurServices />;
}

import { CategoryListing } from "@/components/category/CategoryListing";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/branding");

export default function Page() {
  return <CategoryListing section="branding" />;
}

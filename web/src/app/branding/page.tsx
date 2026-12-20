import { CategoryListing } from "@/components/category/CategoryListing";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/branding");

export default function Page() {
  return <CategoryListing section="branding" />;
}

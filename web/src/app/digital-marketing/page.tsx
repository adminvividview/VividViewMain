import { CategoryListing } from "@/components/category/CategoryListing";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/digital-marketing");

export default function Page() {
  return <CategoryListing section="digital-marketing" />;
}

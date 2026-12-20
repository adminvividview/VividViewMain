import { CategoryListing } from "@/components/category/CategoryListing";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/media-production");

export default function Page() {
  return <CategoryListing section="media-production" />;
}

import { CategoryListing } from "@/components/category/CategoryListing";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/website-development");

export default function Page() {
  return <CategoryListing section="website-development" />;
}

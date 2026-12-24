import { ExtraSections } from "@/components/blocks/ExtraSections";
import { BlogsIndex } from "@/components/blogs/BlogsIndex";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/blogs");

export default function Page() {
  return (
    <>
      <BlogsIndex />
      <ExtraSections page="blog-page" />
    </>
  );
}

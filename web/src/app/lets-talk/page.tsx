import { LetsTalk } from "@/components/letstalk/LetsTalk";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/lets-talk");

export default function Page() {
  return <LetsTalk />;
}

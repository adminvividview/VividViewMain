import { LetsTalk } from "@/components/letstalk/LetsTalk";
import { getPage } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/lets-talk");

export default async function Page() {
  return <LetsTalk c={await getPage("lets-talk")} s={await getPage("settings")} />;
}

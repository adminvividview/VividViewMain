import { ExtraSections } from "@/components/blocks/ExtraSections";
import { HomeHero } from "@/components/home/HomeHero";
import { InstagramFeed } from "@/components/home/InstagramFeed";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { getPage } from "@/lib/cms";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/");

export default async function Home() {
  return (
    <main>
      <HomeHero c={await getPage("home")} />
      <ExtraSections page="home" />
      <InstagramFeed />
      <WhatsAppButton />
    </main>
  );
}

import { HomeHero } from "@/components/home/HomeHero";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { metaFor } from "@/lib/metadata";

export const generateMetadata = () => metaFor("/");

export default function Home() {
  return (
    <main>
      <HomeHero />
      <WhatsAppButton />
    </main>
  );
}

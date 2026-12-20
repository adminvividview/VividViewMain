import Link from "next/link";
import { pageByPath } from "@/content/pages";

/** Temporary stand-in until the page is rebuilt. */
export function Placeholder({ path }: { path: string }) {
  const p = pageByPath(path);
  return (
    <main className="min-h-screen p-10 font-sans">
      <p className="text-sm opacity-60">Not built yet · {path}</p>
      <h1 className="font-glacial text-5xl mt-4">{p?.h1 || p?.title}</h1>
      <p className="mt-4 max-w-xl">{p?.description}</p>
      <p className="mt-8"><a className="underline" href={`https://thevividview.in${path}`} target="_blank">View live original ↗</a> · <Link className="underline" href="/">Home</Link></p>
    </main>
  );
}

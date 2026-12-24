"use client";
import { ItemEditor } from "@/admin/ItemEditor";

export default function Page() {
  return <ItemEditor kind="post" base="/admin/blog" />;
}

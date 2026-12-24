"use client";
import { ItemList } from "@/admin/ItemList";

export default function Page() {
  return <ItemList kind="post" base="/admin/blog" />;
}

"use client";
import { ItemList } from "@/admin/ItemList";

export default function Page() {
  return <ItemList kind="project" base="/admin/projects" />;
}

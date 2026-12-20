"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowBackIcon } from "@/components/icons";

export type Category = { title: string; titlePhone?: string; count: string; href: string; image: string | undefined; name: string };

/** Portfolio category tile: 300px image (75% brightness, 16px radius) that zooms to 1.1 on hover. */
export function CategoryCard({ c, fromX, delay }: { c: Category; fromX: number; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0.001, x: fromX }}
      animate={{ opacity: 1, x: 0, transition: { type: "spring", stiffness: 400, damping: 100, delay } }}
      className="w-full self-start"
    >
      <Link href={c.href} data-name={c.name} className="group flex w-full flex-col items-center gap-2 no-underline">
        <div className="relative h-[200px] w-full overflow-hidden rounded-2xl tablet:h-[300px]">
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-2xl brightness-75"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300, damping: 100 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt={c.title} loading="lazy" className="block size-full object-cover object-center" />
          </motion.div>
        </div>
        <div className="flex h-[60px] w-full items-center justify-between">
          <p className="m-0 whitespace-pre font-glacial text-2xl uppercase leading-6 tracking-[-1px] text-white tablet:text-[32px] tablet:leading-10">{c.title}</p>
          <div className="flex h-full items-center gap-[10px]">
            <p className="m-0 whitespace-pre font-display text-[32px] font-medium leading-6 text-white tablet:leading-8">{c.count}</p>
            <ArrowBackIcon className="size-8 rotate-[135deg] text-sun tablet:size-10" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { categoryPhoto } from "@/lib/catalog/photos";
import { cn } from "@/lib/utils/cn";

type Item = { slug: string; name: string; countLabel: string };

/** Bento grid of photo cards; the first two tiles are large. */
export function CategoryGrid({ items }: { items: Item[] }) {
  return (
    <ul className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[180px] md:grid-cols-4 md:gap-4">
      {items.map((c, i) => (
        <li key={c.slug} className={cn(i < 2 && "md:row-span-2", i === 0 && "col-span-2", i === items.length - 1 && items.length % 2 === 0 && "col-span-2 md:col-span-1")}>
          <Link
            href={`/products?category=${c.slug}`}
            className="group relative flex h-full overflow-hidden rounded-3xl bg-bark-800 focus-visible:outline-offset-4"
          >
            <Image
              src={categoryPhoto(c.slug)}
              alt=""
              fill
              sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(40_33_27/0.82)_100%)]" />
            <span className="relative mt-auto flex w-full items-end justify-between gap-2 p-4 md:p-5">
              <span>
                <span className={cn("block font-semibold leading-tight text-white", i < 2 ? "text-lg md:text-2xl" : "text-[15px] md:text-base")}>{c.name}</span>
                <span className="mt-0.5 block text-xs text-white/75">{c.countLabel}</span>
              </span>
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur transition-colors group-hover:bg-sun-400 group-hover:text-bark-900">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

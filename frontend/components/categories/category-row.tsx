import type { Category } from "@/lib/types";

interface Props {
  categories: Category[];
}

import Link from "next/link";

export default function CategoryRow({ categories }: Props) {
  if (!categories?.length) return null;

  return (
    <div className="flex flex-wrap gap-3">
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/?category=${category.id}#catalog`}
          className="inline-flex min-h-10 items-center rounded-lg border border-[#d6dfd9] bg-[#f8faf8] px-3 text-sm font-medium text-slate-700 transition-colors hover:border-[#205a43] hover:text-[#205a43]"
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}

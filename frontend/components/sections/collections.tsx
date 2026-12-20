import type { Category } from "@/lib/types";
import Link from "next/link";

interface Props {
  categories: Category[];
}

export default function Collections({ categories }: Props) {
  if (!categories.length) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#17231e]">Shop by category</h2>
          <p className="mt-2 text-sm text-slate-600">Explore more of what you’re looking for.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.slice(0, 6).map((category) => (
          <Link
            key={category.id}
            href={`/?category=${category.id}#catalog`}
            className="group relative flex min-h-44 items-end overflow-hidden rounded-xl border border-[#e0e7e2] bg-[#e8eee8] p-5 transition-colors hover:border-[#bccdc1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205a43]"
          >
            {category.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={category.image_url}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            )}
            <div className={`absolute inset-0 ${category.image_url ? "bg-gradient-to-t from-[#13251d]/80 via-[#13251d]/10 to-transparent" : "bg-[radial-gradient(ellipse_at_85%_15%,rgba(32,90,67,0.10),transparent_45%)]"}`} />
            <div className={`relative space-y-1 ${category.image_url ? "text-white" : "text-[#17231e]"}`}>
              <h3 className="text-lg font-semibold">{category.name}</h3>
              <p className={`text-sm line-clamp-2 ${category.image_url ? "text-white/85" : "text-slate-600"}`}>{category.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

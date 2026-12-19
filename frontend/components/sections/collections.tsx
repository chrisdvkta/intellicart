import type { Category } from "@/lib/types";
import Link from "next/link";

interface Props {
  categories: Category[];
}

export default function Collections({ categories }: Props) {
  if (!categories.length) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-emerald-700">Shop by category</p>
          <h2 className="text-2xl font-semibold text-slate-900">Collections built for discovery</h2>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.slice(0, 6).map((category) => (
          <Link
            key={category.id}
            href={`/?category=${category.id}#catalog`}
            className="relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 p-5 shadow-lg transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-900/65 to-slate-900/35" />
            {category.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={category.image_url}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-30"
              />
            )}
            <div className="relative space-y-2">
              <span className="inline-flex rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-emerald-800">
                Browse category
              </span>
              <h3 className="text-xl font-semibold text-white">{category.name}</h3>
              <p className="text-sm text-white/90 line-clamp-2">{category.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

const perks = [
  { title: "Product recommendations", detail: "Find related products as you browse." },
  { title: "Secure checkout", detail: "Pay by card or choose cash on delivery." },
  { title: "Order updates", detail: "Follow your purchases from your account." },
];

export default function Perks() {
  return (
    <div className="grid divide-y divide-[#e0e7e2] rounded-2xl border border-[#e0e7e2] bg-white px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-2">
      {perks.map((perk) => (
        <div key={perk.title} className="px-2 py-4 sm:px-5 sm:py-5">
          <h3 className="text-sm font-semibold text-slate-900">{perk.title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{perk.detail}</p>
        </div>
      ))}
    </div>
  );
}

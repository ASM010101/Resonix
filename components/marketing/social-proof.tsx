const companies = [
  "Aether Health",
  "Seaside CRM",
  "Callio",
  "Loomline",
  "Northbay",
  "Harbor Bank",
];

export function SocialProof() {
  return (
    <section className="relative z-10 bg-[#f6efe5] border-y border-[#e5cfb8] font-instrument">
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-8 md:py-10 flex flex-wrap items-center gap-x-10 gap-y-4 text-[12.5px] text-[#7b533d]">
        <span className="uppercase tracking-widest text-[11px] text-[#a56c49] font-bold">
          Trusted by voice teams at
        </span>
        <div className="flex flex-wrap gap-x-9 gap-y-2 font-bold text-[#332118] uppercase tracking-wide">
          {companies.map((name, i) => (
            <span key={i} className="hover:text-black transition-colors cursor-default">
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

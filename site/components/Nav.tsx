import { NAV_LINKS } from '@/lib/content'

export default function Nav() {
  return (
    <nav
      aria-label="Principale"
      className="sticky top-0 z-[3] flex flex-wrap items-center justify-between gap-4 border-b border-line bg-[rgba(246,247,249,0.86)] px-[clamp(20px,5vw,64px)] py-[18px] text-sm backdrop-blur-[10px]"
    >
      <a
        href="#top"
        className="flex items-center gap-2.5 font-[family-name:var(--font-display)] font-semibold text-text hover:text-text"
      >
        <span
          aria-hidden="true"
          className="inline-flex size-8 items-center justify-center rounded-[7px] bg-ink font-bold text-white"
        >
          B<span className="text-accent-2">A</span>
        </span>
        Alessio Bernardini
      </a>
      <div className="flex flex-wrap gap-[22px]">
        {NAV_LINKS.map((l) => (
          <a key={l.href} href={l.href} className="text-body">
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  )
}

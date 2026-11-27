import { HERO } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'

export default function Hero() {
  return (
    <section
      id={HERO.id}
      data-shape={HERO.shape}
      className="flex min-h-[86vh] max-w-[620px] flex-col justify-center gap-6"
    >
      <Eyebrow>{HERO.eyebrow}</Eyebrow>
      <h1 className="m-0 font-[family-name:var(--font-display)] text-[clamp(40px,6vw,68px)] font-semibold leading-[1.05] tracking-[-0.02em] text-ink">
        {HERO.title}
      </h1>
      <p className="m-0 text-lg leading-[1.6] text-body">{HERO.text}</p>
      <div className="flex flex-wrap gap-3">
        <a
          href={HERO.primaryCta.href}
          className="rounded-[10px] bg-ink px-5 py-3 text-[15px] font-semibold text-white hover:text-white"
        >
          {HERO.primaryCta.label}
        </a>
        <a
          href={HERO.secondaryCta.href}
          className="rounded-[10px] border border-[#C9D3E0] px-5 py-3 text-[15px] font-semibold text-text hover:text-text"
        >
          {HERO.secondaryCta.label}
        </a>
      </div>
    </section>
  )
}

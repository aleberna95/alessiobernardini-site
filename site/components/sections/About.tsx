import { ABOUT } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'

export default function About() {
  return (
    <section
      id={ABOUT.id}
      data-shape={ABOUT.shape}
      className="flex min-h-[70vh] max-w-[620px] flex-col justify-center gap-5"
    >
      <Eyebrow>{ABOUT.eyebrow}</Eyebrow>
      <p className="m-0 text-xl leading-[1.6] text-text">{ABOUT.text}</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
        {ABOUT.stats.map((s) => (
          <div
            key={s.value}
            className="rounded-[14px] border border-line bg-white p-[18px]"
          >
            <b className="font-[family-name:var(--font-display)] text-[32px] text-ink">
              {s.value}
            </b>
            <br />
            <span className="text-sm text-muted">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

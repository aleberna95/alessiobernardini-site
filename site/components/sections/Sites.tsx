import { SITES as S } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'
import { CardLink } from '@/components/ui/Card'

export default function Sites() {
  return (
    <section
      id={S.id}
      data-shape={S.shape}
      className="flex min-h-[70vh] max-w-[620px] flex-col justify-center gap-5"
    >
      <div className="flex flex-col gap-2">
        <Eyebrow>{S.eyebrow}</Eyebrow>
        <h2 className="m-0 font-[family-name:var(--font-display)] text-4xl font-semibold text-ink">
          {S.title}
        </h2>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
        {S.items.map((s) => (
          <CardLink key={s.url} href={s.url} className="gap-2 rounded-[14px] p-[22px]">
            <span className="font-[family-name:var(--font-display)] text-lg font-semibold">
              {s.label} ↗
            </span>
            <span className="text-sm text-muted">{s.description}</span>
          </CardLink>
        ))}
      </div>
    </section>
  )
}

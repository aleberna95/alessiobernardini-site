import { PERSONAL_PROJECTS as P } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'
import Tag from '@/components/ui/Tag'
import { Card } from '@/components/ui/Card'
import ExternalLink from '@/components/ui/ExternalLink'

export default function PersonalProjects() {
  return (
    <section
      id={P.id}
      data-shape={P.shape}
      className="flex min-h-screen max-w-[620px] flex-col justify-center gap-5 py-14"
    >
      <div className="flex flex-col gap-2">
        <Eyebrow>{P.eyebrow}</Eyebrow>
        <h2 className="m-0 font-[family-name:var(--font-display)] text-4xl font-semibold text-ink">
          {P.title}
        </h2>
        <p className="m-0 text-base leading-[1.6] text-body">{P.intro}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        {P.items.map((p) => (
          <Card key={p.name} className="gap-2.5 rounded-[14px] p-5">
            <Tag>{p.tag}</Tag>
            <h3 className="m-0 font-[family-name:var(--font-display)] text-xl font-semibold">
              {p.name}
            </h3>
            <p className="m-0 text-sm leading-[1.55] text-body">{p.description}</p>
            <p className="mb-0 mt-auto font-[family-name:var(--font-mono)] text-[11px] text-faint">
              {p.stack}
            </p>
            {p.url ? (
              <ExternalLink href={p.url}>{p.urlLabel}</ExternalLink>
            ) : (
              <span className="text-sm font-semibold text-faint">Sito in arrivo</span>
            )}
          </Card>
        ))}
      </div>
      <p className="m-0 font-[family-name:var(--font-mono)] text-xs text-faint">
        {P.footnote}
      </p>
    </section>
  )
}

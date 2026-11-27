import { CLIENT_WORK as C } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'
import Tag from '@/components/ui/Tag'
import { Card } from '@/components/ui/Card'
import ExternalLink from '@/components/ui/ExternalLink'

export default function ClientWork() {
  return (
    <section
      id={C.id}
      data-shape={C.shape}
      className="flex min-h-[80vh] max-w-[620px] flex-col justify-center gap-5"
    >
      <div className="flex flex-col gap-2">
        <Eyebrow>{C.eyebrow}</Eyebrow>
        <h2 className="m-0 font-[family-name:var(--font-display)] text-4xl font-semibold text-ink">
          {C.title}
        </h2>
      </div>
      <Card className="gap-3 rounded-2xl p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="m-0 font-[family-name:var(--font-display)] text-2xl font-semibold">
            {C.card.name}
          </h3>
          <Tag>{C.card.tag}</Tag>
        </div>
        <p className="m-0 text-sm font-semibold text-muted">{C.card.role}</p>
        <p className="m-0 text-[15px] leading-[1.6] text-body">
          {C.card.description}
        </p>
        <p className="m-0 font-[family-name:var(--font-mono)] text-[11px] text-faint">
          {C.card.stack}
        </p>
        <ExternalLink href={C.card.url}>{C.card.urlLabel}</ExternalLink>
      </Card>
    </section>
  )
}

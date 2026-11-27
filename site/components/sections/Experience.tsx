import { EXPERIENCE as E, type ExperienceItem } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'
import Tag from '@/components/ui/Tag'
import { Card } from '@/components/ui/Card'

function Period({ item }: { item: ExperienceItem }) {
  if (item.current) return <Tag variant="dark">{item.period}</Tag>
  return (
    <span className="font-[family-name:var(--font-mono)] text-[11px] text-faint">
      {item.period}
    </span>
  )
}

export default function Experience() {
  return (
    <section
      id={E.id}
      data-shape={E.shape}
      className="flex min-h-screen max-w-[620px] flex-col justify-center gap-5 py-14"
    >
      <div className="flex flex-col gap-2">
        <Eyebrow>{E.eyebrow}</Eyebrow>
        <h2 className="m-0 font-[family-name:var(--font-display)] text-4xl font-semibold text-ink">
          {E.title}
        </h2>
      </div>
      <div className="flex flex-col gap-3 border-l-2 border-[#DCE4EF] pl-5">
        {E.items.map((item) => (
          <Card key={item.company} className="gap-2 rounded-[14px] p-[22px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="m-0 font-[family-name:var(--font-display)] text-xl font-semibold">
                {item.company}
              </h3>
              <Period item={item} />
            </div>
            {item.role && (
              <p className="m-0 text-sm font-semibold text-muted">{item.role}</p>
            )}
            <p className="m-0 text-[15px] leading-[1.6] text-body">
              {item.description}
            </p>
            {item.stack && (
              <p className="m-0 font-[family-name:var(--font-mono)] text-[11px] text-faint">
                {item.stack}
              </p>
            )}
          </Card>
        ))}
      </div>
    </section>
  )
}

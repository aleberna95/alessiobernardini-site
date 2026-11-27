'use client'

import posthog from 'posthog-js'

type Channel = 'email' | 'whatsapp' | 'linkedin'

interface ContactLinkProps {
  channel: Channel
  href: string
  external?: boolean
  tileClassName: string
  icon: React.ReactNode
  label: string
  value: string
  first?: boolean
}

export default function ContactLink({
  channel,
  href,
  external = false,
  tileClassName,
  icon,
  label,
  value,
  first = false,
}: ContactLinkProps) {
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
      onClick={() => posthog.capture('contact_click', { channel })}
      className={`flex items-center gap-4 px-5 py-[18px] text-text transition-colors duration-150 hover:bg-[#F9FAFC] hover:text-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${first ? '' : 'border-t border-line-soft'}`}
    >
      <span
        className={`flex size-11 flex-none items-center justify-center rounded-xl text-white ${tileClassName}`}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[13px] text-muted">{label}</span>
        <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-semibold">
          {value}
        </span>
      </span>
      <span aria-hidden="true" className="text-lg text-[#9AA7B6]">
        ›
      </span>
    </a>
  )
}

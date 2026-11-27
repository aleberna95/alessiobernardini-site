import type { ReactNode } from 'react'

const BASE =
  'flex flex-col border border-line bg-white transition-[transform,box-shadow,border-color] duration-200 ease-in-out hover:-translate-y-[3px] hover:border-[#C9D6EA] hover:shadow-[0_12px_32px_rgba(14,26,43,0.08)]'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className = '' }: CardProps) {
  return <article className={`${BASE} ${className}`}>{children}</article>
}

export function CardLink({
  children,
  className = '',
  href,
}: CardProps & { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={`${BASE} text-text ${className}`}
    >
      {children}
    </a>
  )
}

export default function Tag({
  children,
  variant = 'soft',
}: {
  children: React.ReactNode
  variant?: 'soft' | 'dark'
}) {
  const colors =
    variant === 'dark' ? 'bg-ink text-white' : 'bg-tag-bg text-link'
  return (
    <span
      className={`self-start rounded-md px-2 py-1 font-[family-name:var(--font-mono)] text-[11px] ${colors}`}
    >
      {children}
    </span>
  )
}

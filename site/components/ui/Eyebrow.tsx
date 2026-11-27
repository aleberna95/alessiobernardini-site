export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="m-0 font-[family-name:var(--font-mono)] text-[13px] text-accent">
      {children}
    </p>
  )
}

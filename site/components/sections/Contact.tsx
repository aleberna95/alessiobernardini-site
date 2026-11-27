import { CONTACT, CONTACT_SECTION as C, FOOTER } from '@/lib/content'
import Eyebrow from '@/components/ui/Eyebrow'
import ContactLink from '@/components/ContactLink'
import { LinkedInIcon, MailIcon, WhatsAppIcon } from '@/components/icons/BrandIcons'

export default function Contact() {
  const year = new Date().getFullYear()
  return (
    <section
      id={C.id}
      data-shape={C.shape}
      className="flex min-h-[86vh] max-w-[620px] flex-col justify-center gap-6"
    >
      <Eyebrow>{C.eyebrow}</Eyebrow>
      <h2 className="m-0 font-[family-name:var(--font-display)] text-[clamp(36px,5vw,56px)] font-semibold leading-[1.05] tracking-[-0.02em] text-ink">
        {C.title}
      </h2>
      <div className="overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_8px_28px_rgba(14,26,43,0.06)]">
        <ContactLink
          first
          channel="email"
          href={`mailto:${CONTACT.email}`}
          tileClassName="bg-ink"
          icon={<MailIcon />}
          label="Email"
          value={CONTACT.email}
        />
        <ContactLink
          channel="whatsapp"
          href={CONTACT.whatsappUrl}
          external
          tileClassName="bg-whatsapp"
          icon={<WhatsAppIcon />}
          label="WhatsApp"
          value="Scrivimi un messaggio"
        />
        <ContactLink
          channel="linkedin"
          href={CONTACT.linkedinUrl}
          external
          tileClassName="bg-linkedin"
          icon={<LinkedInIcon />}
          label="LinkedIn"
          value="Profilo professionale"
        />
      </div>
      <p className="mx-0 mb-0 mt-10 font-[family-name:var(--font-mono)] text-xs text-faint">
        © {year} {FOOTER.owner} · P.IVA {CONTACT.vat} ·{' '}
        <a href={FOOTER.privacyHref}>Privacy</a>
      </p>
    </section>
  )
}

import { CONTACT } from '@/lib/content'

export default function StructuredData() {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Alessio Bernardini",
    url: "https://alessiobernardini.dev",
    jobTitle: "Full Stack Developer",
    email: `mailto:${CONTACT.email}`,
    worksFor: { "@type": "Organization", name: "CambiaVerso" },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ascoli Piceno",
      addressCountry: "IT",
    },
    sameAs: [
      CONTACT.linkedinUrl,
      "https://github.com/alessiobernardini",
    ],
    knowsAbout: [
      "Full Stack Development",
      "Gestionali web",
      "Sviluppo app mobile",
      "Automazioni",
      "API REST",
      "Intelligenza Artificiale applicata",
      "Firebase",
      "Next.js",
      "TypeScript",
    ],
  };

  const service = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Alessio Bernardini — Sviluppo Software",
    url: "https://alessiobernardini.dev",
    image: "https://alessiobernardini.dev/og-image.png",
    areaServed: { "@type": "Country", name: "Italia" },
    vatID: `IT${CONTACT.vat}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }}
      />
    </>
  );
}

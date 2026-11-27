import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT } from "@/lib/content";

export const metadata: Metadata = {
  title: "Informativa privacy",
  description:
    "Informativa sul trattamento dei dati personali ai sensi degli artt. 13-14 del Regolamento (UE) 2016/679 (GDPR).",
  robots: { index: true, follow: true },
  alternates: {
    canonical: "/privacy/",
  },
};

const LAST_UPDATED = "27 novembre 2026";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-bg">
      <div className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
        <Link href="/" className="text-sm">
          ← Torna al sito
        </Link>

        <h1 className="mt-6 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Informativa sul trattamento dei dati personali
        </h1>
        <p className="mt-2 text-sm text-muted">
          Ultimo aggiornamento: {LAST_UPDATED}
        </p>

        <div className="mt-10 space-y-10 text-body [&_a:hover]:underline [&_h2]:mt-2 [&_h2]:font-[family-name:var(--font-display)] [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-ink [&_li]:leading-relaxed [&_p]:mt-3 [&_p]:leading-relaxed [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
          <section>
            <h2>1. Titolare del trattamento</h2>
            <p>
              Il Titolare del trattamento è <strong>Alessio Bernardini</strong>,
              libero professionista con P.IVA {CONTACT.vat}, con sede a Ascoli
              Piceno (AP), Italia. Per qualunque richiesta relativa al
              trattamento dei dati personali è possibile scrivere a{" "}
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
          </section>

          <section>
            <h2>2. Quali dati vengono trattati</h2>
            <p>
              Il sito non contiene moduli e non raccoglie dati forniti
              direttamente dai visitatori. Vengono trattati soltanto:
            </p>
            <ul>
              <li>
                <strong>Dati di navigazione anonimi</strong> — statistiche
                aggregate di utilizzo del sito (pagine visitate), raccolte con
                PostHog, ospitato nell&apos;Unione Europea, senza cookie e
                senza identificare il singolo visitatore.
              </li>
              <li>
                <strong>Log tecnici di hosting</strong> — come ogni servizio
                web, il fornitore di hosting registra dati tecnici di
                connessione (ad esempio indirizzo IP e richieste ricevute) per
                il funzionamento e la sicurezza del servizio.
              </li>
              <li>
                <strong>Messaggi inviati dall&apos;interessato</strong> — se
                si scrive via email, WhatsApp o LinkedIn, i dati comunicati
                vengono usati solo per rispondere.
              </li>
            </ul>
          </section>

          <section>
            <h2>3. Finalità e base giuridica</h2>
            <ul>
              <li>
                <strong>Statistiche di utilizzo del sito</strong> — base
                giuridica: legittimo interesse del Titolare (art. 6.1.f GDPR),
                con trattamento minimizzato: nessun cookie, nessuna
                profilazione individuale.
              </li>
              <li>
                <strong>Funzionamento e sicurezza del sito</strong> — base
                giuridica: legittimo interesse (art. 6.1.f GDPR).
              </li>
              <li>
                <strong>Rispondere ai messaggi ricevuti</strong> — base
                giuridica: richiesta dell&apos;interessato e misure
                precontrattuali (art. 6.1.b GDPR).
              </li>
            </ul>
          </section>

          <section>
            <h2>4. Fornitori e link esterni</h2>
            <ul>
              <li>
                <strong>Firebase Hosting (Google)</strong> — ospita il sito e
                registra log tecnici.
              </li>
              <li>
                <strong>PostHog (infrastruttura europea)</strong> — statistiche
                anonime di utilizzo, senza cookie.
              </li>
              <li>
                <strong>Font</strong> — i caratteri tipografici sono ospitati
                sul sito stesso: nessuna chiamata a servizi di terzi per
                caricarli.
              </li>
              <li>
                <strong>Link esterni</strong> — i collegamenti a WhatsApp,
                LinkedIn e agli altri siti citati portano a servizi di terzi,
                che trattano i dati secondo la propria informativa.
              </li>
            </ul>
            <p>I dati non vengono in alcun caso venduti a terzi.</p>
          </section>

          <section>
            <h2>5. Per quanto tempo vengono conservati i dati</h2>
            <p>
              Le statistiche sono aggregate e anonime. I messaggi ricevuti
              vengono conservati per il tempo necessario a gestire la
              richiesta e, se si instaura un rapporto professionale, per la
              durata dello stesso e per i termini di legge successivi. I log
              tecnici sono conservati dal fornitore di hosting secondo le sue
              politiche.
            </p>
          </section>

          <section>
            <h2>6. Diritti dell&apos;interessato</h2>
            <p>
              In qualsiasi momento è possibile esercitare i diritti previsti
              dagli artt. 15-22 GDPR: accesso, rettifica, cancellazione,
              limitazione del trattamento, portabilità dei dati e
              opposizione. Per farlo basta scrivere a{" "}
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
            <p>
              Resta inoltre il diritto di proporre reclamo all&apos;Autorità
              Garante per la protezione dei dati personali (
              <a
                href="https://www.garanteprivacy.it"
                target="_blank"
                rel="noopener noreferrer"
              >
                www.garanteprivacy.it
              </a>
              ).
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

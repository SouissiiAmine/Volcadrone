import type { Metadata } from "next";
import { site } from "../../lib/site";

export const metadata: Metadata = {
  title: "Mentions légales et confidentialité",
  description: "Mentions légales, hébergement et politique de confidentialité du site Volcadrone Auvergne.",
  alternates: { canonical: "/mentions-legales" },
};

const L = site.legal;
const missing = Object.entries(L).filter(([, v]) => !v).map(([k]) => k);

function Block({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-8">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 grid gap-2 leading-relaxed text-mute">{children}</div>
    </section>
  );
}

export default function Legal() {
  return (
    <div className="wrap max-w-3xl pb-24 pt-32">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Mentions légales</h1>
      {process.env.NODE_ENV !== "production" && missing.length > 0 && (
        <p className="mt-6 rounded-xl border border-[#e5484d] p-4 text-sm">
          Visible en développement uniquement. Champs à compléter dans <code>src/lib/site.ts</code> : {missing.join(", ")}.
        </p>
      )}
      <div className="mt-10">
        <Block title="Éditeur du site">
          <p>{L.owner || site.name}{L.status && `, ${L.status}`}</p>
          {L.siret && <p>SIRET : {L.siret}</p>}
          <p>{L.address || `${site.city}, France`}</p>
          {L.director && <p>Directeur de la publication : {L.director}</p>}
          <p>Contact : <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a></p>
        </Block>
        {L.hostName && (
          <Block title="Hébergement">
            <p>{L.hostName}</p>
            {L.hostAddress && <p>{L.hostAddress}</p>}
          </Block>
        )}
        <Block title="Propriété intellectuelle">
          <p>Les textes, images, vidéos et logos de ce site sont la propriété de {site.name}, sauf mention contraire. Toute reproduction sans autorisation écrite préalable est interdite.</p>
        </Block>
        <Block id="donnees" title="Données personnelles">
          <p>Le formulaire de contact collecte votre nom, votre téléphone, le nom de votre entreprise, la formule et l&apos;estimation choisies et, si vous le souhaitez, un message, dans le seul but de vous recontacter. Base légale : votre consentement. Les messages sont transmis par e-mail via le prestataire Resend.</p>
          <p>La prise de rendez-vous est assurée par Calendly : les informations saisies dans le calendrier sont traitées par ce service.</p>
          <p>Ces données ne sont ni revendues ni utilisées à des fins publicitaires. Elles sont conservées au maximum trois ans après le dernier échange.</p>
          <p>Conformément au RGPD et à la loi Informatique et Libertés, vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement et d&apos;opposition. Pour l&apos;exercer, écrivez à <a className="underline underline-offset-4" href={`mailto:${site.email}`}>{site.email}</a>. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>
        </Block>
        <Block id="cookies" title="Cookies">
          {site.analytics.metaPixel || site.analytics.ga4 ? (
            <>
              <p>Avec votre accord uniquement, ce site utilise des cookies de mesure d&apos;audience (Google Analytics 4) et de mesure publicitaire (Meta Pixel) pour savoir quelles pages et quelles publicités vous ont amené ici. Aucun de ces cookies n&apos;est déposé si vous refusez.</p>
              <ul className="grid gap-2">
                <li><strong>_ga, _ga_*</strong> (Google Analytics 4) : distinguer les visiteurs et leurs visites, 13 mois.</li>
                <li><strong>_fbp</strong> (Meta) : relier une visite aux publicités Meta, 3 mois.</li>
                <li><strong>_fbc</strong> (Meta) : mémoriser le clic sur une publicité Meta, 3 mois.</li>
              </ul>
              <p>Les données sont traitées par Google Ireland Ltd et Meta Platforms Ireland Ltd, avec de possibles transferts vers les États-Unis encadrés par le Data Privacy Framework. Votre choix est conservé dans votre navigateur (13 mois si vous acceptez, 6 mois si vous refusez) et vous pouvez le modifier à tout moment avec le lien « Cookies » en bas de page.</p>
            </>
          ) : (
            <p>Ce site n&apos;utilise aucun cookie de mesure d&apos;audience ou publicitaire.</p>
          )}
          <p>Votre choix de thème clair ou sombre est mémorisé dans votre navigateur, sans cookie.</p>
        </Block>
        <Block title="Réglementation drone">
          <p>Les vols sont réalisés dans le respect de la réglementation européenne (AESA) et française (DGAC) applicable aux aéronefs sans équipage à bord.</p>
        </Block>
      </div>
    </div>
  );
}

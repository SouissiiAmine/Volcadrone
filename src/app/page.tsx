import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import ContactForm from "../components/ContactForm";
import Drone from "../components/Drone";
import Fx from "../components/Fx";
import { Compare, Coverage, Estimator } from "../components/Interactive";
import PhotoSlider from "../components/PhotoSlider";
import Rdv from "../components/Rdv";
import ReelCarousel from "../components/ReelCarousel";
import Showreel from "../components/Showreel";
import Tarifs from "../components/Tarifs";
import Terrain from "../components/Terrain";
import { puys } from "../lib/geo";
import { faq, fleet, proof, reels, sectors, services, site, steps } from "../lib/site";
import agriculture from "../media/agriculture.webp";
import automobile from "../media/automobile.webp";
import immobilier from "../media/immobilier.webp";
import industrie from "../media/industrie.webp";
import inspection from "../media/inspection.webp";
import institutions from "../media/institutions.webp";
import medias from "../media/medias.webp";
import nautisme from "../media/nautisme.webp";
import poster from "../media/poster.webp";
import sport from "../media/sport.webp";
import tourisme from "../media/tourisme.webp";

const photos: Record<(typeof sectors)[number]["key"], StaticImageData> = {
  commerces: medias, immobilier, tourisme, automobile, agriculture, industrie, institutions, sport, nautisme,
};
const servicePhotos = [medias, immobilier, automobile, inspection];

const included = [
  ["Script & scénario", "Écrits pour votre audience et la plateforme visée"],
  ["Tournage aérien et au sol", "Drone FPV intérieur et extérieur, caméra au sol"],
  ["Montage dynamique", "Sur DaVinci Resolve, étalonnage et musique"],
  ["Voix off & sous-titres", "Une vidéo qui se comprend même sans le son"],
  ["Calendrier de publication", "Pack et Abonnement"],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/icon.svg`,
      image: `${site.url}/og.jpg`,
      description: site.description,
      email: site.email,
      ...(site.phone ? { telephone: site.phone } : {}),
      priceRange: "690 € – 1 490 €",
      address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: site.region, addressCountry: "FR" },
      areaServed: [{ "@type": "AdministrativeArea", name: site.region }, { "@type": "Country", name: "France" }],
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
        { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "12:00" },
      ],
      sameAs: site.socials.map((s) => s.url),
    },
    { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ],
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const Down = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" /></svg>
);
const Marks = () => (<><i className="cm" /><i className="cm" /><i className="cm" /><i className="cm" /></>);

function Sec({ n, label, title, accent, text }: { n: string; label: string; title: string; accent?: string; text?: React.ReactNode }) {
  return (
    <header className="mb-12 sm:mb-16">
      <div className="mono flex items-center gap-4 border-t border-line2 pt-3 text-mute">
        <span className="text-accent">§ {n}</span><span>{label}</span>
        <span className="grow" /><span className="hidden sm:inline">45°46′N · 3°05′E</span>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <h2 className="display reveal text-[clamp(3.2rem,9vw,8.5rem)]">
          {title}{accent && <> <span className="serif text-accent">{accent}</span></>}
        </h2>
        {text && <p className="reveal max-w-md text-lg leading-relaxed text-mute lg:justify-self-end">{text}</p>}
      </div>
    </header>
  );
}

// Bandeau d'appel entre deux sections clés (même rendez-vous que le haut de page)
function CtaBand() {
  return (
    <div className="wrap">
      <div className="flex flex-col gap-5 border-b border-dashed border-line2 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="serif text-4xl sm:text-5xl">Votre vidéo, livrée en 72 h.</p>
        <Rdv className="btn btn-solid shrink-0">On en parle <Arrow /></Rdv>
      </div>
    </div>
  );
}

function Drawing({ kind }: { kind: (typeof fleet)[number]["kind"] }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" as const };
  const layer = "absolute inset-0 size-full";
  if (kind === "post")
    return (
      <div className="explode relative mx-auto size-56">
        <svg viewBox="0 0 100 100" className={layer}><rect x="10" y="10" width="80" height="80" {...s} strokeDasharray="2 3" /></svg>
        <svg viewBox="0 0 100 100" className={layer}><rect x="18" y="22" width="64" height="40" {...s} /><path d="M18 70h64M18 76h40" {...s} /></svg>
        <svg viewBox="0 0 100 100" className={layer}><path d="M24 54l12-14 10 8 14-18 16 24" {...s} stroke="#5ceb0f" /></svg>
        <svg viewBox="0 0 100 100" className={layer}><circle cx="70" cy="30" r="5" {...s} /></svg>
      </div>
    );
  if (kind === "ground")
    return (
      <div className="explode relative mx-auto size-56">
        <svg viewBox="0 0 100 100" className={layer}><rect x="10" y="10" width="80" height="80" {...s} strokeDasharray="2 3" /></svg>
        <svg viewBox="0 0 100 100" className={layer}><path d="M46 88V56h8v32M38 88h24" {...s} strokeWidth={2} /></svg>
        <svg viewBox="0 0 100 100" className={layer}><path d="M30 56V30h40v26M30 30l-6 6M70 30l6 6" {...s} /></svg>
        <svg viewBox="0 0 100 100" className={layer}><rect x="38" y="34" width="24" height="16" {...s} /><circle cx="50" cy="42" r="5" {...s} stroke="#5ceb0f" /></svg>
      </div>
    );
  const whoop = kind === "whoop";
  return (
    <div className="explode relative mx-auto size-56">
      <svg viewBox="0 0 100 100" className={layer}><rect x="10" y="10" width="80" height="80" {...s} strokeDasharray="2 3" /></svg>
      <svg viewBox="0 0 100 100" className={layer}>
        <path d="M28 28L72 72M72 28L28 72" {...s} strokeWidth={2} />
        <rect x="40" y="40" width="20" height="20" {...s} />
      </svg>
      <svg viewBox="0 0 100 100" className={layer}>
        {[[28, 28], [72, 28], [28, 72], [72, 72]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={whoop ? 14 : 11} {...s} strokeDasharray={whoop ? undefined : "1 2"} strokeWidth={whoop ? 2 : 1.2} />)}
      </svg>
      <svg viewBox="0 0 100 100" className={layer}>
        <path d="M44 36h12v-6H44z" {...s} stroke="#5ceb0f" />
      </svg>
    </div>
  );
}

// Moins de 3 vidéos clients : la première dans le viseur ; sinon, carrousel
const carousel = reels.length >= 3;
const reel = reels[0];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Fx />

      {/* ---------- Hero : la carte devient territoire ---------- */}
      <section className="hero relative h-[200svh] sm:h-[260svh]" aria-label="Accueil">
        <div className="sticky top-0 h-svh overflow-hidden">
          <Terrain />
          {puys.marks.map((m) => (
            <div key={m.id} data-mark={m.id} aria-hidden="true" className="mark pointer-events-none">
              <div className="mono -translate-x-1/2 -translate-y-full whitespace-nowrap pb-1 text-center">
                <span className="bg-bg px-1">{m.label}{m.alt ? ` · ${m.alt} m` : ""}</span>
                <span className="mx-auto mt-1 block h-6 w-px bg-fg" />
                <span className={`mx-auto block size-2 rotate-45 ${m.id === "dome" ? "bg-brand" : "bg-fg"}`} />
              </div>
            </div>
          ))}
          <div className="hero-scrim" aria-hidden="true" />
          {/* Mobile : le drone du pied de page survole la carte, puis s'efface dès qu'on défile */}
          <div className="hero-drone absolute right-[5%] top-[12svh] z-10 w-28 sm:hidden">
            <Drone className="fade-in [--d:0.5s]" />
          </div>

          <div className="wrap pointer-events-none relative flex h-full flex-col justify-between pb-20 pt-20 sm:pb-8">
            <div className="mono flex justify-between gap-4 text-mute">
              <span>Carte 01 · Chaîne des Puys<br />Équidistance 20 m</span>
              <span data-tele className="fade-in hidden text-right sm:block" style={{ "--d": "0.3s" } as React.CSSProperties}>INCL 90° · CAP 351° · ÉCH 1:25 000</span>
            </div>

            <div className="hero-copy grid gap-6 sm:gap-8 lg:grid-cols-[1fr_24rem] lg:items-end">
              <div>
                <p className="mono fade-in mb-4 text-accent sm:mb-6" style={{ "--d": "0.1s" } as React.CSSProperties}>Pilote FPV certifié · {site.city}</p>
                <h1 className="display line-in text-[clamp(3.2rem,min(12.5vw,13svh),12rem)]">
                  <span><span style={{ "--i": 0 } as React.CSSProperties}>Vos vidéos</span></span>
                  <span><span style={{ "--i": 1 } as React.CSSProperties}>prêtes</span></span>
                  <span>
                    <span style={{ "--i": 2 } as React.CSSProperties} className="relative">
                      <span className="serif text-[0.9em] lowercase">à poster.</span>
                      <svg className="scribble absolute -inset-x-[4%] -bottom-[6%] h-[30%] w-[108%] text-brand" viewBox="0 0 300 30" preserveAspectRatio="none" fill="none" aria-hidden="true">
                        <path pathLength={1} d="M4 22C60 8 140 6 296 14M20 27c80-8 170-10 260-6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                      </svg>
                    </span>
                  </span>
                </h1>
              </div>
              <div className="fade-in pointer-events-auto" style={{ "--d": "0.7s" } as React.CSSProperties}>
                <p className="hidden text-lg leading-relaxed sm:block">Script, tournage FPV intérieur et extérieur, montage, voix off et sous-titres. Vous recevez des vidéos verticales prêtes à publier.</p>
                <div className="grid gap-2 sm:mt-6">
                  <Rdv className="btn btn-solid">On en parle maintenant <Arrow /></Rdv>
                  <Link href="/#tarifs" className="btn border-brand bg-bg text-accent">Voir les tarifs <Down /></Link>
                </div>
                <p className="mt-3 text-sm font-medium leading-relaxed text-fg sm:mt-4">À partir de 690 € HT · Livré sous 72 h · 40 km gratuits autour de Clermont</p>
              </div>
              <ul className="fade-in grid grid-cols-4 gap-3 border-t border-line2 pt-3 sm:gap-6 sm:pt-5 lg:col-span-2" style={{ "--d": "0.9s" } as React.CSSProperties}>
                {proof.map((p) => (
                  <li key={p.label}>
                    <p className="display text-xl text-accent sm:text-4xl">{p.value}</p>
                    <p className="mono mt-1 text-[9px] text-mute sm:text-[11px]">{p.label}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hero-after absolute inset-x-0 bottom-10 sm:bottom-14">
              <div className="wrap">
                <p className="display text-[clamp(3rem,10vw,9rem)]">La carte <span className="serif text-accent">devient</span><br />territoire.</p>
                <p className="mono mt-4 max-w-md text-mute">Relief réel de la Chaîne des Puys, Patrimoine mondial de l&apos;UNESCO, notre terrain de jeu quotidien.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 01 Services ---------- */}
      <section id="services" className="wrap py-24 sm:py-36">
        <Sec n="01" label="Services" title="Vous n'avez" accent="rien à faire." text="Mettre en avant les entreprises locales avec de la vraie vidéo. Script, tournage, montage, voix off, sous-titres et calendrier de publication : nous nous occupons de tout, vous publiez." />
        <ol className="border-b border-line2">
          {services.map((s, i) => (
            <li key={s.title} data-follow className="svc relative grid gap-3 border-t border-line2 py-8 sm:grid-cols-[5rem_1.3fr_1fr] sm:gap-8 sm:py-10">
              <span className="mono text-accent">0{i + 1}</span>
              <div className="svc-t">
                <h3 className="display text-[clamp(2.4rem,5vw,4.5rem)]">{s.title}</h3>
                <p className="mono mt-3 text-mute">{s.target}</p>
              </div>
              <p className="max-w-md leading-relaxed text-mute sm:self-end">{s.text}</p>
              <div className="peek overflow-hidden shadow-2xl" aria-hidden="true">
                <Image src={servicePhotos[i]} alt="" fill sizes="(hover: none) 100vw, 288px" className="object-cover" />
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- 02 Format vertical (vidéos clients) ---------- */}
      <section id="showreel" className="pb-24 sm:pb-36">
        <div className="wrap">
          <Sec n="02" label="Format vertical" title="Format" accent="vertical." text="Pensées pour le pouce : des vidéos 9:16 qui captent l'attention dès la première seconde, du drone FPV aux plans au sol." />
          {carousel && <div className="mb-16"><ReelCarousel reels={reels} /></div>}
          <div className={`grid items-center gap-12 ${carousel ? "" : "lg:grid-cols-[24rem_1fr] lg:gap-20"}`}>
            {!carousel && (
              <div className="mx-auto w-full max-w-[22rem] lg:max-w-none">
                <div className="crop p-3"><Marks />
                  {reel ? <Showreel src={reel.src} poster={reel.poster} label={`${reel.sector}, ${reel.place}`} /> : <Showreel poster={poster} />}
                </div>
                {reel && <p className="mono mt-3 text-center"><span className="text-accent">{reel.sector}</span><span className="text-mute"> · {reel.place}{reel.result && ` · ${reel.result}`}</span></p>}
              </div>
            )}
            <div>
              <p className="mono text-accent">Inclus dans chaque vidéo</p>
              <ul className="mt-6 border-b border-line2">
                {included.map(([k, v], i) => (
                  <li key={k} className="reveal grid grid-cols-[3rem_1fr] gap-4 border-t border-line2 py-5">
                    <span className="mono text-accent">0{i + 1}</span>
                    <div><p className="text-xl font-semibold sm:text-2xl">{k}</p><p className="mt-1 text-mute">{v}</p></div>
                  </li>
                ))}
              </ul>
              <p className="mono mt-6 text-mute">Instagram · TikTok · YouTube Shorts · Facebook · LinkedIn</p>
              <Link href="/#tarifs" className="btn btn-solid mt-8 sm:w-max">Voir les tarifs <Down /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 03 Tarifs + simulateur ---------- */}
      <Tarifs n="03" estimator={<Estimator />} />

      {/* ---------- 04 Méthode : plan de vol ---------- */}
      <section id="methode" className="border-y border-line bg-bg2 pb-16 pt-24 sm:pb-20 sm:pt-36">
        <div className="wrap">
          <Sec n="04" label="Méthode" title="Plan de" accent="vol." text="De l'idée à la livraison, une seule personne vous accompagne : pas d'intermédiaire, pas de surprise." />
          <div className="relative">
            <svg className="absolute inset-x-0 top-6 hidden h-24 w-full md:block" viewBox="0 0 1000 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path className="wp-line" pathLength={1} d="M10 50C150 0 250 100 340 50S560 0 670 50 880 100 990 50" stroke="#5ceb0f" strokeWidth="2" strokeDasharray="1" vectorEffect="non-scaling-stroke" />
            </svg>
            <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
              {steps.map((s, i) => (
                <li key={s.title} className="reveal">
                  <span className="grid size-14 place-items-center border border-fg bg-bg2 font-mono text-sm">WP{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="display mt-6 text-5xl">{s.title}</h3>
                  <p className="mt-3 leading-relaxed text-mute">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="mt-16 sm:mt-24"><CtaBand /></div>
      </section>

      {/* ---------- 05 Zone ---------- */}
      <section id="zone" className="wrap overflow-x-clip py-24 sm:py-36">
        <Sec n="05" label="Zone d'intervention" title="Toute l'Auvergne," accent="et au-delà." text="Déplacement gratuit dans un rayon de 40 km autour de Clermont-Ferrand. De 40 à 80 km : +40 €. De 80 à 120 km : +80 €. Au-delà, partout en France, sur devis." />
        <Coverage />
      </section>

      {/* ---------- 06 FAQ ---------- */}
      <section id="faq" className="wrap pb-24 sm:pb-36">
        <Sec n="06" label="FAQ" title="Questions" accent="fréquentes." />
        <div className="border-b border-line2">
          {faq.map((f, i) => (
            <details key={f.q} className="group border-t border-line2">
              <summary className="grid min-h-20 grid-cols-[3rem_1fr_auto] items-center gap-4 py-5">
                <span className="mono text-accent">Q{i + 1}</span>
                <span className="text-xl font-medium sm:text-3xl">{f.q}</span>
                <svg viewBox="0 0 24 24" className="chev size-6 transition-transform" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>
              </summary>
              <p className="serif max-w-3xl pb-8 pl-16 text-2xl leading-snug text-mute sm:text-3xl">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ---------- 07 Contact ---------- */}
      <section id="contact" className="border-t border-line bg-bg2 py-24 sm:py-36">
        <div className="wrap">
          <Sec n="07" label="Contact" title="Parlons de votre" accent="prochain vol." />
          <div className="grid gap-14 lg:grid-cols-[1fr_1.6fr]">
            <dl className="grid content-start gap-6">
              <div><dt className="mono text-mute">Rendez-vous</dt><dd><Rdv className="btn btn-solid mt-2">Réserver un appel de 30 min <Arrow /></Rdv></dd></div>
              <div><dt className="mono text-mute">Réponse</dt><dd className="text-2xl">Rappel sous 24 h ouvrées</dd></div>
              {site.phone && <div><dt className="mono text-mute">Téléphone</dt><dd><a href={`tel:${site.phone}`} className="inline-flex min-h-11 items-center text-2xl underline underline-offset-4 hover:text-accent">{site.phone}</a></dd></div>}
              <div><dt className="mono text-mute">E-mail</dt><dd><a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center text-xl underline decoration-1 underline-offset-4 hover:text-accent">{site.email}</a></dd></div>
              <div><dt className="mono text-mute">Horaires</dt><dd className="text-lg">{site.hours}</dd></div>
            </dl>
            <div id="contact-form" className="crop border border-line2 p-6 sm:p-10"><Marks /><ContactForm /></div>
          </div>
        </div>
      </section>

      {/* ---------- 08 Coulisses ---------- */}
      <section id="coulisses" className="wrap overflow-x-clip py-24 sm:py-36">
        <Sec n="08" label="Coulisses" title="Les" accent="coulisses." text="Matériel, préparation, sécurité, montage : tout ce qui se passe avant que la vidéo arrive sur votre téléphone." />
        <PhotoSlider />
      </section>

      <section id="etalonnage" className="wrap pb-24 sm:pb-36">
        <Sec n="08.1" label="Avant / après" title="Le brut," accent="puis le fini." text="Nous filmons en profil plat pour garder toute l'information de l'image, puis l'étalonnage révèle couleurs et contrastes. Glissez pour comparer." />
        <div className="crop"><Marks /><Compare src={inspection} alt="Vue aérienne zénithale d'un bâtiment en automne, image étalonnée" /></div>
        <p className="mono mt-3 text-mute">Démonstration : le profil plat est simulé à partir de l&apos;image finale.</p>
      </section>

      <section id="secteurs" className="sheet py-24 sm:py-36">
        <div className="wrap [--line2:rgb(236_232_222/0.32)] [--mute:#9c9588] [--accent:#5ceb0f]">
          <Sec n="08.2" label="Secteurs" title="Planche" accent="contact." text={<>Du commerce de quartier au nautisme, chaque métier a son angle. <span className="hover-only">Survolez une image</span><span className="touch-only">Faites défiler les images</span> pour les entourer au crayon gras.</>} />
        </div>
        <div className="sprockets" aria-hidden="true" />
        <ul className="snapx wrap flex snap-x snap-mandatory gap-3 overflow-x-auto py-3 md:grid md:grid-cols-3 md:overflow-visible">
          {sectors.map((s, i) => (
            <li key={s.key} className="frame w-[80%] shrink-0 snap-center md:w-auto">
              <article className="relative">
                <div className="relative aspect-[3/2] overflow-hidden">
                  <Image src={photos[s.key]} alt={`${s.title} : prise de vue aérienne`} fill placeholder="blur" sizes="(min-width: 1472px) 450px, (min-width: 768px) 31vw, 80vw" className="object-cover" />
                </div>
                <svg className="circle pointer-events-none absolute -inset-3 size-[calc(100%+1.5rem)] text-signal" viewBox="0 0 100 66" preserveAspectRatio="none" fill="none" aria-hidden="true">
                  <path pathLength={1} d="M50 4C80 3 97 14 96 33S78 63 48 62 3 52 4 32 24 4 56 6" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
                </svg>
                <div className="mono mt-2 flex justify-between gap-3 text-[#9c9588]">
                  <span className="text-brand">{String(i + 1).padStart(2, "0")}A ▸</span>
                  <span>VOLCADRONE 400</span>
                </div>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="text-sm text-[#9c9588]">{s.text}</p>
              </article>
            </li>
          ))}
        </ul>
        <div className="sprockets" aria-hidden="true" />
      </section>

      <section id="materiel" className="wrap py-24 sm:py-36">
        <Sec n="08.3" label="Matériel" title="Vue" accent="éclatée." text={<><span className="hover-only">Survolez un équipement</span><span className="touch-only">Faites glisser les équipements</span> pour les démonter. Des drones assemblés par nos soins, pas des kits du commerce : chaque machine est adaptée au tournage, de la visite d&apos;intérieur à la poursuite de voiture.</>} />
        <ul className="snapx -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:gap-0 xl:grid-cols-4 md:overflow-visible md:border-l md:border-t md:border-line2 md:px-0 md:pb-0">
          {fleet.map((f, i) => (
            <li key={f.name} tabIndex={0} className="kit w-[86%] shrink-0 snap-center border border-line2 p-6 outline-none sm:w-[60%] sm:p-8 md:w-auto md:border-l-0 md:border-t-0">
              <div className="mono flex justify-between text-mute"><span>Fig. {i + 1}</span><span>{f.role}</span></div>
              {f.photo
                ? <div className="relative my-6 aspect-square overflow-hidden"><Image src={f.photo} alt={f.name} fill sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 86vw" className="object-cover" /></div>
                : <div className="py-10 [perspective:900px]"><Drawing kind={f.kind} /></div>}
              <h3 className="display text-4xl">{f.name}</h3>
              <dl className="mt-5 grid gap-2 border-t border-line pt-4 text-sm">
                {f.specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3"><dt className="mono text-mute">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>

    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import { getGardenServicesData } from "@/modules/garden-services/actions";
import { LeadForm } from "@/components/store/LeadForm";
import { FadeIn } from "@/components/store/FadeIn";

export const metadata: Metadata = {
  title: "Garden Services",
  description:
    "Book FaridSeeds gardening services — vertical gardens, corporate plant rentals, and indoor styling in Mumbai, Pune & Bangalore.",
};

const processSteps = [
  {
    n: "1",
    title: "Site Visit & Evaluation",
    body: "We assess lighting, drainage, water pressure, aesthetics, and more to understand your space.",
  },
  {
    n: "2",
    title: "Design & Planning",
    body: "Our experts create a customized plan aligned with your interiors or project scope.",
  },
  {
    n: "3",
    title: "Client Approval",
    body: "You review and approve the plan — we only move forward once you’re happy.",
  },
  {
    n: "4",
    title: "Installation & Ongoing Care",
    body: "We bring your garden to life and keep it thriving with our maintenance packages.",
  },
];

const howItWorks = [
  "Pick Your Service",
  "Get a Call from Our Team",
  "Schedule a Site Visit",
  "We Deliver & Maintain with Expertise",
];

export default async function GardenServicesPage() {
  const { services, cities, faqs, testimonials, clients, projects } =
    await getGardenServicesData();

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />

      <section className="relative min-h-[78vh] overflow-hidden">
        <Image
          src="https://picsum.photos/seed/fs-garden-hero/2000/1400"
          alt="Garden services"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/55 to-forest/25" />
        <div className="fs-container relative flex min-h-[78vh] flex-col justify-end pb-16 pt-28 text-mist">
          <FadeIn>
            <p className="fs-display text-5xl md:text-7xl">FaridSeeds</p>
            <h1 className="mt-3 max-w-2xl text-2xl text-sage md:text-3xl">
              Garden services that keep green spaces thriving year-round.
            </h1>
            <p className="mt-4 text-sm text-sage/90">
              Currently providing services in Mumbai, Pune & Bangalore.
            </p>
            <a
              href="#contact"
              className="mt-8 inline-block bg-highlight px-6 py-3 text-sm font-semibold text-forest"
            >
              Get a call back
            </a>
          </FadeIn>
        </div>
      </section>

      <section className="fs-container py-16">
        <FadeIn>
          <h2 className="fs-display text-3xl text-forest md:text-4xl">
            What are you looking for?
          </h2>
          <p className="mt-2 text-muted">
            End-to-end green solutions under one roof.
          </p>
        </FadeIn>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          {services.map((s, i) => (
            <FadeIn key={String(s._id)} delay={i * 0.08}>
              <article className="grid gap-4 border-b border-sand pb-8 sm:grid-cols-[140px_1fr]">
                <div className="relative aspect-square overflow-hidden bg-sand">
                  {s.imageUrl && (
                    <Image
                      src={s.imageUrl}
                      alt={s.title}
                      fill
                      className="object-cover"
                      sizes="140px"
                    />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-forest">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted">{s.description}</p>
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/80">
                    {s.bullets?.map((b: string) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
      </section>

      <section className="fs-grain py-14">
        <div className="fs-container">
          <h2 className="fs-display text-3xl text-forest">Why Choose FaridSeeds?</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            {[
              "100% Premium Quality & Service Standards.",
              "End-to-End Green Solutions Under One Roof.",
              "Timely Execution, Every Time.",
              "Guaranteed Maintenance & Plant Health.",
            ].map((t) => (
              <p key={t} className="border-l-2 border-moss pl-4 text-sm text-ink/80">
                {t}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="fs-container scroll-mt-24 py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="fs-display text-3xl text-forest md:text-4xl">
              Get in touch with us
            </h2>
            <p className="mt-3 text-muted">
              Choose our wide range of garden services for a perfectly manicured
              experience.
            </p>
            <p className="mt-6 text-sm text-muted">
              Reach us at +91 80870 87226 · Mon–Sat | 9:30 am – 6:30 pm
            </p>
          </div>
          <LeadForm
            cities={cities.map((c) => ({
              id: String(c._id),
              name: c.name,
            }))}
            services={services.map((s) => ({
              id: String(s._id),
              title: s.title,
            }))}
          />
        </div>
      </section>

      <section className="bg-forest py-16 text-mist">
        <div className="fs-container">
          <h2 className="fs-display text-3xl text-highlight">Our Process</h2>
          <p className="mt-2 text-sage">Greenifying your space made easy.</p>
          <div className="mt-10 grid gap-8 md:grid-cols-4">
            {processSteps.map((s) => (
              <div key={s.n}>
                <p className="fs-display text-4xl text-moss">{s.n}</p>
                <h3 className="mt-2 font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-sage">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="fs-container py-16">
        <h2 className="fs-display text-3xl text-forest">Our Esteemed Clients</h2>
        <div className="mt-8 flex flex-wrap gap-6">
          {clients.map((c) => (
            <span
              key={String(c._id)}
              className="border border-sand px-5 py-3 text-sm font-medium text-muted"
            >
              {c.name}
            </span>
          ))}
        </div>
      </section>

      <section className="fs-grain py-16">
        <div className="fs-container">
          <h2 className="fs-display text-3xl text-forest">Our Projects</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {projects.map((p) => (
              <article key={String(p._id)}>
                <div className="relative aspect-[4/3] overflow-hidden bg-sand">
                  <Image
                    src={p.imageUrl}
                    alt={p.title}
                    fill
                    className="object-cover"
                    sizes="33vw"
                  />
                </div>
                <h3 className="mt-3 font-semibold text-forest">{p.title}</h3>
                <p className="text-sm text-muted">
                  {p.location} — {p.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fs-container py-16">
        <h2 className="fs-display text-3xl text-forest">How it works?</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {howItWorks.map((step, i) => (
            <li key={step} className="border-t-2 border-moss pt-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-moss">
                Step {i + 1}
              </span>
              <p className="mt-2 font-medium">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-sand/60 py-16">
        <div className="fs-container">
          <h2 className="fs-display text-3xl text-forest">What our customers say</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote
                key={String(t._id)}
                className="border-l-2 border-leaf bg-cream p-5 text-sm leading-relaxed text-ink/80"
              >
                “{t.quote}”
                <footer className="mt-4 text-forest">
                  <strong>{t.author}</strong>
                  {(t.role || t.company) && (
                    <span className="block text-muted">
                      {[t.role, t.company].filter(Boolean).join(", ")}
                    </span>
                  )}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="fs-container py-16">
        <h2 className="fs-display text-3xl text-forest">
          More About FaridSeeds Garden Services
        </h2>
        <div className="mt-6 max-w-3xl space-y-4 text-muted leading-relaxed">
          <p>
            At FaridSeeds, our mission is simple — to make green living accessible
            and sustainable. Whether it’s a balcony garden in a Mumbai apartment,
            a corporate office in Bangalore, or a landscape in Pune, we bring the
            same dedication and expertise.
          </p>
          <ul className="list-disc space-y-2 pl-5">
            <li>We are growers first — nurturing plants before they reach your space.</li>
            <li>From soil health to pruning schedules, we handle the details.</li>
            <li>Trusted across residential, corporate, hospitality, and public projects.</li>
          </ul>
        </div>
      </section>

      <section className="fs-container pb-20">
        <h2 className="fs-display text-3xl text-forest">FAQs</h2>
        <div className="mt-8 divide-y divide-sand">
          {faqs.map((f) => (
            <details key={String(f._id)} className="group py-4">
              <summary className="cursor-pointer list-none font-medium text-forest">
                <span className="flex items-center justify-between gap-4">
                  {f.question}
                  <span className="text-moss transition group-open:rotate-45">+</span>
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

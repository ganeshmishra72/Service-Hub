import InfoPageShell from "@/components/User/InfoPageShell";

export default function CareersPage() {
  return (
    <InfoPageShell
      eyebrow="Careers"
      title="Build trusted local home-service technology"
      subtitle="We are an engineering-first team combining Spring Boot microservices, computer vision, and modern Next.js interfaces."
      ctaHref="/contact"
      ctaLabel="Get in Touch"
    >
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-[#14201A] dark:text-white">
          Engineering & Operations
        </h2>
        <p>
          Whether you work in distributed Java backends, React & TypeScript product design, or
          applied computer vision, ServiceHub values clear engineering, strong ownership, and
          dependable user workflows.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-xl font-semibold text-[#14201A] dark:text-white">
          Open Areas of Interest
        </h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Full-Stack TypeScript & Next.js Engineering</li>
          <li>Java Spring Boot Microservices & Distributed Systems</li>
          <li>Provider Operations & Quality Assurance</li>
        </ul>
      </section>
    </InfoPageShell>
  );
}

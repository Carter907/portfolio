import Head from "next/head";
import Link from "next/link";
import { GrProjects } from "react-icons/gr";
import { LuFileText } from "react-icons/lu";

const NAV_CARDS = [
  {
    href: "/resume",
    title: "Resume",
    description:
      "View or download my latest resume for my current experience, education, and technical skills.",
    icon: LuFileText,
  },
  {
    href: "/showcase",
    title: "Showcase",
    description:
      "Explore my pinned repositories and recent software projects synced directly from GitHub.",
    icon: GrProjects,
  },
];

export default function HomePage() {
  return (
    <>
      <Head>
        <title key="title">Carter Speerschneider — Portfolio</title>
        <meta
          key="description"
          name="description"
          content="Carter Speerschneider — Software engineer building web applications, backend systems, and developer tools."
        />
      </Head>
      <div className="flex flex-col gap-16 w-full">
        {/* Hero Section */}
        <section className="flex flex-col gap-5 items-start">
          <p className="text-xs font-mono uppercase tracking-wider text-accent">
            Software Engineer
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">
            Hi, I&#39;m Carter.
          </h1>
          <p className="text-lg text-ink-muted max-w-2xl leading-relaxed">
            I&#39;m a software engineer who builds web applications, backend
            systems, and developer tools. Browse my work on GitHub or check out
            my resume for my latest background and skills.
          </p>
          <div className="flex flex-wrap gap-3 mt-2">
            <Link
              href="/contact-me"
              className="px-5 py-2.5 rounded-lg bg-ink text-canvas hover:bg-accent transition-colors text-sm font-medium"
            >
              Get in Touch
            </Link>
            <Link
              href="/showcase"
              className="px-5 py-2.5 rounded-lg border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent transition-colors text-sm font-medium"
            >
              View Work
            </Link>
            <Link
              href="/resume"
              className="px-5 py-2.5 rounded-lg border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent transition-colors text-sm font-medium"
            >
              Resume
            </Link>
          </div>
        </section>

        {/* Navigation Cards */}
        <section className="grid md:grid-cols-2 gap-6 w-full">
          {NAV_CARDS.map(({ href, title, description, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group p-6 bg-surface border border-line hover:border-line-strong rounded-lg transition-colors"
            >
              <div className="flex items-center gap-3.5 mb-3">
                <div className="p-2.5 bg-surface-muted border border-line rounded-md text-ink-muted group-hover:text-accent transition-colors">
                  <Icon className="text-xl" />
                </div>
                <h2 className="text-xl font-semibold text-ink group-hover:text-accent transition-colors">
                  {title}
                </h2>
              </div>
              <p className="text-sm text-ink-muted leading-relaxed">
                {description}
              </p>
            </Link>
          ))}
        </section>
      </div>
    </>
  );
}

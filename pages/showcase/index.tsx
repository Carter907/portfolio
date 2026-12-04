import { useEffect, useState } from "react";
import Head from "next/head";
import { LuExternalLink } from "react-icons/lu";
import { getPinnedRepos, type Repo } from "@/lib/repos";
import Repository from "@/components/Repository";
import type { InferGetStaticPropsType } from "next";

const GITHUB_PROFILE_URL = "https://github.com/Carter907";

export default function ShowcasePage({
  allRepos,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  const [repos, setRepos] = useState<Repo[]>(allRepos);
  const [isLoading, setIsLoading] = useState(allRepos.length === 0);

  useEffect(() => {
    const controller = new AbortController();

    async function refreshRepos() {
      try {
        const response = await fetch("/api/repos", {
          signal: controller.signal,
        });
        if (!response.ok) return;

        const data: unknown = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setRepos(data as Repo[]);
        }
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          console.error("Failed to refresh repositories:", error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    refreshRepos();
    return () => controller.abort();
  }, []);

  return (
    <>
      <Head>
        <title key="title">Showcase — Carter Speerschneider</title>
        <meta
          key="description"
          name="description"
          content="Pinned GitHub repositories and selected software projects by Carter Speerschneider."
        />
      </Head>
      <div className="flex flex-col gap-12 w-full">
        <section className="flex flex-col gap-4 items-start">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">
            Showcase
          </h1>
          <p className="text-lg text-ink-muted max-w-2xl leading-relaxed">
            Selected projects and pinned repositories synced directly from
            GitHub.
          </p>
        </section>

        <section className="flex flex-col gap-5 w-full">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
              Pinned on GitHub
            </h2>
            <a
              href={GITHUB_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted hover:text-accent transition-colors"
            >
              View GitHub <LuExternalLink size={13} />
            </a>
          </div>

          {repos.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-5">
              {repos.map((repo) => (
                <Repository key={repo.name} repo={repo} />
              ))}
            </div>
          ) : isLoading ? (
            <div className="p-8 bg-surface border border-line rounded-lg text-center font-mono text-sm text-ink-subtle">
              Loading GitHub repositories...
            </div>
          ) : (
            <div className="p-8 bg-surface border border-line rounded-lg flex flex-col items-center text-center gap-3">
              <p className="text-sm text-ink-muted">
                Repositories are currently unavailable to load here.
              </p>
              <a
                href={GITHUB_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent transition-colors text-sm font-medium"
              >
                Browse on GitHub <LuExternalLink size={15} />
              </a>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export async function getStaticProps() {
  const allRepos = await getPinnedRepos();

  return {
    props: { allRepos },
  };
}

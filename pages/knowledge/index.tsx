import Head from "next/head";
import type { InferGetStaticPropsType } from "next";
import KnowledgeCard from "@/components/KnowledgeCard";
import { getKnowledgeGraphs } from "@/lib/knowledge";

export default function KnowledgePage({
  graphs,
}: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <>
      <Head>
        <title key="title">Knowledge — Carter Speerschneider</title>
        <meta
          key="description"
          name="description"
          content="Interactive Quest (qst) knowledge graphs and study notes by Carter Speerschneider."
        />
      </Head>
      <div className="flex flex-col gap-12 w-full">
        <section className="flex flex-col gap-4 items-start">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">
            Knowledge
          </h1>
          <p className="text-lg text-ink-muted max-w-2xl leading-relaxed">
            Interactive knowledge graphs built with{" "}
            <span className="font-mono text-ink">qst</span>—structured notes,
            concept hierarchies, and learning paths covering the topics
            I&#39;m studying and building with.
          </p>
        </section>

        <section className="flex flex-col gap-5 w-full">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xs font-mono uppercase tracking-wider text-ink-subtle">
              Published Graphs
            </h2>
            <span className="text-xs font-mono text-ink-subtle">
              {graphs.length} {graphs.length === 1 ? "graph" : "graphs"}
            </span>
          </div>

          {graphs.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-5">
              {graphs.map((graph) => (
                <KnowledgeCard key={graph.slug} graph={graph} />
              ))}
            </div>
          ) : (
            <div className="p-8 bg-surface border border-line rounded-lg flex flex-col items-center text-center gap-2">
              <p className="text-sm text-ink-muted">
                No knowledge graphs have been published yet.
              </p>
              {process.env.NODE_ENV === "development" ? (
                <p className="text-xs font-mono text-ink-subtle">
                  Run npm run sync:knowledge to compile and add local qst graphs.
                </p>
              ) : (
                <p className="text-xs text-ink-subtle">
                  Check back soon for interactive study notes and concept maps.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}

export async function getStaticProps() {
  const graphs = getKnowledgeGraphs();

  return {
    props: { graphs },
  };
}

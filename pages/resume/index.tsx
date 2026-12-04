import Head from "next/head";
import { LuDownload, LuExternalLink, LuFileText } from "react-icons/lu";

const RESUME_PATH = "/resume.pdf";
const RESUME_DOWNLOAD_FILENAME = "Carter_Speerschneider_Resume.pdf";

export default function ResumePage() {
  return (
    <>
      <Head>
        <title key="title">Resume — Carter Speerschneider</title>
        <meta
          key="description"
          name="description"
          content="View or download Carter Speerschneider's latest resume."
        />
      </Head>

      <div className="flex flex-col gap-10 w-full">
        {/* Header Section */}
        <section className="flex flex-col gap-4 items-start">
          <div className="w-full flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div className="flex flex-col gap-3">
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-ink leading-tight">
                Resume
              </h1>
              <p className="text-lg text-ink-muted max-w-2xl leading-relaxed">
                My current background, experience, and technical skills in one
                place.
              </p>
            </div>

            <div className="hidden md:flex flex-wrap gap-3 shrink-0">
              <a
                href={RESUME_PATH}
                download={RESUME_DOWNLOAD_FILENAME}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ink text-canvas hover:bg-accent transition-colors text-sm font-medium"
              >
                <LuDownload size={16} />
                Download PDF
              </a>
              <a
                href={RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent transition-colors text-sm font-medium"
              >
                <LuExternalLink size={16} />
                Open in New Tab
              </a>
            </div>
          </div>
        </section>

        {/* Mobile Download / Open Card */}
        <section className="md:hidden w-full">
          <div className="p-6 bg-surface border border-line rounded-lg flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-surface-muted border border-line rounded-md text-accent">
                <LuFileText className="text-xl" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Resume (PDF)
                </h2>
                <p className="text-xs font-mono text-ink-subtle">
                  {RESUME_DOWNLOAD_FILENAME}
                </p>
              </div>
            </div>

            <p className="text-sm text-ink-muted leading-relaxed">
              Download a copy or open the PDF directly in your mobile viewer for
              the best reading experience.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={RESUME_PATH}
                download={RESUME_DOWNLOAD_FILENAME}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-ink text-canvas hover:bg-accent transition-colors text-sm font-medium"
              >
                <LuDownload size={16} />
                Download PDF
              </a>
              <a
                href={RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent transition-colors text-sm font-medium"
              >
                <LuExternalLink size={16} />
                Open in New Tab
              </a>
            </div>
          </div>
        </section>

        {/* Desktop Embedded PDF Viewer */}
        <section className="hidden md:block w-full">
          <div className="w-full rounded-lg border border-line bg-surface overflow-hidden">
            <object
              data={RESUME_PATH}
              type="application/pdf"
              aria-label="Carter Speerschneider Resume"
              className="w-full h-[80vh] min-h-[720px] block"
            >
              <div className="p-10 flex flex-col items-center text-center gap-4">
                <div className="p-3 bg-surface-muted border border-line rounded-md text-accent">
                  <LuFileText className="text-2xl" />
                </div>
                <p className="text-sm text-ink-muted max-w-md leading-relaxed">
                  Your browser couldn&#39;t display the embedded PDF preview.
                  Use the buttons below to view or download the file directly.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href={RESUME_PATH}
                    download={RESUME_DOWNLOAD_FILENAME}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ink text-canvas hover:bg-accent transition-colors text-sm font-medium"
                  >
                    <LuDownload size={16} />
                    Download PDF
                  </a>
                  <a
                    href={RESUME_PATH}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-line-strong bg-surface text-ink hover:border-accent hover:text-accent transition-colors text-sm font-medium"
                  >
                    <LuExternalLink size={16} />
                    Open in New Tab
                  </a>
                </div>
              </div>
            </object>
          </div>
        </section>
      </div>
    </>
  );
}

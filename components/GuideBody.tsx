import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

/** Renders a guide's Markdown in the site's type styles. Server component. */
const components: Components = {
  h2: ({ children }) => (
    <h2 className="font-montserrat font-extrabold text-2xl sm:text-3xl text-text-primary mt-14 mb-5">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-montserrat font-bold text-xl text-text-primary mt-10 mb-3">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="font-inter text-text-secondary leading-relaxed mb-5">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-text-primary">{children}</strong>
  ),
  ul: ({ children, className }) => (
    <ul
      className={`${className?.includes("contains-task-list") ? "list-none" : "list-disc pl-6"} space-y-2 mb-6 font-inter text-text-secondary leading-relaxed marker:text-accent`}
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-3 mb-6 font-inter text-text-secondary leading-relaxed marker:text-accent marker:font-semibold">
      {children}
    </ol>
  ),
  code: ({ children }) => (
    <code className="font-mono text-text-primary bg-bg-card border border-border rounded px-1.5 py-0.5 text-sm">
      {children}
    </code>
  ),
  a: ({ href = "", children }) =>
    href.startsWith("/") ? (
      <Link href={href} className="text-accent hover:underline">
        {children}
      </Link>
    ) : (
      <a href={href} className="text-accent hover:underline" rel="noopener">
        {children}
      </a>
    ),
  // Focusable so a keyboard user can scroll a table that is wider than the phone.
  table: ({ children }) => (
    <div
      className="overflow-x-auto mb-8 rounded-xl border border-border"
      tabIndex={0}
      role="region"
      aria-label="Table"
    >
      <table className="w-full min-w-[34rem] text-left font-inter text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-bg-card">{children}</thead>,
  th: ({ children }) => (
    <th scope="col" className="px-4 py-3 font-semibold text-text-primary align-bottom">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 text-text-secondary border-t border-border align-top leading-relaxed">
      {children}
    </td>
  ),
  input: () => (
    <span
      aria-hidden="true"
      className="inline-block w-3.5 h-3.5 mr-2 align-[-2px] border border-text-secondary rounded-sm"
    />
  ),
};

export default function GuideBody({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {markdown}
    </ReactMarkdown>
  );
}

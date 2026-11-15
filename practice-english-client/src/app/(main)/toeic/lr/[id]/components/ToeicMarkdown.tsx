"use client";

import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface ToeicMarkdownProps {
  content: string;
  className?: string;
  inlineFirstParagraph?: boolean;
}

const markdownComponents: Components = {
  p: ({ children }) => <p className="leading-relaxed mb-1.5 last:mb-0">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => (
    <ul className="list-disc pl-4 space-y-1 my-1.5 last:mb-0">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-4 space-y-1 my-1.5 last:mb-0">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  code: ({ children, className }) => {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return (
        <code className="block p-2.5 rounded-lg bg-muted text-foreground font-mono text-[11px] overflow-x-auto my-1.5">
          {children}
        </code>
      );
    }
    return (
      <code className="px-1 py-0.5 rounded bg-muted text-foreground font-mono text-[0.9em]">
        {children}
      </code>
    );
  },
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-primary/40 pl-2.5 italic text-muted-foreground my-1.5">
      {children}
    </blockquote>
  ),
  h1: ({ children }) => (
    <p className="font-semibold text-foreground mt-2 mb-1">{children}</p>
  ),
  h2: ({ children }) => (
    <p className="font-semibold text-foreground mt-2 mb-1">{children}</p>
  ),
  h3: ({ children }) => (
    <p className="font-semibold text-foreground mt-1.5 mb-1">{children}</p>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary underline underline-offset-2 hover:opacity-80"
    >
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-2">
      <table className="w-full border-collapse text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-border/60 bg-muted/50 px-2 py-1 text-left font-semibold text-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-border/60 px-2 py-1 text-left">{children}</td>
  ),
};

export default function ToeicMarkdown({
  content,
  className,
  inlineFirstParagraph = false,
}: ToeicMarkdownProps) {
  return (
    <div
      className={cn(
        "text-inherit",
        inlineFirstParagraph && "inline [&>p:first-child]:inline",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    </div>
  );
}


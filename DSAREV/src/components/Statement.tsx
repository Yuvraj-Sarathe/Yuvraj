"use client";

import DOMPurify from "dompurify";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders a problem statement.
 * - `html`: sanitized LeetCode HTML
 * - `md`: user-provided markdown
 */
export function Statement({
  html,
  md,
  className,
}: {
  html?: string;
  md?: string;
  className?: string;
}) {
  if (html) {
    return (
      <div
        className={`statement ${className ?? ""}`}
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
      />
    );
  }
  if (md) {
    return (
      <div className={`statement ${className ?? ""}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{md}</ReactMarkdown>
      </div>
    );
  }
  return (
    <p className="text-sm text-faint italic">
      No statement yet — fetch from LeetCode or paste one.
    </p>
  );
}

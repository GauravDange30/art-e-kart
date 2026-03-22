import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";

function sanitizeExternalHref(href: string) {
  if (!href) return "#";
  if (/^https?:\/\//i.test(href) || href.startsWith("mailto:") || href.startsWith("tel:")) return href;
  return "#";
}

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mb-4 text-base leading-relaxed text-foreground">{children}</p>,
    h2: ({ children }) => (
      <h2 className="font-heading mb-3 mt-8 text-2xl text-primary first:mt-0">{children}</h2>
    ),
    h3: ({ children }) => <h3 className="font-heading mb-2 mt-6 text-xl text-primary">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-accent pl-4 italic text-muted-foreground">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mb-4 list-disc space-y-1 pl-5 text-foreground">{children}</ul>,
    number: ({ children }) => <ol className="mb-4 list-decimal space-y-1 pl-5 text-foreground">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => {
      const raw = typeof value?.href === "string" ? value.href.trim() : "";
      const safe = sanitizeExternalHref(raw);
      return (
        <a
          href={safe}
          className="text-primary underline-offset-4 hover:underline"
          rel="noopener noreferrer"
          target="_blank"
        >
          {children}
        </a>
      );
    },
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
  },
};

export function ProductPortableText({ value }: { value: PortableTextBlock[] }) {
  return (
    <div className="prose-custom max-w-none">
      <PortableText value={value} components={components} />
    </div>
  );
}

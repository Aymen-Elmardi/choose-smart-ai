import Link from "next/link";
import { ArrowRight, Receipt } from "lucide-react";

interface StatementCheckPromptProps {
  /** The question, in the article's terms ("Are these fees on your statement?"). */
  title: string;
  body?: string;
}

/** A box inside an article that sends readers to the statement check. */
const StatementCheckPrompt = ({
  title,
  body = "Upload it and we'll show your real all-in rate and what you could save each year. Takes about a minute.",
}: StatementCheckPromptProps) => (
  <div className="not-prose my-10 flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-primary/25 bg-primary/5 p-5 md:p-6">
    <Receipt className="hidden sm:block w-8 h-8 text-primary shrink-0" aria-hidden="true" />
    <div className="flex-1">
      <p className="text-foreground font-semibold">{title}</p>
      <p className="text-muted-foreground text-sm mt-1">{body}</p>
    </div>
    <Link
      href="/statement-review"
      data-placement="mid"
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground font-semibold h-11 px-5 shrink-0 [@media(hover:hover)]:hover:bg-primary/90"
    >
      Check my statement <ArrowRight className="w-4 h-4" />
    </Link>
  </div>
);

export default StatementCheckPrompt;

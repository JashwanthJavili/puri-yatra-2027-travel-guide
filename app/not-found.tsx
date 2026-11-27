import Link from "next/link";
import { dict, TELUGU_ENABLED } from "@/lib/i18n";

// one page for both languages (the server cannot tell which language a broken link was meant for)
export default function NotFound() {
  return (
    <div className="container content" style={{ textAlign: "center", padding: "4rem 1rem" }}>
      <h1>{dict.en.notFound.title}</h1>
      {TELUGU_ENABLED && <p lang="te">{dict.te.notFound.title}</p>}
      <p style={{ display: "flex", gap: "0.75rem", justifyContent: "center", flexWrap: "wrap" }}>
        <Link href="/" className="btn btn-primary">
          {dict.en.notFound.back}
        </Link>
        {TELUGU_ENABLED && (
          <Link href="/te/" className="btn btn-ghost" lang="te">
            {dict.te.notFound.back}
          </Link>
        )}
      </p>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="not-found">
        <h1>404</h1>
        <p className="lead">This page doesn&apos;t exist.</p>
        <p className="not-found-link">
          <Link className="mono-link" href="/">cd ~</Link>
        </p>
      </main>
    </>
  );
}

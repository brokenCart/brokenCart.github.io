import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";

export const metadata: Metadata = { title: "404" };

export default function NotFound() {
  return (
    <main>
      <Breadcrumb />
      <h1>404</h1>
      <p>
        This page doesn&apos;t exist. <Link href="/">Go to the home page</Link>
      </p>
    </main>
  );
}

import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SnakeGame from "@/components/SnakeGame";

export const metadata: Metadata = { title: "Snake" };

export default function SnakePage() {
  return (
    <>
      <SiteHeader />
      <SnakeGame />
    </>
  );
}

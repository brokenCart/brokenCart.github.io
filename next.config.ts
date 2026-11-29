import type { NextConfig } from "next";

// Static export so the site can be hosted on GitHub Pages.
// This repo is a user site (brokenCart.github.io), served from the domain root,
// so no basePath is needed.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;

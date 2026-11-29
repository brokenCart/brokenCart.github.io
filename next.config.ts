import type { NextConfig } from "next";

// Static export so the site can be hosted on GitHub Pages.
// This repo is a user site (brokenCart.github.io), served from the domain root,
// so no basePath is needed.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Dev server only: let the site run at http://127.0.0.1:3000 as well as localhost.
  // Next blocks dev assets for other hosts by default; has no effect on the built site.
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;

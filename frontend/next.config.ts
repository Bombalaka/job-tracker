import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone", // Required for Docker: smaller image, self-contained
};

export default nextConfig;

// const nextConfig = {
//   productionBrowserSourceMaps: false,
//   output: "standalone",
// };

// export default nextConfig;



import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  productionBrowserSourceMaps: false,
  output: "standalone",
  basePath: "/smiti",
};

export default nextConfig;
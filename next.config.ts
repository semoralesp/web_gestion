import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.1.36",
    "192.168.1.*",
  ],
  async rewrites() {
    return [
      {
        source: "/api/login/:path*",
        destination: "https://service-login-qxe7.onrender.com/:path*",
      },
      {
        source: "/api/usuario/:path*",
        destination: "https://service-usuario.onrender.com/:path*",
      },
      {
        source: "/api/horario/:path*",
        destination: "https://service-horario.onrender.com/:path*",
      },
      {
        source: "/api/almuerzo/:path*",
        destination: "https://service-almuerzo.onrender.com/:path*",
      },
      {
        source: "/api/trabajo/:path*",
        destination: "https://service-trabajo.onrender.com/:path*",
      },
    ];
  },
};

export default nextConfig;
export const siteConfig = {
  name: "DTS Admin",
  description:
    "Free Next.js 16 admin dashboard template with 8 dashboards, apps, auth pages, and 100+ UI components. Built with React 19, TypeScript, and Tailwind CSS v4.",
  version: "1.0.1",
  url: "https://zenithtechnologyservices.com/index.php",
  author: {
    name: "DTS",
    url: "https://zenithtechnologyservices.com/index.php",
    email: "info@zenithtechnologyservices.com",
  },
  developer: {
    name: "DTS",
    url: "https://zenithtechnologyservices.com/index.php",
  },
  distributor: {
    name: "DTS",
    url: "https://zenithtechnologyservices.com/index.php",
  },
} as const;

// Signed-in demo user shown in the header menu and profile pages
export const demoUser = {
  name: "Rohit",
  email: "rohit@zenithtechnologyservices.com",
  role: "Admin",
} as const;

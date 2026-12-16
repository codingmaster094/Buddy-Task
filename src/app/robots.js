import { APP_CONFIG } from "@/config/app";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${APP_CONFIG.url}/sitemap.xml`,
  };
}

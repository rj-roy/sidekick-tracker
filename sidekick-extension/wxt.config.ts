import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: "src",
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),

  manifest: {
    name: "SideKick Tracker (RJ)",
    description: "Let's Track Your Mail With Just One Side Kick",
    version: '0.1.2',

    permissions: [
      "storage",
      "tabs",
      "activeTab",
      "scripting",
      "declarativeNetRequest",
    ],

    optional_host_permissions: [
      "<all_urls>",
    ],

    host_permissions: [
      "https://mail.google.com/*",
      "https://sidekick-tracker-web.vercel.app/*",
      "http://localhost:3000/*",
    ],

    action: {
      default_title: "Sidekick Tracker",
    },
  },
});

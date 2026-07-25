/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

// https://vitejs.dev/config/
export default defineConfig({
  // Root base for Vercel (cipher.patriarxis.com)
  base: "/",
  plugins: [vue()],
  test: {
    environment: "node",
  },
});

import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "NEXT_PUBLIC_");

  return {
    root: path.resolve(__dirname, "firebase-site"),
    publicDir: path.resolve(__dirname, "public"),
    plugins: [react()],
    define: {
      "process.env.NEXT_PUBLIC_FIREBASE_API_KEY": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_API_KEY),
      "process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN),
      "process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_PROJECT_ID),
      "process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET),
      "process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID),
      "process.env.NEXT_PUBLIC_FIREBASE_APP_ID": JSON.stringify(env.NEXT_PUBLIC_FIREBASE_APP_ID),
      "process.env.NEXT_PUBLIC_GUESTBOOK_ADMIN_EMAIL": JSON.stringify(env.NEXT_PUBLIC_GUESTBOOK_ADMIN_EMAIL),
    },
    build: {
      outDir: path.resolve(__dirname, "dist-firebase"),
      emptyOutDir: true,
    },
  };
});

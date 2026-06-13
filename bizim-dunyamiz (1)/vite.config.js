import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" → derlenen JS/CSS göreli yollarla bağlanır; hem alt-yol barındırma
// hem de Capacitor (file://) altında çalışır. build.outDir "dist" → capacitor.config.json webDir ile aynı.
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    host: true,
    port: 5173,
  },
});

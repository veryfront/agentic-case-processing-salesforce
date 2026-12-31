import { defineConfig } from "veryfront";

export default defineConfig({
  // Give root middleware one address for each page, so a check on /admin also covers /admin/.
  middleware: { normalizeUrl: true },
});

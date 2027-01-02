export default {
  // Give root middleware one address for each page, so a check on /admin also covers /admin/.
  middleware: { normalizeUrl: true },
  // Keep page code on the server. Files that start with "use client" also run in the browser.
  experimental: { rsc: true },
};

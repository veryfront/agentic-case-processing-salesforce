export default {
  // Give root middleware one address for each page, so a check on /admin also covers /admin/.
  middleware: { normalizeUrl: true },
};

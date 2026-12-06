import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Defaults are enough while the app is mostly static. Add an R2 incremental
// cache here if we start using ISR: https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({});

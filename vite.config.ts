import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';

/** The date the site was last built, shown as "Last edited" (Observatory). Formatted once, so the prerendered page and
 *  the browser show the same text. */
const lastEdited = new Date().toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

export default defineConfig({
  plugins: [reactRouter()],
  define: { __LAST_EDITED__: JSON.stringify(lastEdited) },
  resolve: { tsconfigPaths: true },
});

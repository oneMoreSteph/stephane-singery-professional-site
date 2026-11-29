// The drawing libraries of the cartography, loaded at the exact versions the standalone pages used: d3 7.8.5 for
// every block, topojson-client 3.1.0 for the globe of Block 3. Each loads once per visit, only on a page that draws
// with it, and sets its global (`d3`, `topojson`) that the engines read.

const SOURCES = {
  d3: 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js',
  topojson: 'https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js',
} as const;

export type Library = keyof typeof SOURCES;

const loading = new Map<Library, Promise<void>>();

function load(name: Library): Promise<void> {
  const known = loading.get(name);
  if (known) return known;
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SOURCES[name];
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => {
      // Forget the failure, so the next visit to the page tries again.
      loading.delete(name);
      script.remove();
      reject(new Error(`The ${name} library did not load from ${SOURCES[name]}`));
    };
    document.head.append(script);
  });
  loading.set(name, promise);
  return promise;
}

/** Loads the libraries a block needs, in parallel. */
export const loadLibraries = (names: readonly Library[]) => Promise.all(names.map(load));

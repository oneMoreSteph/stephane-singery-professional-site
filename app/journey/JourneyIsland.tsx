import { useCallback, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ABOUT_SLUG, findStopByKey, stopSections } from '~/content';
import type { mountInstrument as MountInstrument, mountView as MountView } from '~/career/mount';
import type { mountCase as MountCase } from '~/cases/mountCase';
import type { Journey, startJourney as StartJourney } from '~/legacy/journey.js';

type Loaded = {
  startJourney: typeof StartJourney;
  mountCase: typeof MountCase;
  mountInstrument: typeof MountInstrument;
  mountView: typeof MountView;
};
import { JourneyMarkup } from './JourneyMarkup';

// The 3D journey and Three.js load after the cockpit has shown, never before it (loaded once, DEC-110).
let journeyCode: Promise<Loaded> | null = null;
const loadJourney = () =>
  (journeyCode ??= Promise.all([
    import('~/legacy/journey.js'),
    import('~/cases/mountCase'),
    import('~/career/mount'),
  ]).then(([journey, cases, career]) => ({
    startJourney: journey.startJourney,
    mountCase: cases.mountCase,
    mountInstrument: career.mountInstrument,
    mountView: career.mountView,
  })));

/** A connection where a visitor would rather not download the 3D world before asking for it. */
const sparing = () => {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  return Boolean(connection?.saveData) || /2g|3g/.test(connection?.effectiveType ?? '');
};

/** Old "#earth?case=rail" addresses become "/experience/rail". */
function fromOldHash(hash: string): string | null {
  const [id, query = ''] = hash.slice(1).split('?');
  if (!id || id === 'cockpit') return null;
  if (id === 'map') return '/map';
  const section = findStopByKey(id);
  if (!section) return null;
  const params = new URLSearchParams(query);
  const kase = params.get('case');
  const view = params.get('view');
  const sub = kase ? `/${kase.startsWith('hardware-') ? ABOUT_SLUG : kase}` : '';
  return `/${section.slug}${sub}${view && !kase ? `?view=${view}` : ''}`;
}

export function JourneyIsland() {
  const location = useLocation();
  const navigate = useNavigate();
  const journey = useRef<Journey | null>(null);
  const ownAddress = useRef<string | null>(null);
  const firstRun = useRef(true);

  /** Creates the journey once its code has loaded. Returns null if this island has gone meanwhile. */
  const create = useCallback(
    ({ startJourney, mountCase, mountInstrument, mountView }: Loaded) => {
      journey.current ??= startJourney({
        mountCase,
        mountInstrument,
        mountView,
        stops: stopSections,
        aboutSlug: ABOUT_SLUG,
        // The journey reports its own moves, so they are not replayed when the address changes.
        navigate: (path: string, { replace = false } = {}) => {
          ownAddress.current = path;
          navigate(path, { replace, preventScrollReset: true });
        },
      });
      return journey.current;
    },
    [navigate],
  );

  // First load: redirect old # addresses, then start the journey unless the visitor is in the cockpit.
  useEffect(() => {
    let gone = false;
    const redirect = fromOldHash(window.location.hash);
    if (redirect) navigate(redirect, { replace: true });
    else if (window.location.pathname !== '/') {
      const { pathname, search } = window.location;
      loadJourney().then((loaded) => {
        if (!gone) create(loaded).start(pathname, search);
      });
    }
    return () => {
      gone = true;
      journey.current?.destroy();
      journey.current = null;
    };
  }, [create, navigate]);

  // Back, forward and links: move the journey to the new address.
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const here = `${location.pathname}${location.search}`;
    if (ownAddress.current === here) {
      ownAddress.current = null;
      return;
    }
    ownAddress.current = null;
    if (journey.current) journey.current.goTo(location.pathname, location.search);
    else if (location.pathname !== '/') {
      const { pathname, search } = location;
      loadJourney().then((loaded) => create(loaded).goTo(pathname, search));
    }
  }, [location, create]);

  // On the cockpit, the journey is prepared ahead (DEC-110): at idle time on a good connection, otherwise as soon as
  // the visitor points at or focuses "Start the journey". Its first move then starts at once and stays smooth.
  useEffect(() => {
    if (window.location.pathname !== '/') return;
    let gone = false;
    const prepare = () => {
      if (gone) return;
      void loadJourney().then((loaded) => {
        if (!gone) void create(loaded).prepare();
      });
    };
    const button = document.getElementById('open-map');
    const intents = ['pointerenter', 'focus', 'touchstart'] as const;
    for (const intent of intents) button?.addEventListener(intent, prepare, { once: true, passive: true });
    const idleApi = typeof window.requestIdleCallback === 'function';
    const idle = sparing()
      ? 0
      : idleApi
        ? window.requestIdleCallback(prepare, { timeout: 2500 })
        : window.setTimeout(prepare, 1500);
    return () => {
      gone = true;
      for (const intent of intents) button?.removeEventListener(intent, prepare);
      if (idle && idleApi) window.cancelIdleCallback(idle);
      else if (idle) window.clearTimeout(idle);
    };
  }, [create]);

  // Buttons pressed before the journey has loaded: load it, then go where the button points.
  const onStart = useCallback(
    (path: string) => {
      if (journey.current) return;
      loadJourney().then((loaded) => {
        create(loaded);
        navigate(path);
      });
    },
    [create, navigate],
  );

  return <JourneyMarkup onStart={onStart} />;
}

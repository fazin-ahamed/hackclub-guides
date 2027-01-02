'use client';
import { useEffect, useRef, useState } from 'react';
import { Search as Glass } from 'kubai-icons/line';
import { Icon } from './Icon';

// One fixed version of Scalar. The browser checks the file against the hash and won't run anything else. For a newer
// version, change both: curl -sL <SCRIPT> | openssl dgst -sha384 -binary | openssl base64 -A
const SCRIPT = 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0/dist/browser/standalone.js';
const HASH = 'sha384-xe2T/vWpnA8/GyHv6E94/qAF/Ajwj9UzVI2Q5fRon0voFzu5RRIIc+3+XDsFp5zB';

type Scalar = {
  createApiReference: (
    element: Element,
    config: object,
  ) => { updateConfiguration: (config: object) => void; destroy: () => void };
};

const settings = () => {
  const mode = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  return {
    url: '/api/v1/openapi.json',
    // Test the copy of the site you're on, so a preview tests the preview.
    servers: [{ url: window.location.origin }],
    theme: 'none', // the site's own look is in src/app/api-reference/api-reference.css
    withDefaultFonts: false,
    darkMode: mode === 'dark',
    forceDarkModeState: mode,
    hideDarkModeToggle: true,
    defaultOpenAllTags: true,
    defaultHttpClient: { targetKey: 'js', clientKey: 'fetch' },
    showDeveloperTools: 'never',
    // Nothing goes to Scalar's servers, and no button sends people there.
    hideClientButton: true,
    telemetry: false,
    agent: { disabled: true },
    mcp: { disabled: true },
  };
};

export function ApiReference() {
  const place = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let reference: ReturnType<Scalar['createApiReference']> | undefined;
    const start = () => {
      const { Scalar } = window as unknown as { Scalar?: Scalar };
      if (Scalar && place.current && !reference) reference = Scalar.createApiReference(place.current, settings());
    };
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.integrity = HASH;
    script.crossOrigin = 'anonymous';
    script.onload = start;
    document.head.append(script);
    // The theme menu in the header changes data-theme.
    const watch = new MutationObserver(() => {
      const dark = document.documentElement.dataset.theme !== 'light';
      document.body.classList.toggle('dark-mode', dark);
      document.body.classList.toggle('light-mode', !dark);
      reference?.updateConfiguration(settings());
    });
    watch.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    return () => {
      watch.disconnect();
      script.onload = null;
      script.remove();
      reference?.destroy();
      document.body.classList.remove('dark-mode', 'light-mode');
    };
  }, []);

  return <div ref={place} />;
}

/** Looks like the site's own search (src/components/Search.tsx), and opens Scalar's, which searches this page. */
export function ApiSearch() {
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/mac|iphone|ipad/i.test(navigator.platform)), []);
  const open = () =>
    document.querySelector<HTMLButtonElement>('.t-doc__sidebar button:has(.sidebar-search-placeholder)')?.click();
  return (
    <div className="find" data-state="closed">
      <div className="shell">
        <button type="button" className="bar" onClick={open}>
          <span className="opener">
            <Icon icon={Glass} size={18} strokeWidth={2} />
          </span>
          <span className="api-find-text">Search the API</span>
          <span className="keys" aria-hidden="true">
            <kbd>{mac ? '⌘' : 'Ctrl'}</kbd>
            <kbd>K</kbd>
          </span>
        </button>
      </div>
    </div>
  );
}

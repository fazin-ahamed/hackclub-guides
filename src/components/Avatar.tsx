'use client';
// An author's GitHub picture. Their initial sits under it, so a missing or blocked picture still shows a letter.
import { useState } from 'react';

export function Avatar({ github, initial }: { github: string; initial?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="avatar" data-initial={initial}>
      {!failed && <img src={`https://github.com/${github}.png?size=64`} alt="" width="28" height="28" loading="lazy" onError={() => setFailed(true)} />}
    </span>
  );
}

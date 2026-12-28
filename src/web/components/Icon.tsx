/** The game's own small drawings, so a button never depends on which emoji a phone has. */
const paths = {
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21',
  play: 'M7 4.5v15l12-7.5z',
  slow: 'M4 16c0-5 3-8 7-8s7 3 7 8zM18 13c3-2 4 0 3 2h-3M7 16v3M15 16v3',
  ear: 'M7 9a5.5 5.5 0 0 1 11 0c0 4-4 4-4 8a3 3 0 0 1-5.5 1.5M10 9.5a2.5 2.5 0 0 1 5 0',
  repeat: 'M5 11a7 7 0 0 1 12-4l2 2M19 4v5h-5M19 13a7 7 0 0 1-12 4l-2-2M5 20v-5h5',
  talk: 'M4 5h16v11H11l-5 4v-4H4z',
  dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01',
  bulb: 'M9 17h6M10 20h4M12 3a6 6 0 0 1 3.5 11v3h-7v-3A6 6 0 0 1 12 3z',
  keyboard: 'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8',
  tiles: 'M4 5h7v6H4zM13 5h7v6h-7zM8.5 13h7v6h-7z',
  flame: 'M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 3 2 3 4 1-2 2-5 1-9z',
  sprout: 'M12 21v-9M12 12C12 7 8 6 4 6c0 4 3 6 8 6zM12 12c0-4 3-7 8-7 0 4-3 7-8 7z',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
  street: 'M4 10l8-6 8 6M6 9v11h12V9M10 20v-6h4v6',
  book: 'M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14',
  chart: 'M5 20v-7M12 20V5M19 20v-10',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  back: 'M15 5l-7 7 7 7',
  save: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14',
  open: 'M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19h14',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  stop: 'M7 7h10v10H7z',
  next: 'M9 5l7 7-7 7',
  pause: 'M9 6v12M15 6v12',
  sound: 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
  mute: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4',
} as const;

export function Icon({ name, size = 20, className = '' }: { name: keyof typeof paths; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline-block shrink-0 align-[-0.2em] ${className}`}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

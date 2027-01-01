const paths = {
  search: 'M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Zm4-1.5 3.75 3.75',
  menu: 'M3 7h14M3 13h14',
  close: 'm4.5 4.5 11 11m0-11-11 11',
  copy: 'M7 6.5V4.25c0-.7.55-1.25 1.25-1.25h7.5c.7 0 1.25.55 1.25 1.25v7.5c0 .7-.55 1.25-1.25 1.25H13.5M4.25 7h7.5c.7 0 1.25.55 1.25 1.25v7.5c0 .7-.55 1.25-1.25 1.25h-7.5C3.55 17 3 16.45 3 15.75v-7.5C3 7.55 3.55 7 4.25 7Z',
  done: 'm4 10.5 4 4 8-9',
  pause: 'M7 4.5v11m6-11v11',
  play: 'M6.5 4.2v11.6L15.8 10 6.5 4.2Z',
  step: 'M5 4.5v11L12 10 5 4.5ZM15 4.5v11',
  replay: 'M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5',
  trace: 'M3 15C7 15 8 5 17 5M5 13.2v3.2m3.2-5.9v3.6m3.4-7.7v3.6M15 3.6v3.2',
  next: 'M4 10h12m-4.5-4.5L16 10l-4.5 4.5',
  back: 'M16 10H4m4.5-4.5L4 10l4.5 4.5',
  ground: 'M10 3.25a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5Zm0 0v13.5',
  reset: 'M3.5 6h13M3.5 14h13M7.5 3.5v5m5 3v5',
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, filled = false }: { name: IconName; filled?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d={paths[name]}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

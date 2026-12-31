/** Interface controls: single-colour strokes on a 24px grid. */
export const CONTROL_ICONS = {
  home: '<path d="M4 11 12 4l8 7v8.500a.5.5 0 0 1-.5.5H15v-5.500H9V20H4.500a.5.5 0 0 1-.5-.5z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4.200 3.500-6.500 7.500-6.500s7 2.300 7.500 6.500"/>',
  more: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>',
  image: '<rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="9" cy="10" r="1.600"/><path d="m4 17 5-4 3.500 2.500L16 12l4.500 4"/>',
  globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
  chart: '<path d="M5 20v-6M12 20V5M19 20v-10"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/>',
  pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',
  users: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.3-4 3-6 6.500-6s6.200 2 6.500 6M15.500 5.300a3.500 3.500 0 0 1 0 6.400M18 14.700c2.100.8 3.300 2.600 3.500 5.300"/>',
  chat: '<path d="M20.500 11.500c0 4.100-3.800 7.500-8.500 7.500-1.300 0-2.500-.2-3.600-.7L4 20l1.200-3.900a6.900 6.900 0 0 1-1.700-4.600C3.500 7.400 7.300 4 12 4s8.500 3.400 8.500 7.500Z"/>',
  bookmark: '<path d="M6.500 4h11v16.500L12 16.500l-5.500 4z"/>',
  bell: '<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10ZM10 20h4"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  like: '<path d="M7.500 10.500 11 3.500c1.600 0 2.600 1.200 2.400 2.800L13 9.500h5a2 2 0 0 1 2 2.400l-1.300 6.600a2 2 0 0 1-2 1.600H7.500M7.500 10.500H4v9.600h3.500z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v2.700M12 17.800v2.700M3.500 12h2.700M17.800 12h2.700M6 6l1.900 1.900M16.100 16.100 18 18M18 6l-1.900 1.900M7.900 16.100 6 18"/><circle cx="12" cy="12" r="6"/>',
  edit: '<path d="M4.500 19.500 5.500 15 16 4.500a1.800 1.800 0 0 1 2.600 0l.9.9a1.800 1.800 0 0 1 0 2.600L9 18.500z"/>',
  exit: '<path d="M14 4.500H6.500a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1H14M10.500 12H20M16.500 8l4 4-4 4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  plus: '<circle cx="9.500" cy="8" r="3.500"/><path d="M3 20c.3-4 3-6 6.500-6 1.500 0 2.900.4 4 1.100M18 14v6M15 17h6"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  send: '<path d="M20.500 3.500 10 14M20.500 3.500 14 20.500 10 14l-6.500-4z"/>',
  share: '<path d="M13.500 5 21 11.500 13.500 18v-4C8.500 14 5.300 15.600 3 19c.7-5.500 4-9.300 10.500-10z"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  spark: '<path d="M12 3.500 14 10l6.500 2-6.500 2-2 6.500L10 14l-6.500-2L10 10z"/>',
} as const

/** Interest illustrations in full colour. */
export const INTEREST_ICONS: Record<Interest, string> = {
  Coffee: '<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#d08a58"/><path d="M17 11h1.500a2.500 2.500 0 0 1 0 5H17" fill="none" stroke="#d08a58" stroke-width="2"/><path d="M8 6.500c-1-1.500 1-2 0-3.500M12.500 6.500c-1-1.500 1-2 0-3.500" fill="none" stroke="#d9a273" stroke-width="1.800" stroke-linecap="round"/>',
  Photography: '<path d="M8 6 9.500 4h5L16 6h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="#7fa0e8"/><circle cx="12" cy="12.500" r="4.500" fill="#fff"/><circle cx="12" cy="12.500" r="2.600" fill="#3c5a99"/>',
  Music: '<path d="M9 17V5l11-2v12" fill="none" stroke="#e8589f" stroke-width="2.200" stroke-linejoin="round"/><path d="M9 9 20 7V3L9 5z" fill="#e8589f"/><ellipse cx="6.500" cy="17.500" rx="3.300" ry="2.700" fill="#f080b4"/><ellipse cx="17.500" cy="15.500" rx="3.300" ry="2.700" fill="#f080b4"/>',
  Hiking: '<path d="M2 20 9 7l7 13z" fill="#2f8f63"/><path d="m11 20 5-9 6 9z" fill="#76c69c"/><path d="m9 7-2.200 4.100L9 12.500l2.200-1.400z" fill="#fff"/><circle cx="18" cy="6" r="2.300" fill="#ffc94d"/>',
  Cooking: '<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#d6552f"/><path d="M2 10h20" stroke="#d9744f" stroke-width="2.200" stroke-linecap="round"/><path d="M7 8a5 4 0 0 1 10 0z" fill="#f5a184"/><circle cx="12" cy="3.700" r="1.300" fill="#d9744f"/>',
  Reading: '<path d="M12 6C9.500 4.300 6 4 3 4.500v14c3-.5 6.500-.2 9 1.500z" fill="#8577f0"/><path d="M12 6c2.500-1.700 6-2 9-1.500v14c-3-.5-6.500-.2-9 1.500z" fill="#a79cf4"/>',
  Gaming: '<path d="M7.500 7h9A5.500 5.500 0 0 1 22 13c0 3-.8 5-2.500 5S17 15.500 15.500 15.500h-7C7 15.500 6.200 18 4.500 18S2 16 2 13a5.500 5.500 0 0 1 5.500-6Z" fill="#7f89dc"/><path d="M8 9.500v4M6 11.500h4" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/><circle cx="15" cy="12.500" r="1.200" fill="#ffc94d"/><circle cx="17.700" cy="10.300" r="1.200" fill="#ff8f8f"/>',
  Art: '<path d="M12 3a9 9 0 1 0 0 18c2 0 2.200-1.500 1.500-2.700-.8-1.500.2-2.800 1.800-2.800H18c2 0 3-1.500 3-3.500C21 7 17 3 12 3Z" fill="#e0b58a"/><circle cx="7.500" cy="11" r="1.700" fill="#e5533d"/><circle cx="11" cy="7" r="1.700" fill="#3370d4"/><circle cx="16" cy="8.500" r="1.700" fill="#3f9b57"/><circle cx="8.500" cy="15.500" r="1.700" fill="#6643ed"/>',
  Football: '<circle cx="12" cy="12" r="9" fill="#fff" stroke="#26313d" stroke-width="1.600"/><path d="m12 8 3.800 2.800-1.500 4.400H9.700l-1.500-4.400z" fill="#26313d"/><path d="M12 8V3.500M15.800 10.800l4.500-1.300M14.300 15.200l2.700 4M9.700 15.200l-2.700 4M8.200 10.800 3.700 9.500" stroke="#26313d" stroke-width="1.500"/>',
  Travel: '<path d="M9 7V4.500h6V7" fill="none" stroke="#5cc9d3" stroke-width="2"/><rect x="3" y="7" width="18" height="13" rx="2.500" fill="#1f9aa6"/><path d="M7.500 7v13M16.500 7v13" stroke="#5cc9d3" stroke-width="1.800"/><circle cx="12" cy="13.500" r="2.200" fill="#ffc94d"/>',
  Film: '<rect x="3" y="9" width="18" height="11" rx="2" fill="#9a82bd"/><path d="m3 8 17-4 .8 3L3.800 11z" fill="#c3aee0"/><path d="m7 7-.5 3M11.500 6l-.5 3M16 5l-.5 3" stroke="#fff" stroke-width="1.700"/><path d="m10.500 12 4.500 2.500-4.500 2.500z" fill="#ffc94d"/>',
  Yoga: '<path d="M12 5c3 3 4 7 0 13-4-6-3-10 0-13Z" fill="#d95f9b"/><path d="M4 9c4 0 7 3 8 9-5 0-8-3-8-9ZM20 9c-4 0-7 3-8 9 5 0 8-3 8-9Z" fill="#f29cc2"/><path d="M4 20.500h16" stroke="#d95f9b" stroke-width="1.800" stroke-linecap="round"/>',
} as const

export type ControlIcon = keyof typeof CONTROL_ICONS

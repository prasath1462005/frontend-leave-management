const ICONS = {
  dashboard: (
    <>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10.5V20h14v-9.5" />
      <path d="M9 20v-5h6v5" />
    </>
  ),
  employees: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M4 19c0-2.8 2.2-5 5-5s5 2.2 5 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M14.5 19c.3-2 1.8-3.7 3.8-4.2" />
    </>
  ),
  reports: (
    <>
      <path d="M5 19V9" />
      <path d="M12 19V5" />
      <path d="M19 19v-7" />
      <path d="M4 19h16" />
    </>
  ),
  tracking: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </>
  ),
  policy: (
    <>
      <path d="M7 4h8l4 4v12H7z" />
      <path d="M15 4v4h4M10 12h6M10 16h6" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 20c1.8-3.3 5-5 7-5s5.2 1.7 7 5" />
    </>
  ),
  bell: (
    <>
      <path d="M8 18h8" />
      <path d="M6 18h12l-1.2-1.8a5 5 0 0 1-.8-2.7V10a5 5 0 1 0-10 0v3.5c0 1-.3 1.9-.8 2.7Z" />
      <path d="M10 18a2 2 0 0 0 4 0" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 6v5h-5" />
      <path d="M4 18v-5h5" />
      <path d="M18.4 11A7 7 0 0 0 6.2 7.6L4 11" />
      <path d="M5.6 13A7 7 0 0 0 17.8 16.4L20 13" />
    </>
  ),
  "add-user": (
    <>
      <circle cx="10" cy="8" r="3" />
      <path d="M5 19c0-2.8 2.2-5 5-5 1.6 0 3.1.7 4 1.8" />
      <path d="M18 8v6M15 11h6" />
    </>
  ),
  leave: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16M9 14l2 2 4-4" />
    </>
  ),
  team: (
    <>
      <circle cx="8" cy="9" r="3" />
      <circle cx="16" cy="9" r="3" />
      <path d="M3.5 19c.8-2.6 2.8-4 4.5-4 1 0 1.9.3 2.7 1" />
      <path d="M13.3 16c.8-.7 1.7-1 2.7-1 1.7 0 3.7 1.4 4.5 4" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
      <path d="M8 14h3v3H8z" />
    </>
  ),
  shift: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v5l3 2" />
    </>
  ),
  tasks: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="m4 6 1.5 1.5L7.5 5" />
      <path d="m4 12 1.5 1.5L7.5 11" />
      <path d="m4 18 1.5 1.5L7.5 17" />
    </>
  ),
  files: (
    <>
      <path d="M4 8h6l2 2h8v8a2 2 0 0 1-2 2H4z" />
      <path d="M4 8V6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v2" />
    </>
  ),
  folder: (
    <>
      <path d="M3 7h6l2 2h10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M3 7V6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1" />
    </>
  ),
  bolt: <path d="M13 2 6 13h5l-1 9 7-11h-5z" />,
  shield: <path d="M12 3 6 5.5v5.5c0 4.2 2.5 7.5 6 9 3.5-1.5 6-4.8 6-9V5.5z" />,
  analytics: (
    <>
      <path d="M4 19h16" />
      <path d="M7 16v-4" />
      <path d="M12 16V8" />
      <path d="M17 16v-6" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v6M12 7h.01" />
    </>
  ),
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.2 2.2 4.8-4.8" />
    </>
  ),
  mail: (
    <>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="m5 8 7 5 7-5" />
    </>
  ),
  lock: (
    <>
      <rect x="6" y="11" width="12" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  "eye-off": (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.7A10.6 10.6 0 0 1 12 6.5c6 0 9.5 5.5 9.5 5.5a18.7 18.7 0 0 1-4 4.3" />
      <path d="M6.3 6.3A18.5 18.5 0 0 0 2.5 12S6 17.5 12 17.5c1.2 0 2.3-.2 3.4-.6" />
      <path d="M10.6 10.6A2.5 2.5 0 0 0 13.4 13.4" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12M18 6 6 18" />
    </>
  ),
  success: <path d="m5 12 4 4L19 6" />,
  circle: <circle cx="12" cy="12" r="3.5" />,
  diamond: <path d="m12 5 6 7-6 7-6-7z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9l6 6M15 9l-6 6" />
    </>
  ),
};

export function AppIcon({ name, size = 20, className = "", strokeWidth = 1.8, id }) {
  const icon = ICONS[name] || ICONS.settings;

  return (
    <svg
      id={id}
      className={className}
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "inline-block", flexShrink: 0, verticalAlign: "middle" }}
    >
      {icon}
    </svg>
  );
}

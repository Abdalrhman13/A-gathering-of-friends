export type IconName = "sun" | "moon" | "sound" | "mute" | "share" | "help" | "home" | "install" | "mafia" | "taboo" | "choice";

interface IconProps {
  name: IconName;
  className?: string;
}

export default function Icon({ name, className = "" }: IconProps) {
  return (
    <svg
      className={`ui-icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === "sun" && (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </>
      )}
      {name === "moon" && <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z" />}
      {(name === "sound" || name === "mute") && (
        <>
          <path d="M11 5 6 9H3v6h3l5 4V5Z" />
          {name === "sound" ? (
            <>
              <path d="M15 9a5 5 0 0 1 0 6" />
              <path d="M17.8 6.5a8.5 8.5 0 0 1 0 11" />
            </>
          ) : <path d="m16 9 5 6m0-6-5 6" />}
        </>
      )}
      {name === "share" && (
        <>
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="m8.2 10.8 7.6-4.6m-7.6 7 7.6 4.6" />
        </>
      )}
      {name === "help" && (
        <>
          <path d="M9.1 9a3 3 0 1 1 5.2 2c-1.2 1-2.3 1.5-2.3 3" />
          <path d="M12 18h.01" />
        </>
      )}
      {name === "home" && <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" />}
      {name === "install" && (
        <>
          <path d="M12 3v11m-4-4 4 4 4-4" />
          <path d="M5 16v3a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-3" />
        </>
      )}
      {name === "mafia" && (
        <>
          <path d="M3 9c2.2-3 5.2-4.5 9-4.5S18.8 6 21 9l-2 8H5L3 9Z" />
          <path d="M7 11h3m4 0h3m-8 0 1 2m7-2-1 2M9 17l1.5 2h3L16 17" />
        </>
      )}
      {name === "taboo" && (
        <>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-5.5A2.5 2.5 0 0 1 4 13V5.5Z" />
          <path d="M8 9h8m-8 4h5" />
        </>
      )}
      {name === "choice" && (
        <>
          <path d="M4 7h15l-3-3m3 3-3 3M20 17H5l3 3m-3-3 3-3" />
        </>
      )}
    </svg>
  );
}

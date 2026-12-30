export type IconName = "sun" | "moon" | "sound" | "mute" | "share" | "help" | "home" | "install" | "mafia" | "taboo" | "choice" | "hex" | "photo" | "logos" | "blank" | "animals" | "economy" | "cars" | "general";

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
        <image href="/mafia-logo.png" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet" />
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
      {name === "hex" && <path d="m7 2 10 0 5 10-5 10H7L2 12 7 2Z" />}
      {name === "photo" && (
        <>
          <rect x="3" y="5" width="18" height="15" rx="2" />
          <circle cx="12" cy="12.5" r="3.5" />
          <path d="M7 5 8.5 3h7L17 5" />
        </>
      )}
      {name === "logos" && (
        <>
          <path d="m8 3 4 4-4 4-4-4 4-4Zm8 10 5 5-5 5-5-5 5-5Z" />
          <circle cx="17" cy="7" r="3" />
          <path d="m5 17 2-2 2 2-2 2-2-2Z" />
        </>
      )}
      {name === "blank" && (
        <>
          <path d="M5 3h10l4 4v14H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
          <path d="M14 3v5h5M7 12h10M7 16h6" />
        </>
      )}
      {name === "animals" && (
        <>
          <ellipse cx="12" cy="15.5" rx="5.5" ry="4.3" />
          <circle cx="5.5" cy="8" r="1.8" />
          <circle cx="10" cy="5.5" r="1.8" />
          <circle cx="15" cy="5.5" r="1.8" />
          <circle cx="19" cy="8" r="1.8" />
        </>
      )}
      {name === "economy" && (
        <>
          <path d="M3 20h18M5 17v-5m5 5V7m5 10v-8m5 8V4" />
          <path d="m4 10 5-5 5 2 6-5" />
        </>
      )}
      {name === "cars" && (
        <>
          <path d="m4 11 2-5h12l2 5 2 2v5h-3v-2H5v2H2v-5l2-2Z" />
          <path d="M6 11h12M6 14h.01M18 14h.01" />
        </>
      )}
      {name === "general" && (
        <>
          <circle cx="10.5" cy="10.5" r="7.5" />
          <path d="M3 10.5h15M10.5 3a12 12 0 0 1 0 15M10.5 3a12 12 0 0 0 0 15M16 16l5 5" />
          <circle cx="10.5" cy="10.5" r="3" />
        </>
      )}
    </svg>
  );
}

import { useEffect, useState } from "react";
import Icon, { type IconName } from "./Icon";

export type ThemeMode = "light" | "dark";

interface HeaderActionsProps {
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

function ShareButton() {
  const [status, setStatus] = useState("");

  const share = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        setStatus("النسخ غير متاح في هذا المتصفح");
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      setStatus("تم نسخ الرابط!");
    } catch (error) {
      console.error("تعذر نسخ رابط الموقع.", error);
      setStatus("تعذر نسخ الرابط");
    }
  };

  return (
    <div className="share-control">
      <button type="button" className="utility-button" onClick={share} aria-label="مشاركة الموقع" title="مشاركة الموقع">
        <Icon name="share" />
      </button>
      {status && <span className="share-status" role="status">{status}</span>}
    </div>
  );
}

export function HowToPlayButton({ title, content }: { title: string; content: string }) {
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    if (!showRules) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowRules(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [showRules]);

  return (
    <>
      <button type="button" className="utility-button help-button" onClick={() => setShowRules(true)} aria-label={title} title={title}>
        <Icon name="help" />
      </button>
      {showRules && (
        <div className="rules-backdrop" onClick={() => setShowRules(false)}>
          <section className="rules-dialog" role="dialog" aria-modal="true" aria-labelledby="rules-title" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="rules-close" onClick={() => setShowRules(false)} aria-label="إغلاق القواعد">×</button>
            <span className="eyebrow">دليل سريع</span>
            <h2 id="rules-title">{title}</h2>
            <p>{content}</p>
            <button type="button" className="primary-button rules-done" onClick={() => setShowRules(false)}>تمام، لنلعب!</button>
          </section>
        </div>
      )}
    </>
  );
}

export function HeaderActions({ theme, muted, onToggleTheme, onToggleMute }: HeaderActionsProps) {
  return (
    <div className="header-actions">
      <InstallButton />
      <button
        type="button"
        className="utility-button"
        onClick={onToggleTheme}
        aria-label={theme === "light" ? "تفعيل المظهر الداكن" : "تفعيل المظهر الفاتح"}
        title={theme === "light" ? "المظهر الداكن" : "المظهر الفاتح"}
      >
        <Icon name={theme === "light" ? "moon" : "sun"} />
      </button>
      <button
        type="button"
        className={`utility-button ${muted ? "is-muted" : ""}`}
        onClick={onToggleMute}
        aria-label={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
        aria-pressed={muted}
        title={muted ? "تشغيل الأصوات" : "كتم الأصوات"}
      >
        <Icon name={muted ? "mute" : "sound"} />
      </button>
      <ShareButton />
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => setInstallPrompt(null);

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (!installPrompt) return null;

  const install = async () => {
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <button type="button" className="install-button" onClick={install} aria-label="تثبيت التطبيق" title="تثبيت التطبيق">
      <Icon name="install" />
      <span>تثبيت التطبيق</span>
    </button>
  );
}

interface GameHeaderProps extends HeaderActionsProps {
  title: string;
  icon: IconName;
  rules: string;
  onBack: () => void;
}

export default function GameHeader({ title, icon, rules, onBack, ...actions }: GameHeaderProps) {
  return (
    <header className="game-topbar">
      <button type="button" className="game-brand" onClick={onBack} aria-label="العودة إلى لمّة أصحاب">
        <img className="brand-logo" src="/friends-logo.png" alt="" />
        <span><strong>لَمّة أصحاب</strong><small><Icon name={icon} /> {title}</small></span>
      </button>
      <div className="game-header-actions">
        <button type="button" className="game-home-button" onClick={onBack} aria-label="العودة إلى الصفحة الرئيسية" title="العودة إلى الصفحة الرئيسية">
          <Icon name="home" />
          <span>الرئيسية</span>
        </button>
        <HowToPlayButton title="كيف تلعب؟" content={rules} />
        <HeaderActions {...actions} />
      </div>
    </header>
  );
}

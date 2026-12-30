import { useEffect, useState } from "react";
import { HeaderActions, HowToPlayButton, type ThemeMode } from "./components/GameHeader";
import Icon, { type IconName } from "./components/Icon";
import SpyGame from "./games/SpyGame";
import TabooGame from "./games/TabooGame";
import WouldYouRatherGame from "./games/WouldYouRatherGame";

type GameId = "spy" | "taboo" | "choice";

const games: {
  id: GameId;
  title: string;
  description: string;
  instructions: string;
  icon: IconName;
  players: string;
  theme: string;
}[] = [
  {
    id: "spy",
    title: "مافيا",
    description: "اسألوا بعض واكتشفوا مين من المافيا.",
    instructions: "مرّروا الهاتف لمعرفة الأدوار، ثم اكتشفوا أفراد المافيا.",
    icon: "mafia",
    players: "٣–١٠ لاعبين",
    theme: "game-art-spy",
  },
  {
    id: "taboo",
    title: "الممنوعات",
    description: "خلّ فريقك يخمّن الكلمة.. بدون الكلمات الممنوعة!",
    instructions: "اشرح الكلمة لفريقك وتجنب الكلمات الممنوعة.",
    icon: "taboo",
    players: "فريقان",
    theme: "game-art-taboo",
  },
  {
    id: "choice",
    title: "لو خيروك؟",
    description: "اختيارات صعبة، ضحك كثير، ونقاشات ما تخلص.",
    instructions: "اختاروا بين خيارين وناقشوا اختياراتكم.",
    icon: "choice",
    players: "٢+ لاعبين",
    theme: "game-art-choice",
  },
];

interface HomePageProps {
  onSelect: (game: GameId) => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

function HomePage({ onSelect, theme, muted, onToggleTheme, onToggleMute }: HomePageProps) {
  return (
    <main className="home-page" dir="rtl">
      <header className="home-header">
        <a className="brand" href="#" aria-label="لمّة أصحاب - الرئيسية">
          <img className="brand-logo" src="/friends-logo.png" alt="" />
          <span><strong>لَمّة أصحاب</strong><small>اللعب أحلى مع بعض</small></span>
        </a>
        <div className="home-header-actions">
          <HowToPlayButton
            title="كيف تلعب؟"
            content={"مافيا: مرّروا الهاتف ليعرف كل لاعب دوره، ثم ناقشوا واكشفوا أفراد المافيا.\nالممنوعات: اشرحوا الكلمة لفريقكم دون قول الكلمات الممنوعة، واجمعوا النقاط قبل انتهاء الوقت.\nلو خيروك: اختاروا أحد الخيارين، ثم ناقشوا اختياراتكم."}
          />
          <HeaderActions theme={theme} muted={muted} onToggleTheme={onToggleTheme} onToggleMute={onToggleMute} />
        </div>
      </header>

      <div className="home-content">
        <section className="welcome-hero">
          <div className="hero-copy">
            <span className="hero-tag"><span>✦</span> جمعتكم صارت أحلى</span>
            <h1>الضحكة تبدأ<br /><span>من هنا.</span></h1>
            <p>ألعاب خفيفة، تحديات حماسية، وذكريات حلوة مع أصحابك. اختاروا لعبة وابدأوا فوراً!</p>
            <a className="hero-cta" href="#games">اختاروا لعبتكم <span>↓</span></a>
            <div className="hero-social-proof"><span className="avatar-stack"><i>م</i><i>ن</i><i>س</i></span><span>كل اللي تحتاجونه هو هاتف واحد ورفقة حلوة</span></div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <span className="hero-glow" />
            <span className="hero-spark spark-one">✦</span>
            <span className="hero-spark spark-two">✳</span>
            <span className="hero-spark spark-three">✦</span>
            <div className="hero-orbit orbit-a" />
            <div className="hero-orbit orbit-b" />
            <div className="hero-phone">
              <div className="phone-camera" />
              <div className="phone-card phone-card-one"><span>لعبة المافيا</span><Icon name="mafia" /></div>
              <div className="phone-card phone-card-two"><span>لو خيروك؟</span><Icon name="choice" /></div>
              <div className="phone-card phone-card-three"><span>الممنوعات</span><Icon name="taboo" /></div>
              <span className="phone-caption">لمّة واحدة.. لعب كثير</span>
            </div>
            <span className="floating-emoji emoji-one">🎉</span>
            <span className="floating-emoji emoji-two">🎲</span>
          </div>
        </section>

        <section className="games-section" id="games" aria-labelledby="games-title">
          <div className="section-heading">
            <div><span className="section-kicker">اختاروا وابدأوا</span><h2 id="games-title">ألعاب اللمّة <span>✨</span></h2></div>
            <span className="games-available">٣ ألعاب متاحة</span>
          </div>
          <div className="games-grid">
            {games.map((game, index) => (
              <article className={`home-game-card ${index === 0 ? "featured-game" : ""}`} key={game.id}>
                <div className={`game-card-visual ${game.theme}`}>
                  <span className="game-card-glow" />
                  <span className="game-art-icon"><Icon name={game.icon} /></span>
                  <span className="game-art-label">{game.players}</span>
                  <span className="visual-doodle doodle-one">✦</span>
                  <span className="visual-doodle doodle-two">✧</span>
                </div>
                <div className="home-game-body">
                  <div className="game-card-title"><h3>{game.title}</h3><span className="available-tag">متاحة</span></div>
                  <p>{game.description}</p>
                  <div className="game-instructions">
                    <span className="game-instructions-icon"><Icon name="help" /></span>
                    <span>{game.instructions}</span>
                  </div>
                  <button className="play-button" type="button" onClick={() => onSelect(game.id)}>العب الآن <span>←</span></button>
                </div>
              </article>
            ))}
            <article className="home-game-card coming-card">
              <div className="coming-icon">?</div>
              <span className="coming-label">قريباً</span>
              <h3>كيف تعرفني؟</h3>
              <p>أسئلة تكشف مين يعرفك أكثر بين أصحابك.</p>
              <span className="coming-note">نحضّرها لكم بكل حب <span>💜</span></span>
            </article>
          </div>
        </section>
        <footer className="home-footer"><span>صنعت اللمّة عشانكم</span><span>💜</span><span>العبوا، اضحكوا، وخلّوا اللحظة أحلى</span></footer>
      </div>
    </main>
  );
}

export default function App() {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => readPreference("lama-theme") === "dark" ? "dark" : "light");
  const [muted, setMuted] = useState(() => readPreference("lama-muted") === "true");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#211e2a" : "#fffdf7");
    writePreference("lama-theme", theme);
  }, [theme]);

  useEffect(() => {
    writePreference("lama-muted", String(muted));
  }, [muted]);

  const preferences = {
    theme,
    muted,
    onToggleTheme: () => setTheme((current) => current === "light" ? "dark" : "light"),
    onToggleMute: () => setMuted((current) => !current),
  };

  if (activeGame === "spy") return <SpyGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "taboo") return <TabooGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "choice") return <WouldYouRatherGame onBack={() => setActiveGame(null)} {...preferences} />;
  return <HomePage onSelect={setActiveGame} {...preferences} />;
}

function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.warn(`تعذر قراءة التفضيل ${key} من التخزين المحلي.`, error);
    return null;
  }
}

function writePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`تعذر حفظ التفضيل ${key} في التخزين المحلي.`, error);
  }
}

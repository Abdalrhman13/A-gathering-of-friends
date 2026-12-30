import { useEffect, useState } from "react";
import { HeaderActions, HowToPlayButton, type ThemeMode } from "./components/GameHeader";
import Icon, { type IconName } from "./components/Icon";
import SpyGame from "./games/SpyGame";
import TabooGame from "./games/TabooGame";
import WouldYouRatherGame from "./games/WouldYouRatherGame";
import HexGame from "./games/HexGame";
import PhotoChallengeGame from "./games/PhotoChallengeGame";
import SeerahGame from "./games/SeerahGame";
import CapitalsGame from "./games/CapitalsGame";
import FirstWordGame from "./games/FirstWordGame";
import LogoMatchGame from "./games/LogoMatchGame";
import FillBlankGame from "./games/FillBlankGame";
import AnimalWorldGame from "./games/AnimalWorldGame";
import TopicQuizGame from "./games/TopicQuizGame";
import { economyQuestions } from "./data/economyQuestions";
import { carQuestions } from "./data/carQuestions";
import { generalKnowledgeQuestions } from "./data/generalKnowledgeQuestions";

type GameId = "spy" | "taboo" | "choice" | "hex" | "photo" | "seerah" | "capitals" | "firstword" | "logos" | "blank" | "animals" | "economy" | "cars" | "general";
type GameCategory = "gathering" | "culture" | "words";

const games: {
  id: GameId;
  category: GameCategory;
  title: string;
  description: string;
  instructions: string;
  icon: IconName;
  players: string;
  theme: string;
}[] = [
  {
    id: "spy",
    category: "gathering",
    title: "مافيا",
    description: "اسألوا بعض واكتشفوا مين من المافيا.",
    instructions: "مرّروا الهاتف لمعرفة الأدوار، ثم اكتشفوا أفراد المافيا.",
    icon: "mafia",
    players: "٣–١٠ لاعبين",
    theme: "game-art-spy",
  },
  {
    id: "taboo",
    category: "gathering",
    title: "الممنوعات",
    description: "خلّ فريقك يخمّن الكلمة.. بدون الكلمات الممنوعة!",
    instructions: "اشرح الكلمة لفريقك وتجنب الكلمات الممنوعة.",
    icon: "taboo",
    players: "فريقان",
    theme: "game-art-taboo",
  },
  {
    id: "choice",
    category: "gathering",
    title: "لو خيروك؟",
    description: "اختيارات صعبة، ضحك كثير، ونقاشات ما تخلص.",
    instructions: "اختاروا بين خيارين وناقشوا اختياراتكم.",
    icon: "choice",
    players: "٢+ لاعبين",
    theme: "game-art-choice",
  },
  {
    id: "hex",
    category: "culture",
    title: "الخلية",
    description: "تحدّي معلومات بين فريقين؛ جاوبوا صح واكسبوا خلايا اللوحة.",
    instructions: "اختاروا خلية، جاوبوا عن سؤالها، واجمعوا النقاط للفوز.",
    icon: "hex",
    players: "فريقان",
    theme: "game-art-hex",
  },
  {
    id: "photo",
    category: "gathering",
    title: "تحدي الصور",
    description: "واحد ضد واحد! خمّن صورة منافسك السرية قبل أن يخمّن صورتك.",
    instructions: "أنشئ تحدياً وشارك الرمز، ثم اسأل وخمّن بالتناوب.",
    icon: "photo",
    players: "لاعبان أونلاين",
    theme: "game-art-photo",
  },
  {
    id: "seerah",
    category: "culture",
    title: "تحدي السيرة النبوية",
    description: "اختبروا معلوماتكم في محطات من السيرة النبوية.",
    instructions: "اختاروا مستوى الصعوبة أو العبوا كفريقين، وأجيبوا قبل انتهاء الوقت.",
    icon: "hex",
    players: "فردي أو فريقان",
    theme: "game-art-seerah",
  },
  {
    id: "capitals",
    category: "culture",
    title: "عواصم الدول",
    description: "هل تعرفون عواصم العالم؟ اختبروا معلوماتكم في جولات سريعة.",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم أجيبوا بالتناوب.",
    icon: "photo",
    players: "فردي أو فريقان",
    theme: "game-art-capitals",
  },
  {
    id: "firstword",
    category: "words",
    title: "أول كلمة",
    description: "تحدي سرعة الكلمات بين فريقين.. لا مجال للتردد!",
    instructions: "سمّوا كلمة تبدأ بالحرف المطلوب ضمن الفئة قبل انتهاء الوقت.",
    icon: "choice",
    players: "فريقان",
    theme: "game-art-firstword",
  },
  {
    id: "logos",
    category: "culture",
    title: "تحدي الشعارات",
    description: "شعاران متشابهان.. هل تكتشفون النسخة المطابقة؟",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم طابقوا الشعار بالتناوب.",
    icon: "logos",
    players: "فردي أو فريقان",
    theme: "game-art-logos",
  },
  {
    id: "blank",
    category: "words",
    title: "أكمل الفراغ",
    description: "نصوص شعرية، حكم، أقوال وأمثال.. هل تكملها؟",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم أجيبوا بالتناوب.",
    icon: "blank",
    players: "فردي أو فريقان",
    theme: "game-art-blank",
  },
  {
    id: "animals",
    category: "culture",
    title: "عالم الحيوان",
    description: "أسئلة متنوعة عن الحيوانات بشكل عام.",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم أجيبوا بالتناوب.",
    icon: "animals",
    players: "فردي أو فريقان",
    theme: "game-art-animals",
  },
  {
    id: "economy",
    category: "culture",
    title: "اقتصاد وتكنولوجيا",
    description: "أسئلة متنوعة عن الشركات والاقتصاد والمال والأعمال والتكنولوجيا.",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم أجيبوا بالتناوب.",
    icon: "economy",
    players: "فردي أو فريقان",
    theme: "game-art-economy",
  },
  {
    id: "cars",
    category: "culture",
    title: "سيارات",
    description: "أسئلة متنوعة عن السيارات.",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم أجيبوا بالتناوب.",
    icon: "cars",
    players: "فردي أو فريقان",
    theme: "game-art-cars",
  },
  {
    id: "general",
    category: "culture",
    title: "معلومات عامة",
    description: "أسئلة متنوعة عن الثقافة والسياسة والاقتصاد وغيرها.",
    instructions: "العبوا فردياً أو بفريقين؛ أدخلوا اسمَي الفريقين ثم أجيبوا بالتناوب.",
    icon: "general",
    players: "فردي أو فريقان",
    theme: "game-art-general",
  },
];

const gameImages: Record<GameId, string> = {
  spy: "/mafia-logo.png",
  taboo: "/taboo-logo.svg",
  choice: "/would-you-rather-logo.png",
  hex: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1000",
  photo: "https://images.unsplash.com/photo-1606978806545-6db3922fd1af?w=1000",
  seerah: "/seerah-mosque.png",
  capitals: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1000",
  firstword: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1000",
  logos: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=1000",
  blank: "https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=1000",
  animals: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=1000",
  economy: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000",
  cars: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000",
  general: "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1000",
};

const gameCategories: { id: GameCategory; label: string }[] = [
  { id: "gathering", label: "ألعاب اللمّة" },
  { id: "culture", label: "ثقافة ومعرفة" },
  { id: "words", label: "كلمات وسرعة" },
];

interface HomePageProps {
  onSelect: (game: GameId) => void;
  theme: ThemeMode;
  muted: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
}

function GameCardVisual({ game }: { game: (typeof games)[number] }) {
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className={`game-card-visual ${game.theme} ${imageFailed ? "" : "with-image"}`}>
      {!imageFailed ? (
        <>
          <img
            className={`game-card-image ${imageLoaded ? "is-loaded" : ""}`}
            src={gameImages[game.id]}
            alt=""
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
          />
          <span className="game-card-image-overlay" aria-hidden="true" />
        </>
      ) : (
        <>
          <span className="game-card-glow" />
          <span className="game-art-icon"><Icon name={game.icon} /></span>
        </>
      )}
      <span className="game-art-label">{game.players}</span>
      <span className="visual-doodle doodle-one">✦</span>
      <span className="visual-doodle doodle-two">✧</span>
    </div>
  );
}

function HomePage({ onSelect, theme, muted, onToggleTheme, onToggleMute }: HomePageProps) {
  const [selectedCategory, setSelectedCategory] = useState<GameCategory | "all">("all");
  const visibleCategories = selectedCategory === "all"
    ? gameCategories
    : gameCategories.filter((category) => category.id === selectedCategory);
  const visibleGames = selectedCategory === "all"
    ? games
    : games.filter((game) => game.category === selectedCategory);
  const sectionTitle = gameCategories.find((category) => category.id === selectedCategory)?.label ?? "ألعاب اللمّة";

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
            content={"مافيا: مرّروا الهاتف ليعرف كل لاعب دوره، ثم ناقشوا واكشفوا أفراد المافيا.\nالممنوعات: اشرحوا الكلمة لفريقكم دون قول الكلمات الممنوعة، واجمعوا النقاط قبل انتهاء الوقت.\nلو خيروك: مرّروا الهاتف بين اللاعبين وصوّتوا سراً، ثم ناقشوا النتيجة.\nالخلية: اختاروا خلية وأجيبوا عن سؤالها؛ الإجابة الصحيحة تكسب الفريق نقاطها.\nتحدي الصور: أنشئوا لعبة برمز، ثم اسألوا أسئلة نعم أو لا وخمّنوا بطاقة المنافس.\nتحدي السيرة النبوية: اختاروا مستوى الصعوبة أو العبوا بفريقين وأجيبوا قبل انتهاء المؤقت.\nعواصم الدول: اختاروا العاصمة الصحيحة من أربعة خيارات خلال ١٥ ثانية.\nأول كلمة: سمّوا كلمة تبدأ بالحرف المطلوب ضمن الفئة، وسجّلوا النقاط للفريق.\nتحدي الشعارات: طابقوا الشعار المرجعي مع إحدى النسختين قبل انتهاء الوقت.\nأكمل الفراغ: اختاروا الكلمة المناسبة لإكمال البيت الشعري أو المثل.\nعالم الحيوان: أجيبوا عن الأسئلة واكتشفوا معلومات عن الحيوانات.\nاقتصاد وتكنولوجيا: أجيبوا عن أسئلة متنوعة في عالم المال والأعمال والتقنية.\nسيارات: اختبروا معلوماتكم عن المحركات وأنظمة السيارات.\nمعلومات عامة: أجيبوا عن أسئلة متنوعة في الثقافة والجغرافيا والعلوم والتاريخ والاقتصاد."}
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
            <div><span className="section-kicker">اختاروا وابدأوا</span><h2 id="games-title">{sectionTitle} <span>✨</span></h2></div>
            <span className="games-available">{visibleGames.length} ألعاب متاحة</span>
          </div>
          <div className="category-tabs" role="group" aria-label="تصفية الألعاب حسب الفئة">
            <button
              className={`category-tab ${selectedCategory === "all" ? "is-active" : ""}`}
              type="button"
              aria-pressed={selectedCategory === "all"}
              onClick={() => setSelectedCategory("all")}
            >
              الكل
            </button>
            {gameCategories.map((category) => (
              <button
                className={`category-tab ${selectedCategory === category.id ? "is-active" : ""}`}
                type="button"
                key={category.id}
                aria-pressed={selectedCategory === category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.label}
              </button>
            ))}
          </div>
          <div id="games-all" className="game-category-list">
            {visibleCategories.map((group) => {
              const categoryGames = games.filter((game) => game.category === group.id);
              return (
                <section className="game-category-group" key={group.id} aria-labelledby={`category-${group.id}`}>
                  <div className="game-category-heading">
                    <h3 id={`category-${group.id}`}>{group.label}</h3>
                    <span>{categoryGames.length} ألعاب</span>
                  </div>
                  <div className="games-grid">
                    {categoryGames.map((game) => (
                      <article className={`home-game-card ${game.id === "spy" ? "featured-game" : ""}`} key={game.id}>
                        <GameCardVisual game={game} />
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
                  </div>
                </section>
              );
            })}
            {selectedCategory === "all" && (
              <section className="game-category-group" aria-labelledby="category-coming">
                <div className="game-category-heading">
                  <h3 id="category-coming">قريباً</h3>
                </div>
                <div className="games-grid">
                  <article className="home-game-card coming-card">
                    <div className="coming-icon">?</div>
                    <span className="coming-label">قريباً</span>
                    <h3>كيف تعرفني؟</h3>
                    <p>أسئلة تكشف مين يعرفك أكثر بين أصحابك.</p>
                    <span className="coming-note">نحضّرها لكم بكل حب <span>💜</span></span>
                  </article>
                </div>
              </section>
            )}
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
  if (activeGame === "hex") return <HexGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "photo") return <PhotoChallengeGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "seerah") return <SeerahGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "capitals") return <CapitalsGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "firstword") return <FirstWordGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "logos") return <LogoMatchGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "blank") return <FillBlankGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "animals") return <AnimalWorldGame onBack={() => setActiveGame(null)} {...preferences} />;
  if (activeGame === "economy") {
    return (
      <TopicQuizGame
        title="اقتصاد وتكنولوجيا"
        description="أسئلة متنوعة عن الشركات والاقتصاد والمال والأعمال والتكنولوجيا."
        rules="أجيبوا عن أسئلة متنوعة في الاقتصاد والمال والأعمال والتكنولوجيا. لكل سؤال ١٥ ثانية، وتضم الجولة ١٠ أسئلة مع معلومة قصيرة بعد كل إجابة."
        eyebrow="ثقافة ومعرفة"
        themeClass="economy-theme"
        icon="economy"
        questions={economyQuestions}
        fallbackImage="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000"
        resultEmoji="📊"
        onBack={() => setActiveGame(null)}
        {...preferences}
      />
    );
  }
  if (activeGame === "cars") {
    return (
      <TopicQuizGame
        title="سيارات"
        description="أسئلة متنوعة عن السيارات."
        rules="أجيبوا عن أسئلة متنوعة عن السيارات. لكل سؤال ١٥ ثانية، وتضم الجولة ١٠ أسئلة مع معلومة قصيرة بعد كل إجابة."
        eyebrow="ثقافة ومعرفة"
        themeClass="cars-theme"
        icon="cars"
        questions={carQuestions}
        fallbackImage="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1000"
        resultEmoji="🚘"
        onBack={() => setActiveGame(null)}
        {...preferences}
      />
    );
  }
  if (activeGame === "general") {
    return (
      <TopicQuizGame
        title="معلومات عامة"
        description="أسئلة متنوعة عن الثقافة والسياسة والاقتصاد وغيرها."
        rules="أجيبوا عن أسئلة متنوعة في الثقافة والجغرافيا والعلوم والتاريخ والاقتصاد. لكل سؤال ١٥ ثانية، وتضم الجولة ١٠ أسئلة مع معلومة قصيرة بعد كل إجابة."
        eyebrow="ثقافة ومعرفة"
        themeClass="general-theme"
        icon="general"
        questions={generalKnowledgeQuestions}
        fallbackImage="https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=1000"
        resultEmoji="🌍"
        onBack={() => setActiveGame(null)}
        {...preferences}
      />
    );
  }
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

import type { GraphicsQuality } from "../game/types";

interface StartScreenProps {
  quality: GraphicsQuality;
  ready: boolean;
  onQualityChange: (quality: GraphicsQuality) => void;
  onStart: () => void;
  onBack: () => void;
}

export default function StartScreen({ quality, ready, onQualityChange, onStart, onBack }: StartScreenProps) {
  return (
    <main className="start-layer">
      <button className="start-back-button" type="button" onClick={onBack}>
        <span aria-hidden="true">→</span> صالة الألعاب
      </button>
      <section className="start-card" aria-labelledby="gameTitle">
        <div className="start-copy">
          <p className="game-kicker"><span className="kicker-mark" /> سباق محترف · حلبة المرسى</p>
          <h1 id="gameTitle">فورد<br /><span>موستنج GT</span></h1>
          <p className="start-description">
            حلبة سباق احترافية بسطح إسفلت واقعي، وممرات سباق، ومدرجات، ومناطق تجاوز مشوقة.
          </p>
          <div className="start-actions">
            <button className="start-button" type="button" onClick={onStart} disabled={!ready}>
              ابدأ القيادة <span aria-hidden="true">←</span>
            </button>
            <label className="quality-picker">
              <span>جودة الرسوم</span>
              <select value={quality} onChange={(event) => onQualityChange(event.target.value as GraphicsQuality)}>
                <option value="low">خفيفة</option>
                <option value="medium">متوازنة</option>
                <option value="quality">عالية</option>
              </select>
            </label>
          </div>
          <div className="start-controls">
            <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> أو الأسهم للقيادة</span>
            <span><kbd>C</kbd> تبديل الكاميرا</span>
            <span><kbd>L</kbd> المصابيح</span>
            <span><kbd>H</kbd> البوق</span>
            <span><kbd>R</kbd> إعادة السيارة</span>
          </div>
        </div>
        <aside className="start-art" aria-label="مدينة ساحلية تحيط بها الجبال">
          <div className="art-sun" />
          <div className="art-mountain mountain-back" />
          <div className="art-mountain mountain-front" />
          <div className="art-sea" />
          <div className="art-road">
            <span className="road-dash" />
            <span className="road-dash" />
            <span className="road-dash" />
          </div>
          <div className="art-car"><i /><i /><i /><i /></div>
          <span className="art-place">٤١° · على الساحل</span>
          <span className="art-edition">دروب المرسى <b>01</b></span>
        </aside>
      </section>
      <p className="start-footnote">استكشف المدينة بالقيادة الحرة — لا سباق، ولا استعجال.</p>
    </main>
  );
}

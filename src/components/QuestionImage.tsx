import { useState } from "react";

interface QuestionImageProps {
  src?: string;
  alt: string;
  fallback: string;
}

export default function QuestionImage({ src, alt, fallback }: QuestionImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!src);

  return (
    <div className={`question-image-frame ${failed ? "has-fallback" : ""}`} role="img" aria-label={alt}>
      {!loaded && !failed && <span className="question-image-skeleton" aria-hidden="true" />}
      {failed ? (
        <span className="question-image-fallback" aria-hidden="true">{fallback}</span>
      ) : (
        <img
          className={`question-image ${loaded ? "is-loaded" : ""}`}
          src={src}
          alt=""
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

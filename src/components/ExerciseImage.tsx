import { useLayoutEffect, useRef, useState } from 'react';
import { IMAGES, imageSources, isAnimated } from '../data/images';
import { useI18n } from '../i18n/I18n';
import { Pause, Play } from './Icons';

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

/**
 * Animación de StrengthLog del ejercicio, con su crédito y el enlace a la página de donde sale.
 *
 * Un GIF no se puede detener, así que pausar dibuja el cuadro actual en un canvas y lo muestra en su lugar;
 * el GIF sigue cargado detrás y al reanudar vuelve a verse. Con "reducir movimiento" empieza en pausa.
 * Si la versión del CDN no carga, prueba el archivo original; si tampoco, deja el enlace a StrengthLog.
 * Quien la usa le pone key={exerciseId}, para que cada ejercicio empiece de cero.
 */
export function ExerciseImage({ exerciseId, name }: { exerciseId: string; name: string }) {
  const { t, lang } = useI18n();
  const image = IMAGES[exerciseId];
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animated = image ? isAnimated(image) : false;
  const frozen = animated && loaded && paused;

  // Antes de pintar, para que al pausar no se vea un cuadro vacío.
  useLayoutEffect(() => {
    if (!frozen) return;
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d')?.drawImage(img, 0, 0);
  }, [frozen]);

  if (!image) return null;
  const sources = imageSources(image);
  const failed = attempt >= sources.length;
  const alt = animated ? t.imageAlt(name) : t.imageAltStatic(name);
  const note = image.note?.[lang] ?? (image.near ? t.imageNear : null);
  const toggleLabel = paused ? t.imagePlay : t.imagePause;

  return (
    <figure className="fimg">
      <div className={`fimg__frame${failed ? ' fimg__frame--failed' : ''}`}>
        {failed ? (
          <p className="fimg__failed">
            {t.imageFailed}{' '}
            <a href={image.page} target="_blank" rel="noopener noreferrer">
              {t.imageSeeOn}
            </a>
          </p>
        ) : (
          <>
            <img
              key={sources[attempt]}
              ref={imgRef}
              src={sources[attempt]}
              alt={alt}
              decoding="async"
              hidden={frozen}
              onLoad={() => setLoaded(true)}
              onError={() => {
                setLoaded(false);
                setAttempt((a) => a + 1);
              }}
            />
            {animated && <canvas ref={canvasRef} className="fimg__still" hidden={!frozen} role="img" aria-label={alt} />}
            {!loaded && (
              <span className="fimg__loading" aria-hidden="true">
                {t.imageLoading}
              </span>
            )}
            {animated && loaded && (
              <button
                type="button"
                className="fimg__toggle"
                onClick={() => setPaused((p) => !p)}
                aria-label={toggleLabel}
                title={toggleLabel}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
          </>
        )}
      </div>
      <figcaption className="fimg__caption">
        {note && <span className="fimg__note">{note}</span>}
        <span>
          {animated ? t.imageCreditAnimated : t.imageCreditStatic}:{' '}
          <a href={image.page} target="_blank" rel="noopener noreferrer">
            StrengthLog
          </a>
        </span>
      </figcaption>
    </figure>
  );
}

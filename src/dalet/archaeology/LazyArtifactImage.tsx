import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Coins,
  FileText,
  Landmark,
  ScrollText,
  Sparkles,
  Stamp,
} from 'lucide-react';
import type { ArchaeologyArtifactRecord } from './contracts';

interface LazyArtifactImageProps {
  artifact: ArchaeologyArtifactRecord;
  aspectClassName?: string;
  priority?: boolean;
}

function ArchivalVectorPlate({
  artifact,
}: {
  artifact: ArchaeologyArtifactRecord;
}) {
  const Icon =
    artifact.category === 'manuscrito'
      ? ScrollText
      : artifact.category === 'inscricao'
        ? FileText
        : artifact.category === 'moeda'
          ? Coins
          : artifact.category === 'monumento'
            ? Landmark
            : artifact.category === 'ruina'
              ? Building2
              : artifact.category === 'ceramica'
                ? Stamp
                : Sparkles;

  return (
    <div className="w-full h-full bg-[#EFECE3] flex flex-col justify-between p-4 text-[#2C3B24] relative overflow-hidden dark:bg-[#19201D] dark:text-[#82D0C2]">
      {/* Grade museológica sutil */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
        viewBox="0 0 400 300"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <rect
          x="14"
          y="14"
          width="372"
          height="272"
          fill="none"
          className="stroke-[#A6843E] dark:stroke-[#DFB85C]"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <line x1="14" y1="64" x2="386" y2="64" className="stroke-[#C5BEAA] dark:stroke-[#424E47]" strokeWidth="0.75" />
        <line x1="14" y1="242" x2="386" y2="242" className="stroke-[#C5BEAA] dark:stroke-[#424E47]" strokeWidth="0.75" />
      </svg>

      <div className="relative flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.16em] text-[#5C6458] dark:text-[#9AA39C]">
        <span>{artifact.catalogCode}</span>
        <span>{artifact.testament}</span>
      </div>

      <div className="relative my-auto flex flex-col items-center text-center px-3 py-2">
        <div className="w-11 h-11 rounded-lg bg-[#F8F6F0] border border-[#D4CEBE] flex items-center justify-center mb-2.5 dark:bg-[#242B27] dark:border-[#3A453F]">
          <Icon className="w-5 h-5 text-[#A6843E] dark:text-[#DFB85C]" />
        </div>
        <p className="font-serif text-base font-semibold text-[#1D2618] leading-snug line-clamp-2 dark:text-[#F0EDE4]">
          {artifact.title}
        </p>
        <p className="text-[11px] font-mono text-[#5C6458] mt-1 tabular-nums dark:text-[#C2C7C0]">
          {artifact.datingLabel.split('(')[0].trim()}
        </p>
      </div>

      <div className="relative flex items-center justify-between text-[10px] text-[#5C6458] truncate dark:text-[#9AA39C]">
        <span className="truncate">{artifact.museumOrInstitution}</span>
      </div>
    </div>
  );
}

/**
 * Carrega fotografias museológicas sob demanda via IntersectionObserver + loading="lazy"
 * e fornece placa vetorial arquivística se o registro não tiver foto ou se houver falha de rede.
 */
export function LazyArtifactImage({
  artifact,
  aspectClassName = 'aspect-[4/3]',
  priority = false,
}: LazyArtifactImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [artifact.id, artifact.imageUrl]);

  useEffect(() => {
    if (priority || !artifact.imageUrl || shouldLoad) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '140px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [artifact.imageUrl, priority, shouldLoad]);

  const showPhoto = Boolean(artifact.imageUrl && shouldLoad && !hasError);

  return (
    <div
      ref={containerRef}
      className={`${aspectClassName} w-full bg-[#ECE8DE] overflow-hidden relative border-b border-[#E6E4DC] dark:bg-[#19201D] dark:border-[#323B36]`}
    >
      {showPhoto ? (
        <img
          src={artifact.imageUrl}
          alt={artifact.title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          width={960}
          height={717}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <ArchivalVectorPlate artifact={artifact} />
      )}
    </div>
  );
}

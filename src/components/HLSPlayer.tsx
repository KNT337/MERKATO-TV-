import Hls from 'hls.js';
import { Radio, Tv } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Language } from '../types';
import { getSafeMediaUrl } from '../utils/format';

interface HLSPlayerProps {
  streamUrl: string;
  isLive: boolean;
  programTitle: string;
  presenterName: string;
  lang: Language;
  poster?: string;
}

export const HLSPlayer: React.FC<HLSPlayerProps> = ({
  streamUrl,
  isLive,
  programTitle,
  presenterName,
  lang,
  poster,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [streamError, setStreamError] = useState<string | null>(null);
  const safeUrl = getSafeMediaUrl(streamUrl);

  useEffect(() => {
    setStreamError(null);
    const video = videoRef.current;
    if (!video || !safeUrl) return;

    let hls: Hls | null = null;
    if (safeUrl.endsWith('.m3u8') && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true });
      hls.loadSource(safeUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          setStreamError(
            lang === 'am'
              ? 'የቀጥታ ቪዲዮ ስርጭቱን መጫን አልተቻለም። እባክዎ የስርጭት ሊንኩን ያረጋግጡ።'
              : 'Unable to load the configured video stream. Please verify the HLS stream URL in Admin Live TV settings.'
          );
        }
      });
    } else {
      video.src = safeUrl;
    }

    return () => {
      if (hls) hls.destroy();
    };
  }, [safeUrl, lang]);

  if (!safeUrl || streamError) {
    return (
      <div className="relative aspect-video bg-[#172D45] rounded-xl overflow-hidden flex flex-col items-center justify-center text-center p-6 sm:p-10 text-white border border-[#172D45]">
        {poster && (
          <img
            src={poster}
            alt={programTitle}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 max-w-lg">
          <div className="w-16 h-16 rounded-2xl bg-[#F7941D] text-white flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Tv className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F7941D] mb-2">
            <Radio className="w-3.5 h-3.5" />
            <span>Merkato TV Shopping · መርካቶ ቲቪ ገበያ</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
            {streamError
              ? streamError
              : lang === 'am'
                ? 'የቀጥታ የግብይት ስርጭታችን እዚህ ይታያል።'
                : 'Our live shopping broadcast will be available here.'}
          </h2>
          <p className="text-sm text-white/80">
            {lang === 'am'
              ? 'የHLS ስርጭት ሊንክ በአድሚን ዳሽቦርድ ሲገባ ቀጥታ ስርጭቱ ወዲያውኑ ይጀምራል። ከስር ወይም በጎን የቀረበውን ምርት መግዛት ይችላሉ።'
              : 'Configure a live HLS (.m3u8) or MP4 stream URL in the Admin Live TV panel to broadcast here. Meanwhile, explore the currently featured demonstration product alongside this player.'}
          </p>

          <div className="mt-5 pt-4 border-t border-white/15 text-xs text-white/75">
            <span>{programTitle}</span>
            {presenterName && (
              <>
                <span className="mx-2">·</span>
                <span>{presenterName}</span>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-[#E8EBF0] dark:border-[#243850]">
      <video
        ref={videoRef}
        controls
        playsInline
        poster={poster}
        className="w-full h-full object-contain"
      />
      {isLive && (
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#E87500] text-white text-xs font-bold tracking-wider inline-flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5" />
          <span>LIVE</span>
        </div>
      )}
    </div>
  );
};

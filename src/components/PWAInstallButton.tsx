import React, {useState} from 'react';
import {Download, WifiOff, X} from 'lucide-react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';
import {soundEngine} from '../utils/sound';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          soundEngine.playClick();
          install();
        }}
        className={`retro-btn-sm bg-[#E5A93B] text-[#1E1B18] rounded-xl inline-flex items-center gap-1.5 font-[var(--font-display)] whitespace-nowrap shrink-0 ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
        }`}
        aria-label="Install Retro Card Club"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Install' : 'Install Club App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowIOSGuide(true);
          }}
          className={`retro-btn-sm bg-[#F6EFE2] text-[#1E1B18] rounded-xl inline-flex items-center gap-1.5 font-[var(--font-display)] whitespace-nowrap shrink-0 ${
            compact ? 'px-2.5 py-1.5 text-xs' : 'px-4 py-2.5 text-sm'
          }`}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{compact ? 'Add App' : 'Install on iPhone'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-2xl retro-lounge-panel p-5">
              <div className="flex items-start justify-between gap-3 pb-2 border-b-2 border-[#EAB64D]/45">
                <h3 className="font-[var(--font-display)] text-lg leading-tight text-[#FCE08B]">
                  Add Retro Card Club
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg retro-lounge-close"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="mt-3 text-sm font-medium leading-relaxed text-[#F6EFE2]/85">
                Install the Retro Card Club icon onto your home screen for full-screen lounge play:
              </p>
              <ol className="mt-3 space-y-2 text-sm font-semibold text-[#F6EFE2]">
                <li>1. Tap the Share button in Safari&apos;s toolbar.</li>
                <li>2. Scroll down and tap Add to Home Screen.</li>
                <li>3. Tap Add to launch with our splash screen and icon.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full retro-btn bg-[#D95D39] text-[#F6EFE2] rounded-xl py-2.5 font-[var(--font-display)] text-sm"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#E5A93B] text-[#1E1B18] retro-panel-sm px-3 py-2 text-xs font-bold">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Offline Lounge Mode · Progress Saved Locally</span>
    </div>
  );
};

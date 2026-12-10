import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'inline';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'inline' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  const isWrappedInFrame =
    typeof window !== 'undefined' &&
    (window.self !== window.top || window.location.hostname.includes('aistudio.google'));

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={
          variant === 'sidebar'
            ? 'w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:bg-[#234738] transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#1E1C19] text-white rounded-lg hover:opacity-90 transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        Uygulamayı Yükle
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowGuide(true)}
        className={
          variant === 'sidebar'
            ? 'w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium border border-[#DDD5C5] bg-[#FAF8F2] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-[#DDD5C5] bg-[#FAF8F2] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Smartphone className="w-4 h-4 shrink-0" />
        {isIOS ? 'iPhone / iPad’e Kur' : 'Cihaza Kur'}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 no-print">
          <div className="w-full max-w-md rounded-xl bg-[#FCFBF7] border border-[#E2DACB] p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-semibold font-display text-[#1E1C19]">
              {isIOS ? 'iPhone / iPad Ana Ekranına Ekle' : 'Uygulamayı Cihaza Kur'}
            </h3>
            {isIOS ? (
              <ol className="space-y-2 text-sm text-[#57524A] list-decimal list-inside">
                <li>
                  Bağlantıyı doğrudan <strong className="text-[#1E1C19]">Safari</strong> ile açın (WhatsApp içi tarayıcıdan çıkın).
                </li>
                <li>
                  Safari araç çubuğundaki <strong className="text-[#1E1C19]">Paylaş</strong> simgesine dokunun.
                </li>
                <li>
                  Aşağı kaydırıp <strong className="text-[#1E1C19]">Ana Ekrana Ekle</strong> →{' '}
                  <strong className="text-[#1E1C19]">Ekle</strong> deyin.
                </li>
              </ol>
            ) : isWrappedInFrame ? (
              <div className="space-y-2.5 text-sm text-[#57524A]">
                <p>
                  Şu anda sayfa <strong className="text-[#1E1C19]">AI Studio önizleme çerçevesi</strong> içinde açık olduğu için tarayıcı menüsünden “Yükle” derseniz Planlayıcı yerine AI Studio kurulur.
                </p>
                <p>
                  Bağlantıyı kendi başına yeni bir Chrome sekmesinde açtığınızda doğrudan{' '}
                  <strong className="text-[#1E1C19]">Planlayıcı</strong> olarak yüklenebilir.
                </p>
              </div>
            ) : (
              <div className="space-y-2 text-sm text-[#57524A]">
                <p>
                  Uygulamayı Android telefonunuza veya bilgisayarınıza kurmak için:
                </p>
                <ol className="space-y-1.5 list-decimal list-inside">
                  <li>
                    Linki WhatsApp içi tarayıcı yerine doğrudan <strong className="text-[#1E1C19]">Chrome</strong>’da açın.
                  </li>
                  <li>
                    Chrome menüsünden (<strong className="text-[#1E1C19]">⋮</strong>) →{' '}
                    <strong className="text-[#1E1C19]">Ana ekrana ekle</strong> seçeneğine dokunun.
                  </li>
                </ol>
              </div>
            )}
            <button
              onClick={() => setShowGuide(false)}
              className="w-full py-2 text-sm font-medium bg-[#EFEAE0] text-[#1E1C19] rounded-lg hover:bg-[#E2DACB] transition-colors"
            >
              Kapat
            </button>
          </div>
        </div>
      )}
    </>
  );
};

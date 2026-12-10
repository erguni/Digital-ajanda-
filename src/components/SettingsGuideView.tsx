import React, { useRef, useState } from 'react';
import { BookOpen, Check, Download, Plus, RotateCcw, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { COVER_THEMES, SECTION_LABELS } from '../data/defaults';
import {
  AgendaCoverTheme,
  CurrencyCode,
  PlannerState,
  ToggleableSectionId,
} from '../types/planner';
import {
  getIncomeCategories,
  removeExpenseCategoryAt,
  removeIncomeCategoryAt,
} from '../utils/budget';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsGuideViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  exportBackup: () => void;
  importBackup: (json: string) => boolean;
  resetToDefaults: () => void;
}

export const SettingsGuideView: React.FC<SettingsGuideViewProps> = ({
  state,
  setState,
  exportBackup,
  importBackup,
  resetToDefaults,
}) => {
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [newExpCat, setNewExpCat] = useState('');
  const [newIncCat, setNewIncCat] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const incomeCategories = getIncomeCategories(state);
  const activeCoverKey = state.settings.coverTheme || 'forest';

  const updateOwner = (ownerName: string) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ownerName } }));
  };

  const updateTitle = (plannerTitle: string) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, plannerTitle } }));
  };

  const updateCoverTheme = (coverTheme: AgendaCoverTheme) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, coverTheme } }));
  };

  const updateCurrency = (currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, currency } }));
  };

  const updateCustomSymbol = (customCurrencySymbol: string) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, customCurrencySymbol },
    }));
  };

  const updateExpenseCategory = (idx: number, value: string) => {
    setState((prev) => {
      const next = [...prev.settings.expenseCategories];
      next[idx] = value;
      return {
        ...prev,
        settings: { ...prev.settings, expenseCategories: next },
      };
    });
  };

  const addExpenseCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newExpCat.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        expenseCategories: [...prev.settings.expenseCategories, trimmed],
      },
    }));
    setNewExpCat('');
  };

  const deleteExpenseCategory = (idx: number) => {
    setState((prev) => removeExpenseCategoryAt(prev, idx));
  };

  const updateIncomeCategory = (idx: number, value: string) => {
    setState((prev) => {
      const next = [...getIncomeCategories(prev)];
      next[idx] = value;
      return {
        ...prev,
        settings: { ...prev.settings, incomeCategories: next },
      };
    });
  };

  const addIncomeCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newIncCat.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        incomeCategories: [...getIncomeCategories(prev), trimmed],
      },
    }));
    setNewIncCat('');
  };

  const deleteIncomeCategory = (idx: number) => {
    setState((prev) => removeIncomeCategoryAt(prev, idx));
  };

  const updateColorCategory = (id: string, name: string, hex?: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        colorCategories: prev.settings.colorCategories.map((c) =>
          c.id === id ? { ...c, name, ...(hex ? { hex } : {}) } : c
        ),
      },
    }));
  };

  const toggleSection = (sectionId: ToggleableSectionId) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        enabledSections: {
          ...prev.settings.enabledSections,
          [sectionId]: !prev.settings.enabledSections[sectionId],
        },
      },
    }));
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = importBackup(text);
    setImportStatus(
      ok
        ? 'Yedek dosyanız başarıyla yüklendi.'
        : 'Dosya okunamadı. Lütfen geçerli bir planlayıcı JSON yedeği seçin.'
    );
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E2DACB] pb-5">
        <p className="text-xs font-medium text-[#57534E]">Ayarlar & Rehber</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
          Ayarlar & Başlangıç Rehberi
        </h1>
        <p className="text-sm text-[#70685D] mt-1">
          Bir kez yazılır, tüm planlayıcıda geçerli olur: adınız, kapak renginiz, para biriminiz, harcama kategorileriniz ve aktif bölümleriniz.
        </p>
      </div>

      {/* Identity, Cover Color & Currency */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-5 shadow-xs">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display border-b border-[#EFEAE0] pb-3">
            Kişiselleştirme & Para Birimi
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#57524A] mb-1">
                Adınız (Kapakta ve Ana Sayfada görünür)
              </label>
              <input
                type="text"
                value={state.settings.ownerName}
                onChange={(e) => updateOwner(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#233B31]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57524A] mb-1">
                Planlayıcı Başlığı
              </label>
              <input
                type="text"
                value={state.settings.plannerTitle}
                onChange={(e) => updateTitle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#233B31]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57524A] mb-1.5">
                Ajanda Kapak & Cilt Rengi
              </label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(COVER_THEMES) as AgendaCoverTheme[]).map((key) => {
                  const t = COVER_THEMES[key];
                  const selected = key === activeCoverKey;
                  return (
                    <button
                      key={key}
                      onClick={() => updateCoverTheme(key)}
                      className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-[#1E1C19] text-white border-[#1E1C19]'
                          : 'bg-[#FAF8F2] text-[#1E1C19] border-[#DDD5C5] hover:bg-[#EFEAE0]'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-white/60 shrink-0"
                        style={{ backgroundColor: t.coverBg }}
                      />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1">
              <label className="block text-xs font-medium text-[#57524A] mb-1.5">
                Para Birimi (Tüm bütçe, harcama, aidat ve seyahat modüllerinde geçerli)
              </label>
              <div className="flex flex-wrap gap-2">
                {(['TRY', 'EUR', 'USD', 'GBP', 'CUSTOM'] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => updateCurrency(code)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      state.settings.currency === code
                        ? 'bg-[#2D5A47] text-white border-[#2D5A47]'
                        : 'bg-[#FAF8F2] text-[#1E1C19] border-[#DDD5C5] hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {code === 'CUSTOM' ? 'Diğer' : code}
                  </button>
                ))}
              </div>
              {state.settings.currency === 'CUSTOM' && (
                <input
                  type="text"
                  value={state.settings.customCurrencySymbol}
                  onChange={(e) => updateCustomSymbol(e.target.value)}
                  placeholder="Özel para birimi simgesi (ör. CHF)"
                  className="mt-2 w-48 px-3 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#233B31]"
                />
              )}
            </div>
          </div>
        </section>

        {/* Color Categories */}
        <section className="lg:col-span-6 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
          <div className="border-b border-[#EFEAE0] pb-3">
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
              Renk Kategorileri & Etiketler
            </h2>
            <p className="text-xs text-[#70685D] mt-0.5">
              Adlarını siz koyarsınız; kişiler, yaşam alanları ya da projeler için kullanabilirsiniz.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {state.settings.colorCategories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2">
                <input
                  type="color"
                  value={cat.hex}
                  onChange={(e) => updateColorCategory(cat.id, cat.name, e.target.value)}
                  className="w-9 h-9 rounded border border-[#DDD5C5] cursor-pointer shrink-0 p-0.5 bg-[#FAF8F2]"
                  aria-label={`${cat.name} rengi`}
                />
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => updateColorCategory(cat.id, e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#233B31]"
                />
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Global Expense Categories */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE0] pb-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
              Harcama Kategorileriniz ({state.settings.expenseCategories.length} Kategori)
            </h2>
            <p className="text-xs text-[#70685D] mt-0.5">
              Burada yaptığınız değişiklik 16 ayın bütçe tablolarına anında yansır.
            </p>
          </div>
          <form onSubmit={addExpenseCategory} className="flex flex-wrap gap-2 no-print">
            <input
              type="text"
              value={newExpCat}
              onChange={(e) => setNewExpCat(e.target.value)}
              placeholder="Yeni kategori adı..."
              className="px-3 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Kategori Ekle
            </button>
          </form>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {state.settings.expenseCategories.map((catName, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-[#8C8375] w-5 text-right">{idx + 1}.</span>
              <input
                type="text"
                value={catName}
                onChange={(e) => updateExpenseCategory(idx, e.target.value)}
                className="flex-1 min-w-0 px-3 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#233B31]"
              />
              {state.settings.expenseCategories.length > 1 && (
                <button
                  onClick={() => deleteExpenseCategory(idx)}
                  className="p-1 text-[#C5BBA5] hover:text-red-600 no-print shrink-0"
                  aria-label={`${catName} kategorisini sil`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Global Income Categories */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE0] pb-3">
          <div>
            <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
              Gelir Kategorileriniz ({incomeCategories.length} Kategori)
            </h2>
            <p className="text-xs text-[#70685D] mt-0.5">
              Burada yaptığınız değişiklik 16 ayın gelir ve bütçe tablolarına anında yansır.
            </p>
          </div>
          <form onSubmit={addIncomeCategory} className="flex flex-wrap gap-2 no-print">
            <input
              type="text"
              value={newIncCat}
              onChange={(e) => setNewIncCat(e.target.value)}
              placeholder="Yeni gelir kategorisi..."
              className="px-3 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2D5A47]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Kategori Ekle
            </button>
          </form>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {incomeCategories.map((catName, idx) => (
            <div key={idx} className="flex items-center gap-1.5">
              <span className="text-xs font-mono text-[#8C8375] w-5 text-right">{idx + 1}.</span>
              <input
                type="text"
                value={catName}
                onChange={(e) => updateIncomeCategory(idx, e.target.value)}
                className="flex-1 min-w-0 px-3 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#233B31]"
              />
              {incomeCategories.length > 1 && (
                <button
                  onClick={() => deleteIncomeCategory(idx)}
                  className="p-1 text-[#C5BBA5] hover:text-red-600 no-print shrink-0"
                  aria-label={`${catName} kategorisini sil`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Active Section Visibility */}
      <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
        <div className="border-b border-[#EFEAE0] pb-3">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
            Kullanacağınız Bölümleri Seçin
          </h2>
          <p className="text-xs text-[#70685D] mt-0.5">
            Her şeyi kullanmanız gerekmiyor: işaretini kaldırdığınız bölümler arka planda kalır, verileriniz silinmez.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(Object.keys(SECTION_LABELS) as ToggleableSectionId[]).map((id) => {
            const enabled = state.settings.enabledSections[id];
            const info = SECTION_LABELS[id];
            return (
              <button
                key={id}
                onClick={() => toggleSection(id)}
                className={`p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                  enabled
                    ? 'border-[#2D5A47]/40 bg-[#F2F6F3]'
                    : 'border-[#E5DEC9] bg-[#FAF8F2] opacity-75'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                    enabled
                      ? 'bg-[#2D5A47] border-[#2D5A47] text-white'
                      : 'border-[#C9BFA9] bg-[#FCFBF7]'
                  }`}
                >
                  {enabled && <Check className="w-3 h-3" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#1E1C19]">{info.title}</p>
                  <p className="text-xs text-[#70685D] mt-0.5">{info.group}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Privacy, Backup & Starter Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2 border-b border-[#EFEAE0] pb-3">
            <ShieldCheck className="w-4 h-4 text-[#2D5A47]" />
            Gizlilik & Kopya Yedekleme
          </h2>
          <p className="text-sm text-[#57524A] leading-relaxed">
            Yazdıklarınız cihazınızdan çıkmaz. Hesap yok, bulut yok, şifre yok. Tüm kayıtlarınız tarayıcınızın yerel belleğinde saklanır. Dilediğiniz zaman kendi kopyanızı JSON dosyası olarak indirebilir veya geri yükleyebilirsiniz.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            <PWAInstallButton variant="inline" />
            <button
              onClick={exportBackup}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#2D5A47] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Kopyamı İndir (Yedek Al)
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#DDD5C5] bg-[#FAF8F2] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              Yedekten Geri Yükle
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#9E3B42] border border-[#9E3B42]/30 bg-[#FAF8F2] rounded-lg hover:bg-[#F9EDED] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Varsayılana Sıfırla
              </button>
            ) : (
              <button
                onClick={() => {
                  resetToDefaults();
                  setConfirmReset(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#9E3B42] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Evet, Tüm Veriyi Sıfırla
              </button>
            )}
          </div>
          {importStatus && <p className="text-xs text-[#2D5A47] font-medium">{importStatus}</p>}
        </section>

        <section className="lg:col-span-6 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2 border-b border-[#E5DEC9] pb-3">
            <BookOpen className="w-4 h-4 text-[#2D5A47]" />
            Başlangıç Rehberi
          </h2>
          <ol className="space-y-2.5 text-sm text-[#57524A] list-decimal list-inside leading-relaxed">
            <li>
              <strong className="text-[#1E1C19]">Bir kez ayarlayın:</strong> Üstteki alanlardan adınızı, kapak renginizi, para biriminizi, gelir ve harcama kategorilerinizi düzenleyin.
            </li>
            <li>
              <strong className="text-[#1E1C19]">Takvim & Tarihsiz Haftalar:</strong> Aylık görünümde her hafta satırının sağındaki ok düğmesine tıklayarak o haftanın tarihsiz planlama sayfasına atlayabilirsiniz.
            </li>
            <li>
              <strong className="text-[#1E1C19]">Klavye veya Çizim:</strong> Tüm alanları klavyeyle doldurabilir, Notlar bölümündeki Kareli Alan’da kalem/dokunmatik ile serbest çizim yapıp çıkartma ekleyebilirsiniz.
            </li>
            <li>
              <strong className="text-[#1E1C19]">Yatay A4 Yazdır:</strong> Sağ üstteki <em>A4 Yazdır</em> düğmesiyle bulunduğunuz bölümü yatay A4 kağıda uygun şekilde yazdırabilirsiniz.
            </li>
          </ol>
        </section>
      </div>
    </div>
  );
};

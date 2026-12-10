import React, { useState } from 'react';
import { Check, Gift, Luggage, MapPin, Plus, Ticket, Trash2 } from 'lucide-react';
import { TURKISH_MONTH_NAMES } from '../data/defaults';
import { PlannerState, TripReservation } from '../types/planner';

interface TravelBirthdaysViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
  formatMoney: (amount: number) => string;
  currencySymbol: string;
}

export const TravelBirthdaysView: React.FC<TravelBirthdaysViewProps> = ({
  state,
  setState,
  formatMoney,
  currencySymbol,
}) => {
  const [tab, setTab] = useState<'travel' | 'birthdays'>('travel');
  const [selectedTripId, setSelectedTripId] = useState(state.trips[0]?.id || '');

  // New trip form
  const [newDest, setNewDest] = useState('');
  const [newDates, setNewDates] = useState('');
  const [newBudget, setNewBudget] = useState('');

  // Trip sub-forms
  const [resType, setResType] = useState<TripReservation['type']>('Konaklama');
  const [resTitle, setResTitle] = useState('');
  const [resRef, setResRef] = useState('');
  const [resTime, setResTime] = useState('');

  const [packText, setPackText] = useState('');
  const [itDay, setItDay] = useState('');
  const [itPlan, setItPlan] = useState('');
  const [expTitle, setExpTitle] = useState('');
  const [expAmt, setExpAmt] = useState('');

  // Birthday form
  const [bdMonth, setBdMonth] = useState(1);
  const [bdDay, setBdDay] = useState(1);
  const [bdName, setBdName] = useState('');
  const [bdGift, setBdGift] = useState('');

  const activeTrip = state.trips.find((t) => t.id === selectedTripId) || state.trips[0];

  const createTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDest.trim()) return;
    const id = `trip-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      trips: [
        ...prev.trips,
        {
          id,
          destination: newDest.trim(),
          dateRange: newDates.trim() || 'Tarih belirlenmedi',
          budget: Number(newBudget) || 0,
          reservations: [],
          itinerary: [],
          packingList: [],
          expenses: [],
        },
      ],
    }));
    setSelectedTripId(id);
    setNewDest('');
    setNewDates('');
    setNewBudget('');
  };

  const updateActiveTrip = (
    updater: (t: NonNullable<typeof activeTrip>) => NonNullable<typeof activeTrip>
  ) => {
    if (!activeTrip) return;
    setState((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === activeTrip.id ? updater(t) : t)),
    }));
  };

  const addBirthday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bdName.trim()) return;
    setState((prev) => ({
      ...prev,
      birthdays: [
        ...prev.birthdays,
        {
          id: `bd-${Date.now()}`,
          month: bdMonth,
          day: Math.min(31, Math.max(1, bdDay)),
          personName: bdName.trim(),
          giftIdeas: bdGift.trim(),
          giftBought: false,
        },
      ],
    }));
    setBdName('');
    setBdGift('');
  };

  const toggleBirthdayGiftBought = (id: string) => {
    setState((prev) => ({
      ...prev,
      birthdays: prev.birthdays.map((b) =>
        b.id === id ? { ...b, giftBought: !b.giftBought } : b
      ),
    }));
  };

  const deleteBirthday = (id: string) => {
    setState((prev) => ({
      ...prev,
      birthdays: prev.birthdays.filter((b) => b.id !== id),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#2F6B7A]">Zamanınız · 12</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Seyahatler & Doğum Günleri
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Rezervasyonlar, gezi planı, bavul listesi ve harcamalarıyla seyahatler; yıl yazmayan kalıcı doğum günü takvimi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg max-w-full no-print">
          <button
            onClick={() => setTab('travel')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'travel'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Planlı Seyahatler
          </button>
          <button
            onClick={() => setTab('birthdays')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'birthdays'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Kalıcı Doğum Günü Takvimi
          </button>
        </div>
      </div>

      {tab === 'travel' ? (
        <div className="space-y-6">
          {/* Editorial Travel Header + New Trip Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch bg-white border border-[#E2DACB] rounded-xl overflow-hidden shadow-xs">
            <div className="lg:col-span-5 relative min-h-[200px] bg-[#EAE4D7]">
              <img
                src="/src/assets/images/travel_horizon_editorial_1796849701916.jpg"
                alt="Akdeniz kıyısında sakin mimari seyahat manzarası"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex flex-col justify-end p-5 text-white">
                <p className="text-xs text-white/80">Aktif Gezi</p>
                <p className="text-xl font-bold font-display">
                  {activeTrip?.destination || 'Yeni Seyahat'}
                </p>
                <p className="text-xs text-white/85 mt-0.5">{activeTrip?.dateRange}</p>
              </div>
            </div>

            <div className="lg:col-span-7 p-6 space-y-5 flex flex-col justify-between">
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-[#70685D] block">
                  Kayıtlı Seyahatler
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {state.trips.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTripId(t.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                        activeTrip?.id === t.id
                          ? 'bg-[#2F6B7A] text-white border-[#2F6B7A]'
                          : 'bg-[#FAF8F2] text-[#1E1C19] border-[#DDD5C5] hover:bg-[#EFEAE0]'
                      }`}
                    >
                      {t.destination}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={createTrip}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-4 border-t border-[#EFEAE0] no-print"
              >
                <input
                  type="text"
                  value={newDest}
                  onChange={(e) => setNewDest(e.target.value)}
                  placeholder="Yeni rota (ör. Kapadokya)"
                  className="sm:col-span-2 px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                />
                <input
                  type="text"
                  value={newDates}
                  onChange={(e) => setNewDates(e.target.value)}
                  placeholder="Tarih aralığı"
                  className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium bg-[#2F6B7A] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Gezi Oluştur
                </button>
              </form>
            </div>
          </div>

          {activeTrip && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Reservations + Itinerary */}
              <div className="lg:col-span-7 space-y-6">
                <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
                  <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2 border-b border-[#EFEAE0] pb-3">
                    <Ticket className="w-4 h-4 text-[#2F6B7A]" />
                    Rezervasyonlar
                  </h2>
                  <div className="space-y-2">
                    {activeTrip.reservations.map((r) => (
                      <div
                        key={r.id}
                        className="p-3 rounded-lg border border-[#E5DEC9] bg-[#FAF8F2] flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="text-[11px] font-semibold text-[#2F6B7A]">{r.type}</span>
                          <p className="text-sm font-medium text-[#1E1C19]">{r.title}</p>
                          <p className="text-xs text-[#70685D] font-mono">
                            {r.refCode && `Kod: ${r.refCode}`} {r.dateTime && `· ${r.dateTime}`}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            updateActiveTrip((t) => ({
                              ...t,
                              reservations: t.reservations.filter((x) => x.id !== r.id),
                            }))
                          }
                          className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print"
                          aria-label="Rezervasyonu sil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 no-print">
                    <select
                      value={resType}
                      onChange={(e) => setResType(e.target.value as TripReservation['type'])}
                      className="px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    >
                      <option value="Konaklama">Konaklama</option>
                      <option value="Ulaşım">Ulaşım</option>
                      <option value="Aktivite">Aktivite</option>
                    </select>
                    <input
                      type="text"
                      value={resTitle}
                      onChange={(e) => setResTitle(e.target.value)}
                      placeholder="Başlık"
                      className="px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <input
                      type="text"
                      value={resRef}
                      onChange={(e) => setResRef(e.target.value)}
                      placeholder="PNR / Ref"
                      className="px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <button
                      onClick={() => {
                        if (!resTitle.trim()) return;
                        updateActiveTrip((t) => ({
                          ...t,
                          reservations: [
                            ...t.reservations,
                            {
                              id: `tr-${Date.now()}`,
                              type: resType,
                              title: resTitle.trim(),
                              refCode: resRef.trim(),
                              dateTime: resTime.trim(),
                            },
                          ],
                        }));
                        setResTitle('');
                        setResRef('');
                        setResTime('');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-[#2F6B7A] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      Rezervasyon Ekle
                    </button>
                  </div>
                </section>

                <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
                  <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2 border-b border-[#EFEAE0] pb-3">
                    <MapPin className="w-4 h-4 text-[#2F6B7A]" />
                    Gün Gün Gezi Planı
                  </h2>
                  <div className="space-y-2.5">
                    {activeTrip.itinerary.map((it) => (
                      <div
                        key={it.id}
                        className="p-3 rounded-lg border border-[#E5DEC9] bg-[#FAF8F2] flex items-start justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#2F6B7A]">{it.dayLabel}</p>
                          <p className="text-sm text-[#1E1C19] mt-0.5">{it.plan}</p>
                        </div>
                        <button
                          onClick={() =>
                            updateActiveTrip((t) => ({
                              ...t,
                              itinerary: t.itinerary.filter((x) => x.id !== it.id),
                            }))
                          }
                          className="p-1 text-[#A89F91] hover:text-[#9E3B42] no-print"
                          aria-label="Gezi gününü sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 no-print">
                    <input
                      type="text"
                      value={itDay}
                      onChange={(e) => setItDay(e.target.value)}
                      placeholder="Gün (ör. 1. Gün)"
                      className="w-32 px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <input
                      type="text"
                      value={itPlan}
                      onChange={(e) => setItPlan(e.target.value)}
                      placeholder="Ziyaret edilecek yerler & plan..."
                      className="flex-1 min-w-[160px] px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <button
                      onClick={() => {
                        if (!itPlan.trim()) return;
                        updateActiveTrip((t) => ({
                          ...t,
                          itinerary: [
                            ...t.itinerary,
                            {
                              id: `ti-${Date.now()}`,
                              dayLabel: itDay.trim() || `${t.itinerary.length + 1}. Gün`,
                              plan: itPlan.trim(),
                            },
                          ],
                        }));
                        setItDay('');
                        setItPlan('');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-[#2F6B7A] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      Gün Ekle
                    </button>
                  </div>
                </section>
              </div>

              {/* Packing List + Trip Expenses */}
              <div className="lg:col-span-5 space-y-6">
                <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
                    <h2 className="text-lg font-semibold text-[#1E1C19] font-display flex items-center gap-2">
                      <Luggage className="w-4 h-4 text-[#2F6B7A]" />
                      Bavul Listesi
                    </h2>
                    <span className="text-xs font-mono tabular-nums text-[#70685D]">
                      {activeTrip.packingList.filter((x) => x.packed).length}/{activeTrip.packingList.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {activeTrip.packingList.map((pk) => (
                      <div key={pk.id} className="flex items-center justify-between gap-2">
                        <button
                          onClick={() =>
                            updateActiveTrip((t) => ({
                              ...t,
                              packingList: t.packingList.map((x) =>
                                x.id === pk.id ? { ...x, packed: !x.packed } : x
                              ),
                            }))
                          }
                          className="flex items-center gap-2.5 text-left text-sm flex-1"
                        >
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              pk.packed
                                ? 'bg-[#2F6B7A] border-[#2F6B7A] text-white'
                                : 'border-[#C9BFA9] bg-[#FCFBF7]'
                            }`}
                          >
                            {pk.packed && <Check className="w-3 h-3" />}
                          </span>
                          <span className={pk.packed ? 'line-through text-[#A89F91]' : 'text-[#1E1C19]'}>
                            {pk.text}
                          </span>
                        </button>
                        <button
                          onClick={() =>
                            updateActiveTrip((t) => ({
                              ...t,
                              packingList: t.packingList.filter((x) => x.id !== pk.id),
                            }))
                          }
                          className="text-[#A89F91] hover:text-[#9E3B42] no-print"
                          aria-label="Eşyayı sil"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 no-print pt-1">
                    <input
                      type="text"
                      value={packText}
                      onChange={(e) => setPackText(e.target.value)}
                      placeholder="Bavula eklenecek eşya..."
                      className="flex-1 min-w-[140px] px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <button
                      onClick={() => {
                        if (!packText.trim()) return;
                        updateActiveTrip((t) => ({
                          ...t,
                          packingList: [
                            ...t.packingList,
                            { id: `tp-${Date.now()}`, text: packText.trim(), packed: false },
                          ],
                        }));
                        setPackText('');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-[#FAF8F2] border border-[#DDD5C5] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] whitespace-nowrap shrink-0"
                    >
                      Ekle
                    </button>
                  </div>
                </section>

                <section className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-3">
                    <h2 className="text-lg font-semibold text-[#1E1C19] font-display">
                      Gerçekleşen Harcamalar
                    </h2>
                    <span className="text-sm font-bold font-mono tabular-nums text-[#2F6B7A]">
                      {formatMoney(activeTrip.expenses.reduce((s, x) => s + x.amount, 0))}
                    </span>
                  </div>
                  <div className="divide-y divide-[#EFEAE0]">
                    {activeTrip.expenses.map((ex) => (
                      <div key={ex.id} className="py-2 flex items-center justify-between text-sm">
                        <span className="text-[#1E1C19]">{ex.title}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums text-[#1E1C19] font-medium">
                            {formatMoney(ex.amount)}
                          </span>
                          <button
                            onClick={() =>
                              updateActiveTrip((t) => ({
                                ...t,
                                expenses: t.expenses.filter((x) => x.id !== ex.id),
                              }))
                            }
                            className="text-[#A89F91] hover:text-[#9E3B42] no-print"
                            aria-label="Harcamayı sil"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 no-print pt-1">
                    <input
                      type="text"
                      value={expTitle}
                      onChange={(e) => setExpTitle(e.target.value)}
                      placeholder="Harcama kalemi"
                      className="flex-1 min-w-[130px] px-2.5 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <input
                      type="number"
                      min={0}
                      value={expAmt}
                      onChange={(e) => setExpAmt(e.target.value)}
                      placeholder={currencySymbol}
                      className="w-24 min-w-0 px-2.5 py-1.5 text-xs font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
                    />
                    <button
                      onClick={() => {
                        const a = Number(expAmt);
                        if (!expTitle.trim() || !Number.isFinite(a) || a <= 0) return;
                        updateActiveTrip((t) => ({
                          ...t,
                          expenses: [
                            ...t.expenses,
                            { id: `te-${Date.now()}`, title: expTitle.trim(), amount: a },
                          ],
                        }));
                        setExpTitle('');
                        setExpAmt('');
                      }}
                      className="px-3 py-1.5 text-xs font-medium bg-[#2F6B7A] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      Ekle
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Perpetual Year-Less Birthday Calendar & Gift Tracker */
        <div className="space-y-6">
          <form
            onSubmit={addBirthday}
            className="bg-white border border-[#E2DACB] rounded-xl p-5 flex flex-wrap gap-2 shadow-xs no-print"
          >
            <select
              value={bdMonth}
              onChange={(e) => setBdMonth(Number(e.target.value))}
              className="px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
            >
              {TURKISH_MONTH_NAMES.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              max={31}
              value={bdDay}
              onChange={(e) => setBdDay(Number(e.target.value))}
              className="w-20 px-3 py-2 text-sm font-mono bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
            />
            <input
              type="text"
              value={bdName}
              onChange={(e) => setBdName(e.target.value)}
              placeholder="Kişinin adı..."
              className="flex-1 min-w-[160px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
            />
            <input
              type="text"
              value={bdGift}
              onChange={(e) => setBdGift(e.target.value)}
              placeholder="Hediye fikri..."
              className="flex-1 min-w-[180px] px-3 py-2 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B7A]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium bg-[#2F6B7A] text-white rounded-lg hover:opacity-90 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Ekle
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TURKISH_MONTH_NAMES.map((monthName, idx) => {
              const monthNum = idx + 1;
              const list = state.birthdays
                .filter((b) => b.month === monthNum)
                .sort((a, b) => a.day - b.day);
              return (
                <div
                  key={monthName}
                  className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-3 shadow-xs"
                >
                  <div className="flex items-center justify-between border-b border-[#EFEAE0] pb-2.5">
                    <h3 className="text-base font-semibold text-[#1E1C19] font-display flex items-center gap-2">
                      <Gift className="w-4 h-4 text-[#2F6B7A]" />
                      {monthName}
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#8C8375]">
                      {list.length}
                    </span>
                  </div>
                  {list.length === 0 ? (
                    <p className="text-xs text-[#8C8375] py-2">Kayıtlı doğum günü yok.</p>
                  ) : (
                    <div className="space-y-3">
                      {list.map((b) => (
                        <div key={b.id} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium text-[#1E1C19]">
                              <span className="font-mono text-xs text-[#2F6B7A] font-semibold mr-1.5">
                                {String(b.day).padStart(2, '0')}
                              </span>
                              {b.personName}
                            </span>
                            <button
                              onClick={() => deleteBirthday(b.id)}
                              className="text-[#A89F91] hover:text-[#9E3B42] no-print"
                              aria-label="Doğum gününü sil"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {b.giftIdeas && (
                            <p className="text-xs text-[#70685D]">Hediye: {b.giftIdeas}</p>
                          )}
                          <button
                            onClick={() => toggleBirthdayGiftBought(b.id)}
                            className="inline-flex items-center gap-1.5 text-xs text-[#57524A] hover:text-[#1E1C19]"
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-colors ${
                                b.giftBought
                                  ? 'bg-[#2F6B7A] border-[#2F6B7A] text-white'
                                  : 'border-[#C9BFA9] bg-[#FCFBF7]'
                              }`}
                            >
                              {b.giftBought && <Check className="w-2.5 h-2.5" />}
                            </span>
                            {b.giftBought ? 'Hediye alındı' : 'Hediye alınacak'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

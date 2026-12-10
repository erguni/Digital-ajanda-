import React, { useRef, useState } from 'react';
import { Eraser, PenTool, Plus, RotateCcw, Sticker, Trash2 } from 'lucide-react';
import { STICKER_PACK } from '../data/defaults';
import { NoteItem, PlannerState, SketchStroke } from '../types/planner';

interface NotesListsViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

const NOTE_TABS: { key: NoteItem['category']; label: string }[] = [
  { key: 'fikirler', label: 'Fikirler' },
  { key: 'bekleyenler', label: 'Bekleyenler' },
  { key: 'istek', label: 'İstek Listesi' },
  { key: 'notlar', label: 'Genel Notlar' },
];

const INK_COLORS = ['#1E1C19', '#2D5A47', '#335C81', '#9E3B42'];

export const NotesListsView: React.FC<NotesListsViewProps> = ({ state, setState }) => {
  const [activeTab, setActiveTab] = useState<'lists' | 'grid'>('lists');
  const [noteCat, setNoteCat] = useState<NoteItem['category']>('fikirler');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  const [penColor, setPenColor] = useState(INK_COLORS[0]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const filteredNotes = state.notes.filter((n) => n.category === noteCat);

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;
    setState((prev) => ({
      ...prev,
      notes: [
        {
          id: `note-${Date.now()}`,
          category: noteCat,
          title: newTitle.trim() || 'Başlıksız Not',
          content: newContent.trim(),
          colorCategoryId: prev.settings.colorCategories[0]?.id || 'cat-1',
          updatedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.notes,
      ],
    }));
    setNewTitle('');
    setNewContent('');
  };

  const updateNoteContent = (id: string, content: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, content } : n)),
    }));
  };

  const deleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const getRelativeCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.round(e.clientX - rect.left),
      y: Math.round(e.clientY - rect.top),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setCurrentStroke([getRelativeCoords(e)]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDrawing) return;
    const pt = getRelativeCoords(e);
    setCurrentStroke((prev) => [...prev, pt]);
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (currentStroke.length > 1) {
      const stroke: SketchStroke = {
        id: `str-${Date.now()}`,
        points: currentStroke,
        color: penColor,
        width: 2.5,
      };
      setState((prev) => ({
        ...prev,
        sketchStrokes: [...prev.sketchStrokes, stroke],
      }));
    }
    setCurrentStroke([]);
  };

  const undoStroke = () => {
    setState((prev) => ({
      ...prev,
      sketchStrokes: prev.sketchStrokes.slice(0, -1),
    }));
  };

  const clearCanvas = () => {
    setState((prev) => ({
      ...prev,
      sketchStrokes: [],
    }));
  };

  const addStickerToGrid = (stickerId: string) => {
    setState((prev) => ({
      ...prev,
      placedStickers: [
        ...prev.placedStickers,
        {
          id: `ps-${Date.now()}`,
          stickerId,
          x: 40 + ((prev.placedStickers.length * 48) % 520),
          y: 36 + ((prev.placedStickers.length * 36) % 240),
        },
      ],
    }));
  };

  const removeSticker = (id: string) => {
    setState((prev) => ({
      ...prev,
      placedStickers: prev.placedStickers.filter((s) => s.id !== id),
    }));
  };

  const toPolylinePoints = (pts: { x: number; y: number }[]) =>
    pts.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#A6523B]">Temel Bölümler · 04</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Notlar, Listeler & Kareli Sayfa
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Fikirlerinizi, bekleyen işlerinizi ve istek listenizi saklayın; kareli sayfada kalemle çizin veya çıkartma ekleyin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg max-w-full no-print">
          <button
            onClick={() => setActiveTab('lists')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'lists'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Notlar & Listeler
          </button>
          <button
            onClick={() => setActiveTab('grid')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'grid'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Kareli Çizim & Çıkartmalar
          </button>
        </div>
      </div>

      {activeTab === 'lists' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg w-fit max-w-full no-print">
            {NOTE_TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setNoteCat(t.key)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  noteCat === t.key
                    ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                    : 'text-[#57524A] hover:text-[#1E1C19]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={addNote}
              className="lg:col-span-4 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-5 space-y-3 no-print"
            >
              <h2 className="text-base font-semibold text-[#1E1C19] font-display">
                {NOTE_TABS.find((t) => t.key === noteCat)?.label} — Yeni Ekle
              </h2>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Başlık..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A6523B]"
              />
              <textarea
                rows={5}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Notunuzu veya liste maddelerinizi yazın..."
                className="w-full px-3 py-1.5 text-sm bg-white agenda-lined border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#A6523B]"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium bg-[#A6523B] text-white rounded-lg hover:opacity-90"
              >
                <Plus className="w-4 h-4" />
                Kaydet
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredNotes.length === 0 ? (
                <div className="md:col-span-2 bg-white border border-[#E2DACB] rounded-xl p-8 text-center text-sm text-[#8C8375]">
                  Bu bölümde henüz kayıt bulunmuyor.
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-[#EFEAE0] pb-2">
                      <div>
                        <h3 className="text-base font-semibold text-[#1E1C19] font-display">
                          {note.title}
                        </h3>
                        <span className="text-xs text-[#8C8375] font-mono">{note.updatedAt}</span>
                      </div>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="p-1 text-[#C5BBA5] hover:text-red-600 no-print"
                        aria-label="Notu sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      rows={5}
                      value={note.content}
                      onChange={(e) => updateNoteContent(note.id, e.target.value)}
                      className="w-full px-2.5 py-1 text-sm bg-[#FAF8F2] agenda-lined border border-[#EFEAE0] rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#A6523B]"
                    />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 no-print">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3F3A32]">
                <PenTool className="w-3.5 h-3.5" />
                Kalem Rengi:
              </span>
              <div className="flex items-center gap-2">
                {INK_COLORS.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => setPenColor(hex)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      penColor === hex ? 'border-[#1E1C19] scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Renk ${hex}`}
                  />
                ))}
              </div>
              <button
                onClick={undoStroke}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#DDD5C5] text-[#3F3A32] rounded-lg hover:bg-[#EFEAE0]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Geri Al
              </button>
              <button
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#DDD5C5] text-[#3F3A32] rounded-lg hover:bg-[#EFEAE0]"
              >
                <Eraser className="w-3.5 h-3.5" />
                Çizimi Temizle
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3F3A32]">
                <Sticker className="w-3.5 h-3.5" />
                Çıkartma Paketi:
              </span>
              {STICKER_PACK.slice(0, 6).map((st) => (
                <button
                  key={st.id}
                  onClick={() => addStickerToGrid(st.id)}
                  className="px-2.5 py-1 text-xs font-medium rounded-md border border-[#DDD5C5] hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
                  style={{ backgroundColor: st.bg, color: st.color }}
                >
                  + {st.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative bg-white border border-[#DDD5C5] rounded-xl overflow-hidden planner-grid-bg h-[480px]">
            <svg
              ref={svgRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-full touch-none cursor-crosshair"
            >
              {state.sketchStrokes.map((s) => (
                <polyline
                  key={s.id}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={toPolylinePoints(s.points)}
                />
              ))}
              {currentStroke.length > 1 && (
                <polyline
                  fill="none"
                  stroke={penColor}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={toPolylinePoints(currentStroke)}
                />
              )}
            </svg>

            {state.placedStickers.map((ps) => {
              const def = STICKER_PACK.find((s) => s.id === ps.stickerId) || STICKER_PACK[0];
              return (
                <div
                  key={ps.id}
                  style={{
                    left: ps.x,
                    top: ps.y,
                    backgroundColor: def.bg,
                    color: def.color,
                  }}
                  className="absolute px-3 py-1.5 rounded-md border border-black/10 text-xs font-semibold flex items-center gap-2 shadow-sm select-none"
                >
                  <span>{def.label}</span>
                  <button
                    onClick={() => removeSticker(ps.id)}
                    className="hover:opacity-70 no-print"
                    aria-label="Çıkartmayı kaldır"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

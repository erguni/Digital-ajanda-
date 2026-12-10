import React, { useState } from 'react';
import { BookOpen, Clock, Lightbulb, Plus, ShoppingCart, Trash2, Users } from 'lucide-react';
import { MEAL_IDEAS_LIBRARY, TURKISH_WEEKDAYS_FULL } from '../data/defaults';
import { DayKey, PlannerState, WeeklyMenuDay } from '../types/planner';

interface MenuRecipesViewProps {
  state: PlannerState;
  setState: React.Dispatch<React.SetStateAction<PlannerState>>;
}

const DAY_KEYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const MenuRecipesView: React.FC<MenuRecipesViewProps> = ({ state, setState }) => {
  const [tab, setTab] = useState<'menu' | 'recipes' | 'ideas'>('menu');

  const [recTitle, setRecTitle] = useState('');
  const [recTime, setRecTime] = useState('');
  const [recServings, setRecServings] = useState('');
  const [recIng, setRecIng] = useState('');
  const [recSteps, setRecSteps] = useState('');
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const [ideaTargetDay, setIdeaTargetDay] = useState<DayKey>('mon');

  const updateMenuCell = (
    dayKey: DayKey,
    meal: keyof WeeklyMenuDay,
    value: string
  ) => {
    setState((prev) => ({
      ...prev,
      weeklyMenu: {
        ...prev.weeklyMenu,
        [dayKey]: {
          ...prev.weeklyMenu[dayKey],
          [meal]: value,
        },
      },
    }));
  };

  const addRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      recipes: [
        {
          id: `rec-${Date.now()}`,
          title: recTitle.trim(),
          prepTime: recTime.trim() || '25 dk',
          servings: recServings.trim() || '2-4 Kişilik',
          category: 'Ev Tarifi',
          ingredients: recIng
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          steps: recSteps
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
        },
        ...prev.recipes,
      ],
    }));
    setRecTitle('');
    setRecTime('');
    setRecServings('');
    setRecIng('');
    setRecSteps('');
  };

  const deleteRecipe = (id: string) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.filter((r) => r.id !== id),
    }));
  };

  const sendIngredientsToShopping = (ingredients: string[], recipeTitle: string) => {
    if (ingredients.length === 0) return;
    setState((prev) => ({
      ...prev,
      shoppingList: [
        ...ingredients.map((ing, idx) => ({
          id: `sh-${Date.now()}-${idx}`,
          name: ing,
          quantity: '1',
          aisle: 'Kuru Gıda' as const,
          checked: false,
        })),
        ...prev.shoppingList,
      ],
    }));
    setAddedNotice(`"${recipeTitle}" malzemeleri alışveriş listesine eklendi.`);
    setTimeout(() => setAddedNotice(null), 3000);
  };

  const insertIdeaToDay = (idea: string) => {
    updateMenuCell(ideaTargetDay, 'dinner', idea);
    const dayIdx = DAY_KEYS.indexOf(ideaTargetDay);
    setAddedNotice(`"${idea}" → ${TURKISH_WEEKDAYS_FULL[dayIdx]} akşam menüsüne eklendi.`);
    setTimeout(() => setAddedNotice(null), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DACB] pb-5">
        <div>
          <p className="text-xs font-medium text-[#9D4E5A]">Ev · 06</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1E1C19] font-display mt-0.5">
            Haftalık Menü & Tarif Defteri
          </h1>
          <p className="text-sm text-[#70685D] mt-1">
            Akşam saat 20:00’de "ne pişirsem" kararsızlığını bitirin: tarihsiz haftalık menü, tarifler ve yemek fikirleri.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EAE4D7] rounded-lg max-w-full no-print">
          <button
            onClick={() => setTab('menu')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'menu'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Haftalık Menü
          </button>
          <button
            onClick={() => setTab('recipes')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'recipes'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Tarif Defteri ({state.recipes.length})
          </button>
          <button
            onClick={() => setTab('ideas')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              tab === 'ideas'
                ? 'bg-[#FCFBF7] text-[#1E1C19] shadow-sm'
                : 'text-[#57524A] hover:text-[#1E1C19]'
            }`}
          >
            Yemek Fikirleri
          </button>
        </div>
      </div>

      {addedNotice && (
        <div className="px-4 py-2.5 rounded-lg bg-[#2D5A47]/10 border border-[#2D5A47]/30 text-sm text-[#2D5A47] font-medium">
          {addedNotice}
        </div>
      )}

      {/* Editorial Visual Meal Cards (Video-Inspired Showcase) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 no-print">
        <button
          onClick={() => setTab('menu')}
          className="group text-left bg-white border border-[#E2DACB] rounded-xl overflow-hidden hover:border-[#8E4468]/60 transition-colors"
        >
          <div className="h-32 sm:h-36 bg-[#F3EFE6] overflow-hidden relative">
            <img
              src="/src/assets/images/menu_breakfast_spread_1796900419030.jpg"
              alt="Güne enerjik kahvaltı tabağı"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent flex items-end p-3">
              <span className="text-xs font-semibold text-white">Güne Enerjik Kahvaltılar</span>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between text-xs text-[#57524A]">
            <span>Haftalık menü planı</span>
            <span className="font-medium text-[#8E4468]">Planla →</span>
          </div>
        </button>

        <button
          onClick={() => setTab('recipes')}
          className="group text-left bg-white border border-[#E2DACB] rounded-xl overflow-hidden hover:border-[#8E4468]/60 transition-colors"
        >
          <div className="h-32 sm:h-36 bg-[#F3EFE6] overflow-hidden relative">
            <img
              src="/src/assets/images/menu_dinner_bowl_1796900420043.jpg"
              alt="Akşam sofrası ve fırın yemekleri"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent flex items-end p-3">
              <span className="text-xs font-semibold text-white">Kayıtlı Ev Tarifleriniz</span>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between text-xs text-[#57524A]">
            <span>{state.recipes.length} tarif hazır</span>
            <span className="font-medium text-[#8E4468]">Tariflere Git →</span>
          </div>
        </button>

        <button
          onClick={() => setTab('ideas')}
          className="group text-left bg-white border border-[#E2DACB] rounded-xl overflow-hidden hover:border-[#8E4468]/60 transition-colors"
        >
          <div className="h-32 sm:h-36 bg-[#F3EFE6] overflow-hidden relative">
            <img
              src="/src/assets/images/menu_soup_bakery_1796900419100.jpg"
              alt="Sıcak çorba ve pratik yemek fikirleri"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent flex items-end p-3">
              <span className="text-xs font-semibold text-white">Pratik Yemek Fikirleri</span>
            </div>
          </div>
          <div className="p-3 flex items-center justify-between text-xs text-[#57524A]">
            <span>Tek tıkla menüye ekle</span>
            <span className="font-medium text-[#8E4468]">Fikirleri Aç →</span>
          </div>
        </button>
      </section>

      {tab === 'menu' && (
        <>
          {/* Mobile Day Cards (no horizontal cutoff) */}
          <div className="md:hidden space-y-3">
            {DAY_KEYS.map((dayKey, idx) => {
              const row = state.weeklyMenu[dayKey];
              const mealLabels: { key: keyof WeeklyMenuDay; label: string }[] = [
                { key: 'breakfast', label: 'Kahvaltı' },
                { key: 'lunch', label: 'Öğle' },
                { key: 'dinner', label: 'Akşam' },
                { key: 'snack', label: 'Ara Öğün' },
              ];
              return (
                <div
                  key={dayKey}
                  className="bg-white border border-[#E2DACB] rounded-xl p-4 space-y-2.5"
                >
                  <h3 className="text-base font-semibold text-[#1E1C19] font-display border-b border-[#EFEAE0] pb-2">
                    {TURKISH_WEEKDAYS_FULL[idx]}
                  </h3>
                  <div className="space-y-2">
                    {mealLabels.map(({ key, label }) => (
                      <div key={key} className="space-y-1">
                        <label className="text-[11px] font-medium text-[#70685D] block">
                          {label}
                        </label>
                        <input
                          type="text"
                          value={row[key]}
                          onChange={(e) => updateMenuCell(dayKey, key, e.target.value)}
                          placeholder="Yazın..."
                          className="w-full min-w-0 px-2.5 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9D4E5A]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden md:block bg-white border border-[#E2DACB] rounded-xl p-5 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead>
                <tr className="border-b border-[#E2DACB] text-xs font-semibold text-[#57524A]">
                  <th className="py-2.5 pr-4 w-32 bg-[#FAF8F2]">Gün</th>
                  <th className="py-2.5 px-2 bg-[#FBF4E8] text-[#8A5416]">Kahvaltı</th>
                  <th className="py-2.5 px-2 bg-[#EEF6F1] text-[#1E4333]">Öğle</th>
                  <th className="py-2.5 px-2 bg-[#FAF0F5] text-[#6E2F4E]">Akşam</th>
                  <th className="py-2.5 pl-2 bg-[#EEF4FA] text-[#254766]">Ara Öğün</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE0]">
                {DAY_KEYS.map((dayKey, idx) => {
                  const row = state.weeklyMenu[dayKey];
                  return (
                    <tr key={dayKey} className="hover:bg-[#FAF8F2]">
                      <td className="py-3 pr-4 text-sm font-semibold text-[#1E1C19] font-display">
                        {TURKISH_WEEKDAYS_FULL[idx]}
                      </td>
                      {(['breakfast', 'lunch', 'dinner', 'snack'] as (keyof WeeklyMenuDay)[]).map(
                        (meal) => (
                          <td key={meal} className="py-2 px-1.5">
                            <input
                              type="text"
                              value={row[meal]}
                              onChange={(e) => updateMenuCell(dayKey, meal, e.target.value)}
                              placeholder="Yazın..."
                              className="w-full px-2.5 py-1.5 text-sm bg-[#FAF8F2] border border-[#DDD5C5] rounded-md focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#9D4E5A]"
                            />
                          </td>
                        )
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'recipes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={addRecipe}
            className="lg:col-span-4 bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-5 space-y-3 no-print"
          >
            <h2 className="text-base font-semibold text-[#1E1C19] font-display flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#9D4E5A]" />
              Yeni Tarif Ekle
            </h2>
            <input
              type="text"
              value={recTitle}
              onChange={(e) => setRecTitle(e.target.value)}
              placeholder="Tarif adı..."
              className="w-full px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9D4E5A]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={recTime}
                onChange={(e) => setRecTime(e.target.value)}
                placeholder="Süre (ör. 30 dk)"
                className="w-full min-w-0 px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
              />
              <input
                type="text"
                value={recServings}
                onChange={(e) => setRecServings(e.target.value)}
                placeholder="Porsiyon (ör. 4 Kişilik)"
                className="w-full min-w-0 px-3 py-2 text-sm bg-white border border-[#DDD5C5] rounded-lg"
              />
            </div>
            <textarea
              rows={4}
              value={recIng}
              onChange={(e) => setRecIng(e.target.value)}
              placeholder="Malzemeler (her satıra bir malzeme)..."
              className="w-full p-3 text-sm bg-white border border-[#DDD5C5] rounded-lg"
            />
            <textarea
              rows={4}
              value={recSteps}
              onChange={(e) => setRecSteps(e.target.value)}
              placeholder="Hazırlık adımları (her satıra bir adım)..."
              className="w-full p-3 text-sm bg-white border border-[#DDD5C5] rounded-lg"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-medium bg-[#9D4E5A] text-white rounded-lg hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              Tarifi Kaydet
            </button>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {state.recipes.map((recipe) => (
              <div
                key={recipe.id}
                className="bg-white border border-[#E2DACB] rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEAE0] pb-3">
                  <div>
                    <h3 className="text-lg font-semibold text-[#1E1C19] font-display">
                      {recipe.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-[#70685D] mt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {recipe.prepTime}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        {recipe.servings}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 no-print">
                    <button
                      onClick={() =>
                        sendIngredientsToShopping(recipe.ingredients, recipe.title)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#FAF8F2] border border-[#DDD5C5] text-[#1E1C19] rounded-lg hover:bg-[#EFEAE0] whitespace-nowrap shrink-0"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      Malzemeleri Listeye Aktar
                    </button>
                    <button
                      onClick={() => deleteRecipe(recipe.id)}
                      className="p-1.5 text-[#C5BBA5] hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-semibold text-[#70685D] mb-2">Malzemeler</h4>
                    <ul className="space-y-1 text-sm text-[#3F3A32] list-disc list-inside">
                      {recipe.ingredients.map((ing, i) => (
                        <li key={i}>{ing}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#70685D] mb-2">Adımlar</h4>
                    <ol className="space-y-1.5 text-sm text-[#3F3A32] list-decimal list-inside">
                      {recipe.steps.map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'ideas' && (
        <div className="space-y-5">
          <div className="bg-[#FAF8F2] border border-[#E2DACB] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-[#3F3A32]">
              <Lightbulb className="w-4 h-4 text-[#B47B2B]" />
              <span>Bir fikre tıklayarak seçtiğiniz günün akşam menüsüne doğrudan ekleyin:</span>
            </div>
            <select
              value={ideaTargetDay}
              onChange={(e) => setIdeaTargetDay(e.target.value as DayKey)}
              className="px-3 py-1.5 text-sm bg-white border border-[#DDD5C5] rounded-lg font-medium"
            >
              {DAY_KEYS.map((dk, idx) => (
                <option key={dk} value={dk}>
                  {TURKISH_WEEKDAYS_FULL[idx]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {MEAL_IDEAS_LIBRARY.map((group) => (
              <div
                key={group.category}
                className="bg-white border border-[#E2DACB] rounded-xl p-5 space-y-3"
              >
                <h3 className="text-base font-semibold text-[#1E1C19] font-display">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.ideas.map((idea) => (
                    <button
                      key={idea}
                      onClick={() => insertIdeaToDay(idea)}
                      className="text-left px-3 py-1.5 text-xs bg-[#FAF8F2] border border-[#DDD5C5] rounded-lg hover:border-[#9D4E5A] hover:bg-[#9D4E5A]/5 transition-colors"
                    >
                      + {idea}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

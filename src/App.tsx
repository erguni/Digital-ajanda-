import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Home,
  LayoutGrid,
  Menu,
  NotebookPen,
  Printer,
  Settings,
  ShoppingCart,
  Sparkles,
  Target,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import { CalendarView } from './components/CalendarView';
import { CleaningChecklistsView } from './components/CleaningChecklistsView';
import { ExpensesBudgetView } from './components/ExpensesBudgetView';
import { FamilyDocsView } from './components/FamilyDocsView';
import { GoalsHabitsView } from './components/GoalsHabitsView';
import { HealthView } from './components/HealthView';
import { HomeView } from './components/HomeView';
import { MenuRecipesView } from './components/MenuRecipesView';
import { NotesListsView } from './components/NotesListsView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReviewsView } from './components/ReviewsView';
import { ScheduleEventsView } from './components/ScheduleEventsView';
import { SettingsGuideView } from './components/SettingsGuideView';
import { ShoppingInventoryView } from './components/ShoppingInventoryView';
import { TasksProjectsView } from './components/TasksProjectsView';
import { TravelBirthdaysView } from './components/TravelBirthdaysView';
import { SectionWidgetCard, WidgetsView, WidgetSectionId } from './components/WidgetsView';
import { COVER_THEMES, SECTION_LABELS, SIXTEEN_MONTHS } from './data/defaults';
import { usePlannerStore } from './hooks/usePlannerStore';
import { SectionId, ToggleableSectionId } from './types/planner';

const SECTION_ICONS: Record<ToggleableSectionId, React.ComponentType<{ className?: string }>> = {
  tasks: CheckSquare,
  goals: Target,
  expenses: Wallet,
  notes: NotebookPen,
  reviews: Award,
  menus: Utensils,
  shopping: ShoppingCart,
  cleaning: Sparkles,
  family: Users,
  schedule: Clock,
  health: Activity,
  travel: Compass,
};

export const TAB_COLORS: Record<SectionId, string> = {
  home: '#2C3E50',
  widgets: '#4A5D4E',
  calendar: '#C27D2C',
  tasks: '#335C81',
  goals: '#6B4C6E',
  expenses: '#2D5A47',
  notes: '#B3543A',
  reviews: '#7C5A3C',
  menus: '#8E4468',
  shopping: '#4B6B50',
  cleaning: '#3E6E75',
  family: '#7B543E',
  schedule: '#455473',
  health: '#B83B44',
  travel: '#2B7285',
  settings: '#57534E',
};

const VALID_WIDGET_IDS: WidgetSectionId[] = [
  'calendar',
  'tasks',
  'goals',
  'expenses',
  'notes',
  'reviews',
  'menus',
  'shopping',
  'cleaning',
  'family',
  'schedule',
  'health',
  'travel',
];

function getInitialStandaloneWidget(): WidgetSectionId | null {
  try {
    const param = new URLSearchParams(window.location.search).get('widget');
    if (param && VALID_WIDGET_IDS.includes(param as WidgetSectionId)) {
      return param as WidgetSectionId;
    }
  } catch {
    // ignore URL parse issues
  }
  return null;
}

const ALL_RIGHT_TABS: { id: SectionId; label: string; mobileLabel?: string }[] = [
  { id: 'home', label: 'Kapak' },
  { id: 'widgets', label: 'Widgetlar', mobileLabel: 'Widget' },
  { id: 'calendar', label: 'Takvim' },
  { id: 'tasks', label: 'Görevler' },
  { id: 'goals', label: 'Hedefler' },
  { id: 'expenses', label: 'Bütçe' },
  { id: 'notes', label: 'Notlar' },
  { id: 'reviews', label: 'Değerlendirme', mobileLabel: 'Değerl.' },
  { id: 'menus', label: 'Menüler', mobileLabel: 'Menü' },
  { id: 'shopping', label: 'Alışveriş' },
  { id: 'cleaning', label: 'Temizlik' },
  { id: 'family', label: 'Aile' },
  { id: 'schedule', label: 'Program' },
  { id: 'health', label: 'Sağlık' },
  { id: 'travel', label: 'Seyahat' },
  { id: 'settings', label: 'Ayarlar' },
];

const GROUPS: ('Temel Bölümler' | 'Ev' | 'Zamanınız')[] = [
  'Temel Bölümler',
  'Ev',
  'Zamanınız',
];

export default function App() {
  const {
    state,
    setState,
    currencySymbol,
    formatMoney,
    exportBackup,
    importBackup,
    resetToDefaults,
  } = usePlannerStore();

  const defaultCalendarMonthKey = useMemo(() => {
    const now = new Date();
    const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return SIXTEEN_MONTHS.some((m) => m.key === key) ? key : '2026-12';
  }, []);

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [standaloneWidget, setStandaloneWidget] = useState<WidgetSectionId | null>(() =>
    getInitialStandaloneWidget()
  );
  const [pageDirection, setPageDirection] = useState<'next' | 'prev' | null>(null);
  const [calendarOpts, setCalendarOpts] = useState<{
    mode: 'monthly' | 'weekly';
    monthKey: string;
    weekNumber: number;
  }>({
    mode: 'monthly',
    monthKey: defaultCalendarMonthKey,
    weekNumber: 1,
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const swipeStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    blocked: boolean;
  } | null>(null);

  const coverTheme = COVER_THEMES[state.settings.coverTheme || 'forest'];

  const orderedSections = useMemo<SectionId[]>(() => {
    const enabledToggleables = (Object.keys(SECTION_LABELS) as ToggleableSectionId[]).filter(
      (id) => state.settings.enabledSections[id]
    );
    return ['home', 'widgets', 'calendar', ...enabledToggleables, 'settings'];
  }, [state.settings.enabledSections]);

  const currentSectionIndex = Math.max(0, orderedSections.indexOf(activeSection));
  const prevSectionId = currentSectionIndex > 0 ? orderedSections[currentSectionIndex - 1] : null;
  const nextSectionId =
    currentSectionIndex < orderedSections.length - 1
      ? orderedSections[currentSectionIndex + 1]
      : null;

  const getSectionShortTitle = (id: SectionId): string => {
    if (id === 'home') return 'Kapak';
    if (id === 'widgets') return 'Bölüm Widgetları';
    if (id === 'calendar') return 'Takvim & 70 Hafta';
    if (id === 'settings') return 'Ayarlar & Rehber';
    return SECTION_LABELS[id].title;
  };

  const setStandaloneUrl = (widgetId: WidgetSectionId | null) => {
    setStandaloneWidget(widgetId);
    try {
      const url = new URL(window.location.href);
      if (widgetId) {
        url.searchParams.set('widget', widgetId);
      } else {
        url.searchParams.delete('widget');
      }
      window.history.replaceState(null, '', url.toString());
    } catch {
      // ignore history errors
    }
  };

  const handleNavigate = (
    section: SectionId,
    opts?: { monthKey?: string; weekNumber?: number; direction?: 'next' | 'prev' }
  ) => {
    const prevIdx = orderedSections.indexOf(activeSection);
    const nextIdx = orderedSections.indexOf(section);
    if (opts?.direction) {
      setPageDirection(opts.direction);
    } else if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
      setPageDirection(nextIdx > prevIdx ? 'next' : 'prev');
    } else {
      setPageDirection(null);
    }

    setActiveSection(section);
    if (section === 'calendar' && opts) {
      setCalendarOpts((prev) => ({
        mode: opts.weekNumber ? 'weekly' : 'monthly',
        monthKey: opts.monthKey || prev.monthKey,
        weekNumber: opts.weekNumber || prev.weekNumber,
      }));
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const isSwipeBlockedTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    if (target.closest('canvas, input, textarea, select, [contenteditable="true"], [data-no-swipe="true"], .touch-none')) {
      return true;
    }
    let el: HTMLElement | null = target;
    while (el && el.tagName !== 'MAIN') {
      const style = window.getComputedStyle(el);
      if (
        (style.overflowX === 'auto' || style.overflowX === 'scroll') &&
        el.scrollWidth > el.clientWidth + 4
      ) {
        return true;
      }
      el = el.parentElement;
    }
    return false;
  };

  const handlePageTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    if (e.touches.length !== 1) {
      swipeStartRef.current = null;
      return;
    }
    const touch = e.touches[0];
    swipeStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
      blocked: isSwipeBlockedTarget(e.target),
    };
  };

  const handlePageTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.blocked || e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;

    if (elapsed > 600) return;
    if (Math.abs(dx) < 65) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.45) return;

    if (dx < 0 && nextSectionId) {
      handleNavigate(nextSectionId, { direction: 'next' });
    } else if (dx > 0 && prevSectionId) {
      handleNavigate(prevSectionId, { direction: 'prev' });
    }
  };

  const isSectionVisible = (id: SectionId) =>
    id === 'home' ||
    id === 'widgets' ||
    id === 'calendar' ||
    id === 'settings' ||
    state.settings.enabledSections[id as ToggleableSectionId];

  const visibleRightTabs = ALL_RIGHT_TABS.filter((t) => isSectionVisible(t.id));

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeView state={state} />;
      case 'widgets':
        return (
          <WidgetsView
            state={state}
            setState={setState}
            formatMoney={formatMoney}
            currencySymbol={currencySymbol}
            onOpenSection={handleNavigate}
            onOpenStandalone={(wId) => setStandaloneUrl(wId)}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            key={`${calendarOpts.mode}-${calendarOpts.monthKey}-${calendarOpts.weekNumber}`}
            state={state}
            setState={setState}
            initialMode={calendarOpts.mode}
            initialMonthKey={calendarOpts.monthKey}
            initialWeekNumber={calendarOpts.weekNumber}
          />
        );
      case 'tasks':
        return <TasksProjectsView state={state} setState={setState} />;
      case 'goals':
        return <GoalsHabitsView state={state} setState={setState} />;
      case 'expenses':
        return (
          <ExpensesBudgetView
            state={state}
            setState={setState}
            formatMoney={formatMoney}
            currencySymbol={currencySymbol}
            onGoToSettings={() => handleNavigate('settings')}
          />
        );
      case 'notes':
        return <NotesListsView state={state} setState={setState} />;
      case 'reviews':
        return <ReviewsView state={state} setState={setState} />;
      case 'menus':
        return <MenuRecipesView state={state} setState={setState} />;
      case 'shopping':
        return <ShoppingInventoryView state={state} setState={setState} />;
      case 'cleaning':
        return <CleaningChecklistsView state={state} setState={setState} />;
      case 'family':
        return <FamilyDocsView state={state} setState={setState} />;
      case 'schedule':
        return (
          <ScheduleEventsView
            state={state}
            setState={setState}
            formatMoney={formatMoney}
            currencySymbol={currencySymbol}
          />
        );
      case 'health':
        return <HealthView state={state} setState={setState} />;
      case 'travel':
        return (
          <TravelBirthdaysView
            state={state}
            setState={setState}
            formatMoney={formatMoney}
            currencySymbol={currencySymbol}
          />
        );
      case 'settings':
        return (
          <SettingsGuideView
            state={state}
            setState={setState}
            exportBackup={exportBackup}
            importBackup={importBackup}
            resetToDefaults={resetToDefaults}
          />
        );
    }
  };

  if (standaloneWidget) {
    return (
      <div className="min-h-screen agenda-desk-bg text-[#1E1C19] p-3 sm:p-6 flex flex-col items-center justify-start">
        <div className="w-full max-w-lg space-y-4">
          <div className="flex items-center justify-between gap-2 bg-[#FCFBF7] border border-[#DDD5C5] rounded-xl px-3.5 py-2.5 shadow-xs">
            <button
              onClick={() => {
                setStandaloneUrl(null);
                handleNavigate('widgets');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E1C19] hover:text-[#2D5A47]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Tüm Ajandaya Dön</span>
            </button>
            <span className="text-[11px] font-medium text-[#70685D] truncate">
              {state.settings.ownerName} · Tekil Widget
            </span>
          </div>

          <SectionWidgetCard
            id={standaloneWidget}
            state={state}
            setState={setState}
            formatMoney={formatMoney}
            currencySymbol={currencySymbol}
            standalone
            onOpenSection={(section, opts) => {
              setStandaloneUrl(null);
              handleNavigate(section, opts);
            }}
          />

          <p className="text-center text-[11px] text-[#70685D]">
            Tarayıcı menüsünden <strong>Ana ekrana ekle</strong> diyerek yalnızca bu bölümü telefon ana ekranınıza kısayol olarak ekleyebilirsiniz.
          </p>
        </div>
        <OfflineIndicator />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col agenda-desk-bg text-[#1E1C19] overflow-x-clip">
      {/* Top Bar Contract: 3 compact zones */}
      <header className="sticky top-0 z-30 bg-[#FCFBF7]/95 backdrop-blur border-b border-[#DED8CA] px-3 sm:px-6 py-2.5 max-xl:landscape:py-1.5 flex items-center justify-between gap-4 sm:gap-8 no-print">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="xl:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#D8D0C0] text-[#1E1C19] bg-white shrink-0"
            aria-label="Ajanda menüsünü aç/kapat"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <button
            onClick={() => handleNavigate('home')}
            className="text-base sm:text-lg font-semibold tracking-tight text-[#1E1C19] whitespace-nowrap truncate font-display"
          >
            Dijital Planlayıcı
          </button>
        </div>

        <nav className="hidden md:flex flex-1 items-center justify-evenly max-w-2xl gap-4 text-sm font-medium text-[#57524A]">
          <button
            onClick={() => handleNavigate('home')}
            className={`hover:text-[#1E1C19] transition-colors whitespace-nowrap shrink-0 ${
              activeSection === 'home' ? 'text-[#1E1C19] font-semibold underline underline-offset-4' : ''
            }`}
          >
            Kapak
          </button>
          <button
            onClick={() => handleNavigate('widgets')}
            className={`hover:text-[#1E1C19] transition-colors whitespace-nowrap shrink-0 ${
              activeSection === 'widgets' ? 'text-[#1E1C19] font-semibold underline underline-offset-4' : ''
            }`}
          >
            Widgetlar
          </button>
          <button
            onClick={() => handleNavigate('calendar')}
            className={`hover:text-[#1E1C19] transition-colors whitespace-nowrap shrink-0 ${
              activeSection === 'calendar' ? 'text-[#1E1C19] font-semibold underline underline-offset-4' : ''
            }`}
          >
            Takvim
          </button>
          {state.settings.enabledSections.tasks && (
            <button
              onClick={() => handleNavigate('tasks')}
              className={`hover:text-[#1E1C19] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'tasks' ? 'text-[#1E1C19] font-semibold underline underline-offset-4' : ''
              }`}
            >
              Görevler
            </button>
          )}
          {state.settings.enabledSections.expenses && (
            <button
              onClick={() => handleNavigate('expenses')}
              className={`hover:text-[#1E1C19] transition-colors whitespace-nowrap shrink-0 ${
                activeSection === 'expenses' ? 'text-[#1E1C19] font-semibold underline underline-offset-4' : ''
              }`}
            >
              Bütçe
            </button>
          )}
          <button
            onClick={() => handleNavigate('settings')}
            className={`hover:text-[#1E1C19] transition-colors whitespace-nowrap shrink-0 ${
              activeSection === 'settings' ? 'text-[#1E1C19] font-semibold underline underline-offset-4' : ''
            }`}
          >
            Ayarlar
          </button>
        </nav>

        <div className="shrink-0">
          <button
            onClick={() => window.print()}
            style={{ backgroundColor: coverTheme.accent }}
            className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 text-xs font-medium text-white rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>A4 Yazdır</span>
          </button>
        </div>
      </header>

      {/* Open Physical Agenda Binder Shell */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-1 sm:px-4 lg:px-6 py-2 sm:py-4 lg:py-6 flex items-stretch">
        <div
          style={{
            backgroundColor: coverTheme.coverBg,
            borderColor: coverTheme.coverBorder,
          }}
          className="flex-1 flex flex-row max-xl:landscape:flex-col-reverse xl:flex-row rounded-2xl border-2 p-1 sm:p-3 shadow-xl relative min-w-0"
        >
          {/* Left Leather/Bookcloth Agenda Index Sidebar (Desktop xl+ / Mobile Slide-over) */}
          <aside
            className={`${
              mobileMenuOpen
                ? 'fixed inset-y-0 left-0 z-40 block pt-16 shadow-2xl'
                : 'hidden'
            } xl:static xl:block xl:pt-0 w-64 shrink-0 bg-[#F4F0E7] border border-[#DDD5C5] rounded-l-xl p-4 overflow-y-auto no-print`}
          >
            <div className="space-y-5">
              {/* Agenda Owner Plate */}
              <div className="pb-3 border-b border-[#DED6C6]">
                <p className="text-[11px] font-medium text-[#70685D]">Ajanda Bölümleri</p>
                <p className="text-base font-semibold text-[#1E1C19] font-display truncate mt-0.5">
                  {state.settings.ownerName}
                </p>
              </div>

              {/* Primary */}
              <div className="space-y-1">
                <button
                  onClick={() => handleNavigate('home')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    activeSection === 'home'
                      ? 'bg-[#FCFBF7] text-[#1E1C19] font-semibold shadow-sm border border-[#DED6C6]'
                      : 'text-[#4A453D] hover:bg-[#EAE4D7]'
                  }`}
                >
                  <span
                    className="w-2 h-4 rounded-sm shrink-0"
                    style={{ backgroundColor: TAB_COLORS.home }}
                  />
                  <Home className="w-4 h-4 shrink-0" />
                  <span className="truncate">Kapak</span>
                </button>
                <button
                  onClick={() => handleNavigate('widgets')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    activeSection === 'widgets'
                      ? 'bg-[#FCFBF7] text-[#1E1C19] font-semibold shadow-sm border border-[#DED6C6]'
                      : 'text-[#4A453D] hover:bg-[#EAE4D7]'
                  }`}
                >
                  <span
                    className="w-2 h-4 rounded-sm shrink-0"
                    style={{ backgroundColor: TAB_COLORS.widgets }}
                  />
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span className="truncate">Bölüm Widgetları</span>
                </button>
                <button
                  onClick={() => handleNavigate('calendar')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    activeSection === 'calendar'
                      ? 'bg-[#FCFBF7] text-[#1E1C19] font-semibold shadow-sm border border-[#DED6C6]'
                      : 'text-[#4A453D] hover:bg-[#EAE4D7]'
                  }`}
                >
                  <span
                    className="w-2 h-4 rounded-sm shrink-0"
                    style={{ backgroundColor: TAB_COLORS.calendar }}
                  />
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span className="truncate">Takvim & 70 Hafta</span>
                </button>
              </div>

              {/* 12 Sections by Group */}
              {GROUPS.map((group) => {
                const items = (Object.keys(SECTION_LABELS) as ToggleableSectionId[]).filter(
                  (id) =>
                    SECTION_LABELS[id].group === group &&
                    state.settings.enabledSections[id]
                );
                if (items.length === 0) return null;

                return (
                  <div key={group} className="space-y-1">
                    <p className="px-3 text-[11px] font-semibold text-[#7A7164]">{group}</p>
                    {items.map((id) => {
                      const Icon = SECTION_ICONS[id];
                      const active = activeSection === id;
                      return (
                        <button
                          key={id}
                          onClick={() => handleNavigate(id)}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#FCFBF7] text-[#1E1C19] font-semibold shadow-sm border border-[#DED6C6]'
                              : 'text-[#4A453D] hover:bg-[#EAE4D7]'
                          }`}
                        >
                          <span
                            className="w-2 h-4 rounded-sm shrink-0"
                            style={{ backgroundColor: TAB_COLORS[id] }}
                          />
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{SECTION_LABELS[id].title}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}

              <div className="pt-3 border-t border-[#DED6C6] space-y-2">
                <button
                  onClick={() => handleNavigate('settings')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors whitespace-nowrap ${
                    activeSection === 'settings'
                      ? 'bg-[#FCFBF7] text-[#1E1C19] font-semibold shadow-sm border border-[#DED6C6]'
                      : 'text-[#4A453D] hover:bg-[#EAE4D7]'
                  }`}
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span className="truncate">Ayarlar & Rehber</span>
                </button>
                <PWAInstallButton variant="sidebar" />
              </div>
            </div>
          </aside>

          {/* Left-edge Brass Ring-Binder Spine (Desktop xl+) */}
          <div
            aria-hidden="true"
            className="hidden xl:flex flex-col justify-between py-12 w-7 shrink-0 bg-gradient-to-r from-[#D5CEC0] via-[#E8E2D6] to-[#D8D1C4] border-y border-[#C8C0B0] relative z-10 no-print"
          >
            {Array.from({ length: 7 }).map((_, idx) => (
              <div key={idx} className="relative flex items-center justify-center h-8">
                <div className="w-2.5 h-2.5 rounded-full bg-[#3B362F]/35 absolute left-0.5" />
                <div className="w-8 h-3 rounded-full bg-gradient-to-b from-[#E5D3A8] via-[#B89858] to-[#8C703A] border border-[#785E2F]/50 shadow-sm z-10" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#3B362F]/35 absolute right-0.5" />
              </div>
            ))}
          </div>

          {/* Center Paper Stack */}
          <div className="flex-1 min-w-0 flex flex-col print-full">
            {/* Open Cream Ivory Paper Page (Supports finger swipe between sections) */}
            <main
              onTouchStart={handlePageTouchStart}
              onTouchEnd={handlePageTouchEnd}
              className="flex-1 min-w-0 agenda-paper rounded-l-xl max-xl:landscape:rounded-l-md max-xl:landscape:rounded-b-xl xl:rounded-l-none rounded-r-md border border-[#DDD5C5] p-2.5 sm:p-6 lg:p-8 print-full relative flex flex-col justify-between gap-6"
            >
              {/* Subtle corner ribbon bookmark accent on top right */}
              <div
                aria-hidden="true"
                style={{ backgroundColor: coverTheme.ribbon }}
                className="hidden sm:block absolute top-0 right-10 w-5 h-9 rounded-b-sm shadow-sm opacity-90 no-print"
              />

              <div
                key={activeSection}
                className={`max-w-6xl mx-auto w-full min-w-0 print-full ${
                  pageDirection === 'next'
                    ? 'agenda-page-flip-next'
                    : pageDirection === 'prev'
                    ? 'agenda-page-flip-prev'
                    : ''
                }`}
              >
                {renderSection()}
              </div>

              {/* Notebook Page-Turn Footer (Swipe / Tap Navigation) */}
              <footer className="max-w-6xl mx-auto w-full pt-4 border-t border-[#E6DFD1] flex items-center justify-between gap-2 text-xs text-[#57524A] no-print">
                {prevSectionId ? (
                  <button
                    onClick={() => handleNavigate(prevSectionId, { direction: 'prev' })}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg hover:bg-[#F3EFE6] text-[#1E1C19] font-medium transition-colors min-w-0 max-w-[42%]"
                  >
                    <ChevronLeft className="w-4 h-4 shrink-0 text-[#70685D]" />
                    <span className="truncate">{getSectionShortTitle(prevSectionId)}</span>
                  </button>
                ) : (
                  <span className="w-8" />
                )}

                <span className="font-mono tabular-nums text-[11px] text-[#8C8375] shrink-0">
                  {currentSectionIndex + 1} / {orderedSections.length}
                </span>

                {nextSectionId ? (
                  <button
                    onClick={() => handleNavigate(nextSectionId, { direction: 'next' })}
                    className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg hover:bg-[#F3EFE6] text-[#1E1C19] font-medium transition-colors min-w-0 max-w-[42%] justify-end"
                  >
                    <span className="truncate">{getSectionShortTitle(nextSectionId)}</span>
                    <ChevronRight className="w-4 h-4 shrink-0 text-[#70685D]" />
                  </button>
                ) : (
                  <span className="w-8" />
                )}
              </footer>
            </main>
          </div>

          {/* All Active Cardstock Divider Tabs (Expand to fill height on right edge; expand to fill width on top edge in landscape) */}
          <nav
            aria-label="Hızlı Ajanda Ayraçları"
            className="flex flex-col max-xl:landscape:flex-row max-xl:landscape:flex-wrap max-xl:landscape:items-end xl:flex-col items-stretch gap-[2px] max-xl:landscape:gap-[3px] xl:gap-1 pt-1 pb-1 max-xl:landscape:py-0 max-xl:landscape:px-1 xl:py-3 pl-0 xl:pl-1.5 sticky max-xl:landscape:static top-14 h-[calc(100dvh-5rem)] max-xl:landscape:h-auto xl:h-[calc(100dvh-5.5rem)] overflow-y-auto max-xl:landscape:overflow-visible self-start max-xl:landscape:self-stretch max-xl:landscape:w-full shrink-0 -ml-[1px] max-xl:landscape:ml-0 max-xl:landscape:-mb-[1px] z-20 no-print"
          >
            {visibleRightTabs.map((tab) => {
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleNavigate(tab.id)}
                  style={{
                    backgroundColor: isActive ? '#FCFBF7' : TAB_COLORS[tab.id],
                    color: isActive ? '#1E1C19' : '#FFFFFF',
                  }}
                  className={`grow shrink-0 inline-flex items-center justify-center xl:justify-start gap-[2px] max-xl:landscape:gap-1 xl:gap-1.5 [writing-mode:vertical-rl] max-xl:landscape:[writing-mode:horizontal-tb] xl:[writing-mode:horizontal-tb] px-[3.5px] py-[4px] max-xl:landscape:px-2 max-xl:landscape:py-1.5 xl:px-3 xl:py-1.5 rounded-r-md max-xl:landscape:rounded-r-none max-xl:landscape:rounded-t-md xl:rounded-t-none xl:rounded-r-lg text-[8.5px] max-xl:landscape:text-[10.5px] xl:text-xs leading-none max-xl:landscape:leading-tight xl:leading-normal font-semibold tracking-normal xl:tracking-wide transition-transform text-center xl:text-left shadow-sm whitespace-nowrap border-y border-r max-xl:landscape:border-y-0 max-xl:landscape:border-t max-xl:landscape:border-x xl:border-t-0 xl:border-y xl:border-r xl:min-h-[32px] ${
                    isActive
                      ? 'border-[#DDD5C5] font-bold'
                      : 'border-black/15 opacity-95 hover:opacity-100 xl:hover:translate-x-0.5'
                  }`}
                >
                  {isActive && (
                    <span
                      className="w-1 h-1 max-xl:landscape:w-1.5 max-xl:landscape:h-1.5 xl:w-1.5 xl:h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: TAB_COLORS[tab.id] }}
                    />
                  )}
                  <span className="xl:hidden">{tab.mobileLabel ?? tab.label}</span>
                  <span className="hidden xl:inline">{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <OfflineIndicator />
    </div>
  );
}

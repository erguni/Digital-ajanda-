export type CurrencyCode = 'TRY' | 'EUR' | 'USD' | 'GBP' | 'CUSTOM';

export type SectionId =
  | 'home'
  | 'widgets'
  | 'calendar'
  | 'tasks'
  | 'goals'
  | 'expenses'
  | 'notes'
  | 'reviews'
  | 'menus'
  | 'shopping'
  | 'cleaning'
  | 'family'
  | 'schedule'
  | 'health'
  | 'travel'
  | 'settings';

export type ToggleableSectionId = Exclude<SectionId, 'home' | 'widgets' | 'calendar' | 'settings'>;

export interface ColorCategory {
  id: string;
  name: string;
  hex: string;
}

export type AgendaCoverTheme = 'forest' | 'burgundy' | 'navy' | 'sand';

export interface PlannerSettings {
  ownerName: string;
  plannerTitle: string;
  coverTheme?: AgendaCoverTheme;
  currency: CurrencyCode;
  customCurrencySymbol: string;
  expenseCategories: string[]; // Global expense categories (default 12, expandable)
  incomeCategories?: string[]; // Global income categories (default 5, expandable)
  colorCategories: ColorCategory[];
  enabledSections: Record<ToggleableSectionId, boolean>;
  widgetPrefs?: {
    hiddenIds?: SectionId[];
    order?: SectionId[];
  };
}

export interface CalendarEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  colorCategoryId: string;
}

export interface MonthMetadata {
  monthKey: string; // YYYY-MM
  importantNotes: string;
  dontForget: string;
  upcoming: string;
}

export interface WeeklySpread {
  weekNumber: number; // 1..70
  startDate: string; // user-editable free text e.g. "14 Eylül 2026"
  endDate: string;
  priorities: string[]; // 5 priority lines
  days: {
    mon: string;
    tue: string;
    wed: string;
    thu: string;
    fri: string;
    sat: string;
    sun: string;
  };
  notes: string;
}

export interface ProjectStep {
  id: string;
  text: string;
  done: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  dueDate: string;
  colorCategoryId: string;
  steps: ProjectStep[];
}

export interface QuickTask {
  id: string;
  title: string;
  dueDate: string;
  colorCategoryId: string;
  done: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  timeframe: string;
  colorCategoryId: string;
  progress: number; // 0..100
  nextStep: string;
}

export interface HabitItem {
  id: string;
  name: string;
  colorCategoryId: string;
  // keyed by YYYY-MM -> array of day numbers (1..31) completed
  completedDays: Record<string, number[]>;
}

export interface ExpenseTransaction {
  id: string;
  monthKey: string; // YYYY-MM
  date: string;
  categoryIndex: number; // referencing global expenseCategories
  description: string;
  amount: number;
}

export interface RecurringExpenseRule {
  id: string;
  startMonthKey: string; // YYYY-MM (inclusive)
  endMonthKey?: string; // YYYY-MM (exclusive: stops starting at this month)
  dayOfMonth: number; // 1..31
  categoryIndex: number;
  description: string;
  amount: number;
}

export interface IncomeTransaction {
  id: string;
  monthKey: string; // YYYY-MM
  date: string;
  categoryIndex: number; // referencing global incomeCategories
  description: string;
  amount: number;
}

export interface RecurringIncomeRule {
  id: string;
  startMonthKey: string; // YYYY-MM (inclusive)
  endMonthKey?: string; // YYYY-MM (exclusive)
  dayOfMonth: number; // 1..31
  categoryIndex: number;
  description: string;
  amount: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string;
}

export interface NoteItem {
  id: string;
  category: 'fikirler' | 'bekleyenler' | 'istek' | 'notlar';
  title: string;
  content: string;
  colorCategoryId: string;
  updatedAt: string;
}

export interface SketchStroke {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
}

export interface PlacedSticker {
  id: string;
  stickerId: string;
  x: number;
  y: number;
  label?: string;
}

export interface PeriodReview {
  id: string; // Q1, Q2, Q3, Q4, YEAR
  label: string;
  wins: string;
  challenges: string;
  lessons: string;
  nextFocus: string;
}

export interface WeeklyMenuDay {
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
}

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface RecipeItem {
  id: string;
  title: string;
  prepTime: string;
  servings: string;
  category: string;
  ingredients: string[];
  steps: string[];
}

export type SupermarketAisle =
  | 'Manav'
  | 'Süt & Kahvaltılık'
  | 'Et & Balık'
  | 'Fırın & Ekmek'
  | 'Kuru Gıda'
  | 'Dondurulmuş'
  | 'Temizlik'
  | 'Kişisel Bakım';

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  aisle: SupermarketAisle;
  checked: boolean;
}

export type InventoryCategory = 'Kuru Gıda' | 'Dondurucu' | 'Temizlik Malzemesi';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  minQuantity: number;
}

export interface CleaningTask {
  id: string;
  title: string;
  frequency: 'Günlük' | 'Haftalık' | 'Aylık' | 'Mevsimlik';
  room: 'Mutfak' | 'Salon' | 'Yatak Odası' | 'Banyo' | 'Antre & Balkon';
  done: boolean;
}

export interface RecurringChecklist {
  id: string;
  title: string;
  category: string;
  items: { id: string; text: string; done: boolean }[];
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  birthDate: string;
  bloodType: string;
  allergies: string;
  sizes: string;
  notes: string;
}

export interface ExpiringDocument {
  id: string;
  title: string;
  ownerName: string;
  docNumber: string;
  expiryDate: string; // YYYY-MM-DD
  notes: string;
}

export interface ScheduleSlot {
  id: string;
  timeLabel: string;
  days: Record<DayKey, string>;
}

export interface EventDueItem {
  id: string;
  title: string;
  kind: 'Etkinlik' | 'Kayıt' | 'Aidat';
  date: string;
  amount: number;
  paid: boolean;
  colorCategoryId: string;
}

export interface DoctorAppointment {
  id: string;
  doctor: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  notes: string;
  completed: boolean;
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  notes: string;
  active: boolean;
}

export interface HealthMetricDef {
  id: string;
  label: string;
  unit: string;
}

export interface HealthLogEntry {
  id: string;
  date: string;
  metricId: string;
  value: string;
  note: string;
}

export interface TripReservation {
  id: string;
  type: 'Ulaşım' | 'Konaklama' | 'Aktivite';
  title: string;
  refCode: string;
  dateTime: string;
}

export interface TripItineraryDay {
  id: string;
  dayLabel: string;
  plan: string;
}

export interface TripPackingItem {
  id: string;
  text: string;
  packed: boolean;
}

export interface TripExpense {
  id: string;
  title: string;
  amount: number;
}

export interface TripPlan {
  id: string;
  destination: string;
  dateRange: string;
  budget: number;
  reservations: TripReservation[];
  itinerary: TripItineraryDay[];
  packingList: TripPackingItem[];
  expenses: TripExpense[];
}

export interface BirthdayEntry {
  id: string;
  month: number; // 1..12 (perpetual, no year)
  day: number; // 1..31
  personName: string;
  giftIdeas: string;
  giftBought: boolean;
}

export interface PlannerState {
  settings: PlannerSettings;
  calendarEvents: CalendarEvent[];
  monthMeta: Record<string, MonthMetadata>;
  weeks: Record<number, WeeklySpread>;
  projects: ProjectItem[];
  quickTasks: QuickTask[];
  goals: GoalItem[];
  habits: HabitItem[];
  // keyed by monthKey -> array of category budgets (null = inherit from previous month)
  monthBudgets: Record<string, (number | null)[]>;
  expenseTransactions: ExpenseTransaction[];
  recurringExpenses?: RecurringExpenseRule[];
  monthIncomeBudgets?: Record<string, (number | null)[]>;
  incomeTransactions?: IncomeTransaction[];
  recurringIncomes?: RecurringIncomeRule[];
  savingsGoals: SavingsGoal[];
  notes: NoteItem[];
  sketchStrokes: SketchStroke[];
  placedStickers: PlacedSticker[];
  reviews: PeriodReview[];
  weeklyMenu: Record<DayKey, WeeklyMenuDay>;
  recipes: RecipeItem[];
  shoppingList: ShoppingItem[];
  inventory: InventoryItem[];
  cleaningTasks: CleaningTask[];
  recurringChecklists: RecurringChecklist[];
  familyMembers: FamilyMember[];
  expiringDocs: ExpiringDocument[];
  scheduleSlots: ScheduleSlot[];
  eventsAndDues: EventDueItem[];
  appointments: DoctorAppointment[];
  medications: MedicationItem[];
  healthMetrics: HealthMetricDef[];
  healthLogs: HealthLogEntry[];
  trips: TripPlan[];
  birthdays: BirthdayEntry[];
}

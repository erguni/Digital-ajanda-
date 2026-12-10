import { PlannerState, ToggleableSectionId } from '../types/planner';

export interface DatedMonthInfo {
  key: string; // YYYY-MM
  year: number;
  monthIndex: number; // 0..11
  shortLabel: string; // EYL, EKİ, etc.
  name: string; // Eylül 2026
}

export const TURKISH_MONTH_NAMES = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export const TURKISH_MONTH_SHORT = [
  'OCA',
  'ŞUB',
  'MAR',
  'NİS',
  'MAY',
  'HAZ',
  'TEM',
  'AĞU',
  'EYL',
  'EKİ',
  'KAS',
  'ARA',
];

export const TURKISH_WEEKDAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const TURKISH_WEEKDAYS_FULL = [
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
  'Pazar',
];

// 16-month dated cycle: Eylül 2026 -> Aralık 2027 (matching the product's 16-month calendar)
export const SIXTEEN_MONTHS: DatedMonthInfo[] = (() => {
  const result: DatedMonthInfo[] = [];
  let year = 2026;
  let monthIndex = 8; // September (Eylül)
  for (let i = 0; i < 16; i++) {
    const key = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    result.push({
      key,
      year,
      monthIndex,
      shortLabel: TURKISH_MONTH_SHORT[monthIndex],
      name: `${TURKISH_MONTH_NAMES[monthIndex]} ${year}`,
    });
    monthIndex++;
    if (monthIndex > 11) {
      monthIndex = 0;
      year++;
    }
  }
  return result;
})();

export const SECTION_LABELS: Record<
  ToggleableSectionId,
  { title: string; group: 'Temel Bölümler' | 'Ev' | 'Zamanınız'; description: string }
> = {
  tasks: {
    title: 'Görevler & Projeler',
    group: 'Temel Bölümler',
    description: 'Adımları ve son tarihleriyle görevler ve projeler',
  },
  goals: {
    title: 'Hedefler & Alışkanlıklar',
    group: 'Temel Bölümler',
    description: 'Hedef takibi ve aylık alışkanlık çizelgesi',
  },
  expenses: {
    title: 'Gelir, Harcama & Bütçe',
    group: 'Temel Bölümler',
    description: 'Gelir/gider kategorileri, 16 ay bütçe ve birikim takibi',
  },
  notes: {
    title: 'Notlar & Kareli Alan',
    group: 'Temel Bölümler',
    description: 'Fikirler, bekleyenler, çizim alanı ve çıkartmalar',
  },
  reviews: {
    title: 'Değerlendirmeler',
    group: 'Temel Bölümler',
    description: 'Çeyrek dönem ve yıl sonu değerlendirmeleri',
  },
  menus: {
    title: 'Menüler & Tarifler',
    group: 'Ev',
    description: 'Tarihsiz haftalık menü, tarifler ve 100 yemek fikri',
  },
  shopping: {
    title: 'Alışveriş & Stok',
    group: 'Ev',
    description: 'Market reyonlarına göre liste ve ev envanteri',
  },
  cleaning: {
    title: 'Temizlik & Kontrol Listeleri',
    group: 'Ev',
    description: 'Rutinler, oda oda görevler ve hazır kontrol listeleri',
  },
  family: {
    title: 'Aile & Belgeler',
    group: 'Ev',
    description: 'Aile bilgi kartları ve süresi dolan belgeler',
  },
  schedule: {
    title: 'Haftalık Program & Aidatlar',
    group: 'Zamanınız',
    description: 'Özel saat dilimli program, etkinlik ve aidatlar',
  },
  health: {
    title: 'Sağlık',
    group: 'Zamanınız',
    description: 'Doktor randevuları, ilaçlar ve özel ölçümler',
  },
  travel: {
    title: 'Seyahat & Doğum Günleri',
    group: 'Zamanınız',
    description: 'Gezi planı, bavul listesi ve kalıcı doğum günü takvimi',
  },
};

export const STICKER_PACK = [
  { id: 'priority', label: 'Öncelik', color: '#B91C1C', bg: '#FEE2E2' },
  { id: 'done', label: 'Tamamlandı', color: '#15803D', bg: '#DCFCE7' },
  { id: 'meeting', label: 'Toplantı', color: '#1D4ED8', bg: '#DBEAFE' },
  { id: 'home', label: 'Ev İşi', color: '#0F766E', bg: '#CCFBF1' },
  { id: 'budget', label: 'Ödeme Günü', color: '#B45309', bg: '#FEF3C7' },
  { id: 'idea', label: 'Yeni Fikir', color: '#6D28D9', bg: '#EDE9FE' },
  { id: 'health', label: 'Sağlık', color: '#BE123C', bg: '#FFE4E6' },
  { id: 'travel', label: 'Seyahat', color: '#0369A1', bg: '#E0F2FE' },
  { id: 'celebrate', label: 'Kutlama', color: '#A16207', bg: '#FEF9C3' },
  { id: 'focus', label: 'Odak Zamanı', color: '#334155', bg: '#F1F5F9' },
];

export const MEAL_IDEAS_LIBRARY: { category: string; ideas: string[] }[] = [
  {
    category: 'Hızlı Akşam Yemekleri',
    ideas: [
      'Zeytinyağlı Pırasa & Yoğurt',
      'Fırında Baharatlı Tavuk Baget & Patates',
      'Kırmızı Mercimek Çorbası & Tam Buğday Tost',
      'Domates Soslu Penne & Roka Salatası',
      'Sebzeli Wok Tavuk & Basmati Pilav',
      'Izgara Köfte & Piyaz',
      'Ispanaklı Yumurtalı Güveç',
      'Ton Balıklı Avokadolu Salata',
      'Fırında Somon & Buharda Brokoli',
      'Kıymalı Karnabahar Yemeği',
      'Mantarlı Kremasız Tavuk Sote',
      'Kabak Mücver & Cacık',
      'Nohutlu Bulgur Pilavı & Ayran',
      'Ev Yapımı Tavuk Döner Dürüm',
      'Menemen & Zeytin Tabağı',
    ],
  },
  {
    category: 'Tencere & Geleneksel',
    ideas: [
      'Etli Kuru Fasulye & Pirinç Pilavı',
      'Zeytinyağlı Taze Fasulye',
      'İzmir Köfte',
      'Hünkar Beğendi',
      'Zeytinyağlı Enginar',
      'Biber Dolması',
      'Yayla Çorbası & Fırın Mücver',
      'Karnıyarık & Cacık',
      'Mercimekli Bulgur Pilavı',
      'Barbunya Pilaki',
      'Tas Kebabı & Püre',
      'Fırında Beşamelli Ispanak',
      'Domatesli Şehriye Çorbası',
      'Zeytinyağlı Yaprak Sarma',
      'Sebzeli Türlü',
    ],
  },
  {
    category: 'Hafif Öğle & Salatalar',
    ideas: [
      'Kinoalı Nar Ekşili Yeşil Salata',
      'Izgara Hellimli Akdeniz Salatası',
      'Fırınlanmış Balkabağı Çorbası',
      'Humus & Fırın Sebze Tabağı',
      'Yoğurtlu Semizotu Salatası',
      'Peynirli Tam Buğday Krep',
      'Mercimek Köftesi & Yeşillik',
      'Fırınlanmış Nohutlu Sezar Salata',
      'Avokadolu Poşe Yumurta',
      'Ezogelin Çorbası',
    ],
  },
  {
    category: 'Kahvaltı Alternatifleri',
    ideas: [
      'Yulaflı Muzlu Pankek',
      'Lor Peynirli & Dereotlu Omlet',
      'Çılbır (Yoğurtlu Poşe Yumurta)',
      'Tahin Pekmez & Cevizli Tam Ekmek',
      'Fırında Dereotlu Poğaça',
      'Granola & Ev Yoğurdu & Mevsim Meyvesi',
      'Kaşarlı Mantarlı Tost',
      'Sucuklu Yumurta & Söğüş',
    ],
  },
];

export const COVER_THEMES = {
  forest: {
    label: 'Orman Yeşili',
    coverBg: '#233B31',
    coverBorder: '#355748',
    accent: '#2D5A47',
    foil: '#DFC793',
    ribbon: '#9E3B42',
  },
  burgundy: {
    label: 'Bordo Cilt',
    coverBg: '#4A202A',
    coverBorder: '#69323F',
    accent: '#7C2D3B',
    foil: '#E5CFA0',
    ribbon: '#2D5A47',
  },
  navy: {
    label: 'Lacivert Keten',
    coverBg: '#1E2D42',
    coverBorder: '#314766',
    accent: '#284266',
    foil: '#E2CCA0',
    ribbon: '#B45309',
  },
  sand: {
    label: 'Kum Taşı Keten',
    coverBg: '#6B5E4E',
    coverBorder: '#857766',
    accent: '#594D3E',
    foil: '#F7EFE0',
    ribbon: '#2D5A47',
  },
} as const;

export const DEFAULT_PLANNER_STATE: PlannerState = {
  settings: {
    ownerName: 'Deniz Yılmaz',
    plannerTitle: 'Dijital Planlayıcı',
    coverTheme: 'forest',
    currency: 'TRY',
    customCurrencySymbol: '₺',
    expenseCategories: [
      'Ev & Kira',
      'Market & Mutfak',
      'Faturalar & İletişim',
      'Ulaşım & Yakıt',
      'Sağlık & Eczane',
      'Eğitim & Kitap',
      'Giyim & Bakım',
      'Yeme & İçme',
      'Eğlence & Kültür',
      'Çocuk & Aile',
      'Seyahat & Tatil',
      'Tasarruf & Birikim',
    ],
    incomeCategories: [
      'Maaş & Aylık Gelir',
      'Ek İş & Serbest Gelir',
      'Kira & Pasif Gelir',
      'Yatırım & Faiz',
      'Diğer Gelirler',
    ],
    colorCategories: [
      { id: 'cat-1', name: 'Kişisel', hex: '#2D5A47' },
      { id: 'cat-2', name: 'İş & Projeler', hex: '#1D4ED8' },
      { id: 'cat-3', name: 'Ev & Aile', hex: '#B45309' },
      { id: 'cat-4', name: 'Sağlık', hex: '#BE123C' },
      { id: 'cat-5', name: 'Finans', hex: '#4338CA' },
      { id: 'cat-6', name: 'Seyahat & Sosyal', hex: '#0F766E' },
    ],
    enabledSections: {
      tasks: true,
      goals: true,
      expenses: true,
      notes: true,
      reviews: true,
      menus: true,
      shopping: true,
      cleaning: true,
      family: true,
      schedule: true,
      health: true,
      travel: true,
    },
  },
  calendarEvents: [
    { id: 'ev-1', date: '2026-12-10', title: 'Diş hekimi kontrolü (14:30)', colorCategoryId: 'cat-4' },
    { id: 'ev-2', date: '2026-12-14', title: 'Yıllık bütçe gözden geçirme', colorCategoryId: 'cat-5' },
    { id: 'ev-3', date: '2026-12-18', title: 'Aile akşam yemeği', colorCategoryId: 'cat-3' },
    { id: 'ev-4', date: '2026-12-22', title: 'Proje teslimi', colorCategoryId: 'cat-2' },
    { id: 'ev-5', date: '2026-09-15', title: 'Sonbahar dönemi başlangıcı', colorCategoryId: 'cat-1' },
  ],
  monthMeta: {
    '2026-12': {
      monthKey: '2026-12',
      importantNotes: 'Yıl sonu kapanışı öncesi tüm faturalar ve belgeler kontrol edilecek.',
      dontForget: 'Pasaport yenileme randevusu al, kışlık bakım kontrolünü yaptır.',
      upcoming: 'Yılbaşı aile buluşması ve Ocak ayı erken rezervasyon.',
    },
  },
  weeks: {
    1: {
      weekNumber: 1,
      startDate: '7 Aralık 2026',
      endDate: '13 Aralık 2026',
      priorities: [
        'Haftalık ev alışverişini reyon listesiyle tek seferde bitir',
        'Aralık ayı bütçe hedeflerini güncelle',
        'Diş hekimi randevusuna git',
      ],
      days: {
        mon: 'Sabah yürüyüşü · Haftalık menü hazırlığı',
        tue: 'Fatura ödemeleri ve kargo takibi',
        wed: 'Mutfak derin temizlik · Kitap kulübü',
        thu: 'Diş hekimi kontrolü 14:30',
        fri: 'Haftalık proje raporu teslimi',
        sat: 'Pazar alışverişi ve aile yürüyüşü',
        sun: 'Haftalık hazırlık & gelecek hafta planlaması',
      },
      notes: 'Bu hafta akşam 20:00 ekran kapatma kuralını deniyorum.',
    },
  },
  projects: [
    {
      id: 'proj-1',
      title: 'Ev Çalışma Odası Düzenleme',
      dueDate: '2026-12-28',
      colorCategoryId: 'cat-3',
      steps: [
        { id: 's-1', text: 'Kullanılmayan evrakları arşiv kutusuna ayır', done: true },
        { id: 's-2', text: 'Kablo düzenleyici ve masa lambası al', done: true },
        { id: 's-3', text: 'Kitaplık raflarını kategorilere göre diz', done: false },
      ],
    },
    {
      id: 'proj-2',
      title: '2027 İlk Çeyrek Bütçe & Tasarruf Planı',
      dueDate: '2026-12-30',
      colorCategoryId: 'cat-5',
      steps: [
        { id: 's-4', text: 'Son 3 ayın sabit gider ortalamasını çıkar', done: true },
        { id: 's-5', text: 'Gereksiz abonelikleri iptal et', done: false },
        { id: 's-6', text: 'Otomatik birikim talimatını güncelle', done: false },
      ],
    },
  ],
  quickTasks: [
    { id: 'qt-1', title: 'Doğalgaz sayacı faturasını kontrol et', dueDate: '2026-12-12', colorCategoryId: 'cat-5', done: false },
    { id: 'qt-2', title: 'Kuru temizlemeden paltoları al', dueDate: '2026-12-11', colorCategoryId: 'cat-3', done: true },
    { id: 'qt-3', title: 'Yeni yıl kartları için adres listesini güncelle', dueDate: '2026-12-16', colorCategoryId: 'cat-1', done: false },
  ],
  goals: [
    {
      id: 'goal-1',
      title: 'Acil Durum Fonunu 6 Aylık Gidere Tamamlamak',
      timeframe: '2027 Q2',
      colorCategoryId: 'cat-5',
      progress: 65,
      nextStep: 'Her ay maaş gününde %15 otomatik aktarım',
    },
    {
      id: 'goal-2',
      title: 'Haftada En Az 3 Gün Evde Sağlıklı Akşam Yemeği',
      timeframe: 'Sürekli',
      colorCategoryId: 'cat-4',
      progress: 80,
      nextStep: 'Pazar günleri haftalık menüyü doldurmak',
    },
  ],
  habits: [
    {
      id: 'hab-1',
      name: '2 Litre Su İçmek',
      colorCategoryId: 'cat-4',
      completedDays: { '2026-12': [1, 2, 3, 5, 6, 7, 8, 9] },
    },
    {
      id: 'hab-2',
      name: '20 Dakika Kitap Okumak',
      colorCategoryId: 'cat-1',
      completedDays: { '2026-12': [1, 2, 4, 5, 7, 8] },
    },
    {
      id: 'hab-3',
      name: 'Günlük Harcama Girişi',
      colorCategoryId: 'cat-5',
      completedDays: { '2026-12': [1, 3, 4, 6, 7, 9] },
    },
    {
      id: 'hab-4',
      name: '15 Dakika Akşam Toparlama',
      colorCategoryId: 'cat-3',
      completedDays: { '2026-12': [2, 3, 5, 6, 8, 9] },
    },
  ],
  monthBudgets: {
    '2026-12': [18000, 9500, 3200, 3000, 2000, 1500, 2500, 4000, 2000, 2500, 3000, 8000],
  },
  expenseTransactions: [
    { id: 'ex-1', monthKey: '2026-12', date: '2026-12-01', categoryIndex: 0, description: 'Aralık kira & aidat', amount: 18000 },
    { id: 'ex-2', monthKey: '2026-12', date: '2026-12-03', categoryIndex: 1, description: 'Haftalık market alışverişi', amount: 3450 },
    { id: 'ex-3', monthKey: '2026-12', date: '2026-12-04', categoryIndex: 2, description: 'Elektrik, su ve internet', amount: 2680 },
    { id: 'ex-4', monthKey: '2026-12', date: '2026-12-06', categoryIndex: 3, description: 'Yakıt ve toplu taşıma kartı', amount: 1850 },
    { id: 'ex-5', monthKey: '2026-12', date: '2026-12-07', categoryIndex: 7, description: 'Hafta sonu kahvaltı & kahve', amount: 1120 },
    { id: 'ex-6', monthKey: '2026-12', date: '2026-12-08', categoryIndex: 11, description: 'Birikim hesabına aktarım', amount: 8000 },
    { id: 'ex-7', monthKey: '2026-12', date: '2026-12-09', categoryIndex: 1, description: 'Pazar manav & kasap', amount: 2150 },
  ],
  recurringExpenses: [],
  monthIncomeBudgets: {
    '2026-12': [55000, 8000, 0, 2500, 0],
  },
  incomeTransactions: [
    { id: 'in-1', monthKey: '2026-12', date: '2026-12-01', categoryIndex: 0, description: 'Aralık aylık maaş', amount: 55000 },
    { id: 'in-2', monthKey: '2026-12', date: '2026-12-06', categoryIndex: 1, description: 'Serbest danışmanlık ödemesi', amount: 6500 },
  ],
  recurringIncomes: [],
  savingsGoals: [
    { id: 'sav-1', title: 'Yaz Tatili Fonu', targetAmount: 45000, savedAmount: 28500, targetDate: '2027-06-01' },
    { id: 'sav-2', title: 'Acil Durum Yedeği', targetAmount: 120000, savedAmount: 78000, targetDate: '2027-09-01' },
  ],
  notes: [
    {
      id: 'note-1',
      category: 'fikirler',
      title: 'Kış Sonu Balkon Düzeni',
      content: 'Katlanır ahşap masa + biberiye ve nane saksıları için duvar rafı.',
      colorCategoryId: 'cat-3',
      updatedAt: '2026-12-08',
    },
    {
      id: 'note-2',
      category: 'bekleyenler',
      title: 'Servisten Gelen Cevap',
      content: 'Kombi yıllık bakım randevusu için teyit araması bekleniyor.',
      colorCategoryId: 'cat-3',
      updatedAt: '2026-12-09',
    },
    {
      id: 'note-3',
      category: 'istek',
      title: 'İstek Listesi',
      content: 'Döküm tencere (26 cm)\nGürültü önleyici kulaklık\nKeten masa örtüsü',
      colorCategoryId: 'cat-1',
      updatedAt: '2026-12-05',
    },
  ],
  sketchStrokes: [],
  placedStickers: [
    { id: 'ps-1', stickerId: 'idea', x: 36, y: 28 },
    { id: 'ps-2', stickerId: 'focus', x: 210, y: 28 },
  ],
  reviews: [
    {
      id: 'Q1',
      label: '1. Çeyrek Değerlendirmesi',
      wins: '',
      challenges: '',
      lessons: '',
      nextFocus: '',
    },
    {
      id: 'Q2',
      label: '2. Çeyrek Değerlendirmesi',
      wins: '',
      challenges: '',
      lessons: '',
      nextFocus: '',
    },
    {
      id: 'Q3',
      label: '3. Çeyrek Değerlendirmesi',
      wins: '',
      challenges: '',
      lessons: '',
      nextFocus: '',
    },
    {
      id: 'Q4',
      label: '4. Çeyrek Değerlendirmesi',
      wins: 'Ev harcamalarını ve market listesini tek düzene oturttuk; akşam yemeği kararsızlığı bitti.',
      challenges: 'Yoğun iş haftalarında uyku saatini korumakta zorlandık.',
      lessons: 'Pazar akşamı 15 dakikalık hazırlık tüm haftanın stresini yarıya indiriyor.',
      nextFocus: 'Yeni çeyrekte düzenli yürüyüş ve birikim oranını %20’ye çıkarmak.',
    },
    {
      id: 'YEAR',
      label: 'Yıl Sonu Büyük Değerlendirme',
      wins: '',
      challenges: '',
      lessons: '',
      nextFocus: '',
    },
  ],
  weeklyMenu: {
    mon: { breakfast: 'Lor peynirli omlet', lunch: 'Mercimek çorbası & salata', dinner: 'Zeytinyağlı taze fasulye & cacık', snack: 'Elma & ceviz' },
    tue: { breakfast: 'Yulaflı muzlu pankek', lunch: 'Dünden kalan fasulye', dinner: 'Fırında baharatlı tavuk & patates', snack: 'Yoğurt & tarçın' },
    wed: { breakfast: 'Menemen & tam buğday ekmek', lunch: 'Ton balıklı yeşil salata', dinner: 'Kırmızı mercimek çorbası & mücver', snack: 'Badem & mandalina' },
    thu: { breakfast: 'Çılbır & yeşillik', lunch: 'Izgara tavuk dürüm', dinner: 'Kıymalı karnabahar & bulgur pilavı', snack: 'Kefir' },
    fri: { breakfast: 'Kaşarlı tost & zeytin', lunch: 'Mercimek köftesi', dinner: 'Fırında somon & brokoli', snack: 'Bitter çikolata' },
    sat: { breakfast: 'Serpme aile kahvaltısı', lunch: 'Ev yapımı sebze çorbası', dinner: 'Izgara köfte & piyaz', snack: 'Fırınlanmış ayva' },
    sun: { breakfast: 'Granola & ev yoğurdu', lunch: 'Peynirli krep', dinner: 'Etli kuru fasulye & pirinç pilavı', snack: 'Bitki çayı' },
  },
  recipes: [
    {
      id: 'rec-1',
      title: 'Fırında Baharatlı Somon & Sebze',
      prepTime: '25 dk',
      servings: '2 Kişilik',
      category: 'Ana Yemek',
      ingredients: ['2 dilim somon fileto', '1 adet brokoli', '2 yemek kaşığı zeytinyağı', '1 limon', 'Tuz, karabiber, kekik'],
      steps: [
        'Fırını 200 dereceye ısıtın.',
        'Brokoli çiçeklerini ve somonu yağlı kağıt serili tepsiye alın.',
        'Zeytinyağı, limon suyu ve baharatları gezdirip 18-20 dakika pişirin.',
      ],
    },
    {
      id: 'rec-2',
      title: 'Altın Kırmızı Mercimek Çorbası',
      prepTime: '30 dk',
      servings: '4 Kişilik',
      category: 'Çorba',
      ingredients: ['1 su bardağı kırmızı mercimek', '1 kuru soğan', '1 havuç', '1 patates', '1 yemek kaşığı tereyağı', 'Nane, kimyon, tuz'],
      steps: [
        'Doğranmış soğan, havuç ve patatesi tereyağında 3 dakika soteleyin.',
        'Yıkanmış mercimek ve 6 su bardağı sıcak suyu ekleyip yumuşayana kadar pişirin.',
        'Blenderdan geçirip nane ve kimyon ile servis edin.',
      ],
    },
  ],
  shoppingList: [
    { id: 'sh-1', name: 'Domates & Salatalık', quantity: '2 kg', aisle: 'Manav', checked: false },
    { id: 'sh-2', name: 'Brokoli & Ispanak', quantity: '1 bağ', aisle: 'Manav', checked: false },
    { id: 'sh-3', name: 'Günlük Süt & Yoğurt', quantity: '2 adet', aisle: 'Süt & Kahvaltılık', checked: true },
    { id: 'sh-4', name: 'Somon Fileto', quantity: '400 gr', aisle: 'Et & Balık', checked: false },
    { id: 'sh-5', name: 'Kırmızı Mercimek', quantity: '1 kg', aisle: 'Kuru Gıda', checked: false },
    { id: 'sh-6', name: 'Bulaşık Makinesi Tableti', quantity: '1 paket', aisle: 'Temizlik', checked: false },
  ],
  inventory: [
    { id: 'inv-1', name: 'Zeytinyağı (Sızma)', category: 'Kuru Gıda', quantity: 2, unit: 'Litre', minQuantity: 1 },
    { id: 'inv-2', name: 'Osmancık Pirinç', category: 'Kuru Gıda', quantity: 1, unit: 'kg', minQuantity: 2 },
    { id: 'inv-3', name: 'Bezelye & Mısır', category: 'Dondurucu', quantity: 3, unit: 'paket', minQuantity: 1 },
    { id: 'inv-4', name: 'Çamaşır Deterjanı', category: 'Temizlik Malzemesi', quantity: 1, unit: 'şişe', minQuantity: 1 },
  ],
  cleaningTasks: [
    { id: 'cl-1', title: 'Mutfak tezgahı & ocak silme', frequency: 'Günlük', room: 'Mutfak', done: true },
    { id: 'cl-2', title: 'Tüm ev süpürme & paspas', frequency: 'Haftalık', room: 'Salon', done: false },
    { id: 'cl-3', title: 'Nevresim takımlarını değiştirme', frequency: 'Haftalık', room: 'Yatak Odası', done: false },
    { id: 'cl-4', title: 'Banyo fayans & duşakabin kireç temizliği', frequency: 'Haftalık', room: 'Banyo', done: false },
    { id: 'cl-5', title: 'Buzdolabı iç raf kontrolü ve temizliği', frequency: 'Aylık', room: 'Mutfak', done: false },
  ],
  recurringChecklists: [
    {
      id: 'rc-1',
      title: 'Eve Misafir Hazırlığı',
      category: 'Ev & Ağırlama',
      items: [
        { id: 'rci-1', text: 'Antre ve vestiyeri boşalt', done: true },
        { id: 'rci-2', text: 'Banyoya temiz el havlusu ve sabun koy', done: true },
        { id: 'rci-3', text: 'Kahve, çay ve ikramlıkları kontrol et', done: false },
        { id: 'rci-4', text: 'Çöp poşetlerini yenile', done: false },
      ],
    },
    {
      id: 'rc-2',
      title: 'Seyahat Öncesi Ev Güvenliği',
      category: 'Seyahat',
      items: [
        { id: 'rci-5', text: 'Buzdolabındaki bozulacak gıdaları tüket/dondur', done: false },
        { id: 'rci-6', text: 'Kombiyi tatil moduna al ve ana vanayı kontrol et', done: false },
        { id: 'rci-7', text: 'Çiçekleri sula / komşuya yedek anahtar bırak', done: false },
        { id: 'rci-8', text: 'Prizlerdeki gereksiz fişleri çek', done: false },
      ],
    },
    {
      id: 'rc-3',
      title: 'Okula Dönüş / Dönem Başlangıcı',
      category: 'Eğitim',
      items: [
        { id: 'rci-9', text: 'Çanta, beslenme kabı ve matara kontrolü', done: false },
        { id: 'rci-10', text: 'Kırtasiye ve defter eksiklerini tamamla', done: false },
        { id: 'rci-11', text: 'Servis / ders programı saatlerini haftalık programa işle', done: false },
      ],
    },
    {
      id: 'rc-4',
      title: 'Taşınma Kontrol Listesi',
      category: 'Taşınma',
      items: [
        { id: 'rci-12', text: 'Elektrik, su, doğalgaz ve internet nakil başvurusu', done: false },
        { id: 'rci-13', text: 'Kolileri oda adına göre etiketle', done: false },
        { id: 'rci-14', text: 'İlk gün çantası (ilaç, şarj, havlu, temel mutfak) hazırla', done: false },
      ],
    },
  ],
  familyMembers: [
    {
      id: 'fam-1',
      name: 'Deniz Yılmaz',
      relation: 'Kendim',
      birthDate: '14 Mayıs',
      bloodType: 'A Rh+',
      allergies: 'Yok',
      sizes: 'M / 39',
      notes: 'Gözlük numarası: -1.25',
    },
    {
      id: 'fam-2',
      name: 'Emre Yılmaz',
      relation: 'Eş',
      birthDate: '22 Ekim',
      bloodType: '0 Rh+',
      allergies: 'Polen (Bahar dönemi)',
      sizes: 'L / 43',
      notes: 'Acil durum kişisi: +90 555 000 00 00',
    },
  ],
  expiringDocs: [
    { id: 'doc-1', title: 'Pasaport', ownerName: 'Deniz Yılmaz', docNumber: 'U12345678', expiryDate: '2027-04-15', notes: '6 ay kuralı için erken yenileme' },
    { id: 'doc-2', title: 'Araç Zorunlu Trafik Sigortası', ownerName: 'Emre Yılmaz', docNumber: 'POL-98412', expiryDate: '2027-01-20', notes: 'Teklifleri 15 gün önceden karşılaştır' },
    { id: 'doc-3', title: 'Sürücü Belgesi', ownerName: 'Deniz Yılmaz', docNumber: 'EHL-55210', expiryDate: '2029-11-02', notes: '' },
  ],
  scheduleSlots: [
    {
      id: 'slot-1',
      timeLabel: '07:30 - 09:00',
      days: { mon: 'Yürüyüş & Kahvaltı', tue: 'Kahvaltı & Hazırlık', wed: 'Yürüyüş & Kahvaltı', thu: 'Kahvaltı & Hazırlık', fri: 'Yürüyüş & Kahvaltı', sat: 'Geç Kahvaltı', sun: 'Dinlenme' },
    },
    {
      id: 'slot-2',
      timeLabel: '09:00 - 12:30',
      days: { mon: 'Odak Çalışma', tue: 'Toplantılar', wed: 'Odak Çalışma', thu: 'Proje Takibi', fri: 'Haftalık Kapanış', sat: 'Ev & Pazar', sun: 'Aile Zamanı' },
    },
    {
      id: 'slot-3',
      timeLabel: '13:30 - 17:30',
      days: { mon: 'İş / E-postalar', tue: 'İş / Saha', wed: 'İş / Planlama', thu: 'Randevular', fri: 'Arşiv & Rapor', sat: 'Sosyal / Gezi', sun: 'Haftalık Hazırlık' },
    },
    {
      id: 'slot-4',
      timeLabel: '19:00 - 21:30',
      days: { mon: 'Akşam Yemeği & Kitap', tue: 'Akşam Yemeği', wed: 'Kitap Kulübü', thu: 'Aile Yemeği', fri: 'Film Akşamı', sat: 'Arkadaş Buluşması', sun: 'Menü & Plan' },
    },
  ],
  eventsAndDues: [
    { id: 'ed-1', title: 'Apartman Aidatı', kind: 'Aidat', date: '2026-12-05', amount: 1450, paid: true, colorCategoryId: 'cat-3' },
    { id: 'ed-2', title: 'Pilates Stüdyosu Üyeliği', kind: 'Kayıt', date: '2026-12-15', amount: 2200, paid: false, colorCategoryId: 'cat-4' },
    { id: 'ed-3', title: 'Yıl Sonu Konseri', kind: 'Etkinlik', date: '2026-12-26', amount: 1800, paid: true, colorCategoryId: 'cat-6' },
  ],
  appointments: [
    { id: 'apt-1', doctor: 'Dr. Selin Kaya', specialty: 'Diş Hekimi', date: '2026-12-10', time: '14:30', location: 'Nişantaşı Klinik', notes: '6 aylık rutin kontrol ve diş taşı temizliği', completed: false },
    { id: 'apt-2', doctor: 'Dr. Murat Demir', specialty: 'Göz Hastalıkları', date: '2027-01-14', time: '10:00', location: 'Acıbadem Poliklinik', notes: 'Gözlük numarası kontrolü', completed: false },
  ],
  medications: [
    { id: 'med-1', name: 'D3 Vitamini (1000 IU)', dosage: '1 damla / kapsül', schedule: 'Sabah kahvaltı sonrası', notes: 'Kış dönemi takviyesi', active: true },
    { id: 'med-2', name: 'Magnezyum Glisinat', dosage: '200 mg', schedule: 'Akşam yatmadan 1 saat önce', notes: '', active: true },
  ],
  healthMetrics: [
    { id: 'hm-1', label: 'Uyku Süresi', unit: 'saat' },
    { id: 'hm-2', label: 'Günlük Adım', unit: 'adım' },
    { id: 'hm-3', label: 'Su Tüketimi', unit: 'L' },
  ],
  healthLogs: [
    { id: 'hl-1', date: '2026-12-08', metricId: 'hm-1', value: '7.5', note: 'Dinlenmiş uyandım' },
    { id: 'hl-2', date: '2026-12-08', metricId: 'hm-2', value: '8420', note: 'Akşam yürüyüşü' },
    { id: 'hl-3', date: '2026-12-09', metricId: 'hm-1', value: '8.0', note: '' },
  ],
  trips: [
    {
      id: 'trip-1',
      destination: 'Urla & Çeşme Hafta Sonu',
      dateRange: '16 - 18 Nisan 2027',
      budget: 18000,
      reservations: [
        { id: 'tr-1', type: 'Konaklama', title: 'Taş Ev Butik Otel (2 Gece)', refCode: 'URL-4821', dateTime: '16 Nisan 14:00 Giriş' },
        { id: 'tr-2', type: 'Ulaşım', title: 'İzmir Uçuşu & Araç Kiralama', refCode: 'TK-2314', dateTime: '16 Nisan 08:30' },
      ],
      itinerary: [
        { id: 'ti-1', dayLabel: '1. Gün — Cuma', plan: 'Sanat Sokağı yürüyüşü, öğle enginar tadımı ve bağ yolu gezisi.' },
        { id: 'ti-2', dayLabel: '2. Gün — Cumartesi', plan: 'Alaçatı pazarı, sahil yürüyüşü ve gün batımı akşam yemeği.' },
        { id: 'ti-3', dayLabel: '3. Gün — Pazar', plan: 'Köy kahvaltısı, zeytinyağı müzesi ve akşam dönüş.' },
      ],
      packingList: [
        { id: 'tp-1', text: 'Kimlik & Ehliyet', packed: true },
        { id: 'tp-2', text: 'Güneş gözlüğü ve ince rüzgarlık', packed: false },
        { id: 'tp-3', text: 'Rahat yürüyüş ayakkabısı', packed: false },
      ],
      expenses: [
        { id: 'te-1', title: 'Otel ön ödemesi', amount: 8500 },
        { id: 'te-2', title: 'Uçak biletleri', amount: 4200 },
      ],
    },
  ],
  birthdays: [
    { id: 'bd-1', month: 1, day: 18, personName: 'Anne (Ayşe Hanım)', giftIdeas: 'Kaşmir şal veya seramik fincan seti', giftBought: false },
    { id: 'bd-2', month: 5, day: 14, personName: 'Deniz Yılmaz', giftIdeas: 'Yeni kitap & kahve çekirdeği', giftBought: false },
    { id: 'bd-3', month: 10, day: 22, personName: 'Emre Yılmaz', giftIdeas: 'Deri kartlık veya konser bileti', giftBought: true },
    { id: 'bd-4', month: 12, day: 21, personName: 'Zeynep (Yakın Arkadaş)', giftIdeas: 'Kokulu mum ve yılbaşı seti', giftBought: true },
  ],
};

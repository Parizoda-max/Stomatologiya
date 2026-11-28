// Seed clinical data for SmileNetwork Pro (Variant B)

export const BRANCHES = [
  {
    id: "br-chilonzor",
    code: "CHZ",
    name: {
      uz: "SmileNetwork Chilonzor (Markaziy)",
      ru: "SmileNetwork Чиланзар (Центральный)",
      en: "SmileNetwork Chilonzor (Central)",
    },
    address: {
      uz: "Toshkent, Chilonzor 9-kvartal, Bunyodkor ko'chasi 42",
      ru: "Ташкент, Чиланзар 9-квартал, ул. Бунёдкор 42",
      en: "42 Bunyodkor Ave, Chilonzor 9, Tashkent",
    },
    hours: "08:00 – 22:00 (SOS 24/7)",
    phone: "+998 71 200 11 01",
    is247: true,
    equipment: ["3D CBCT Planmeca", "Class B Melag Autoclave", "Leica Microscope", "iTero 5D Scanner"],
  },
  {
    id: "br-yunusobod",
    code: "YNS",
    name: {
      uz: "SmileNetwork Yunusobod",
      ru: "SmileNetwork Юнусабад",
      en: "SmileNetwork Yunusobod",
    },
    address: {
      uz: "Toshkent, Yunusobod 4-kvartal, Amir Temur shoh ko'chasi 118",
      ru: "Ташкент, Юнусабад 4-квартал, пр. Амира Темура 118",
      en: "118 Amir Temur Ave, Yunusobod 4, Tashkent",
    },
    hours: "08:30 – 21:00 (SOS 24/7)",
    phone: "+998 71 200 11 02",
    is247: true,
    equipment: ["3D CBCT Carestream", "Class B Autoclave", "Philips Zoom LED", "Piezo Surgery"],
  },
  {
    id: "br-mirzo",
    code: "MUG",
    name: {
      uz: "SmileNetwork Mirzo Ulug'bek",
      ru: "SmileNetwork Мирзо-Улугбек",
      en: "SmileNetwork Mirzo Ulugbek",
    },
    address: {
      uz: "Toshkent, Mustaqillik shoh ko'chasi 75A",
      ru: "Ташкент, пр. Мустакиллик 75А",
      en: "75A Mustaqillik Ave, Tashkent",
    },
    hours: "09:00 – 20:00",
    phone: "+998 71 200 11 03",
    is247: false,
    equipment: ["Digital X-Ray", "Class B Autoclave", "CAD/CAM Milling", "3Shape Trios"],
  },
  {
    id: "br-sergeli",
    code: "SRG",
    name: {
      uz: "SmileNetwork Sergeli",
      ru: "SmileNetwork Сергели",
      en: "SmileNetwork Sergeli",
    },
    address: {
      uz: "Toshkent, Sergeli 7-mavze, Yangi Sergeli ko'chasi 19",
      ru: "Ташкент, Сергели-7, ул. Янги Сергели 19",
      en: "19 Yangi Sergeli St, Sergeli 7, Tashkent",
    },
    hours: "09:00 – 20:00",
    phone: "+998 71 200 11 04",
    is247: false,
    equipment: ["Panoramic OPG", "Class B Autoclave", "EndoMotor VDW", "AirFlow Prophylaxis"],
  },
];

export const INITIAL_SERVICES = [
  {
    id: "srv-consult-3d",
    category: "diagnostics",
    branches: ["br-chilonzor", "br-yunusobod", "br-mirzo", "br-sergeli"],
    price: 180000,
    durationMin: 30,
    warranty: { uz: "Diagnostika xulosasi", ru: "Заключение КТ", en: "Diagnostic report" },
    title: {
      uz: "3D CBCT Diagnostika va Konsultatsiya",
      ru: "3D КТ диагностика и консультация",
      en: "3D CBCT Diagnostics & Consultation",
    },
    desc: {
      uz: "Jag' suyaklari, ildiz kanallari va yashirin kariesni 3D tomografiyada aniqlash.",
      ru: "Выявление скрытого кариеса, состояния каналов и кости на 3D томографе.",
      en: "High-precision 3D tomography to detect hidden caries, canals, and bone volume.",
    },
    protocol: {
      uz: ["3D skanerlash (15 soniya)", "Shifokor tahlili", "Raqamli davolash rejasi"],
      ru: ["3D сканирование (15 сек)", "Разбор снимка с врачом", "Цифровой план лечения"],
      en: ["15-sec 3D scan", "Doctor review", "Written treatment roadmap"],
    },
  },
  {
    id: "srv-caries-endo",
    category: "therapy",
    branches: ["br-chilonzor", "br-yunusobod", "br-mirzo", "br-sergeli"],
    price: 350000,
    durationMin: 45,
    warranty: { uz: "2 yil kafolat", ru: "Гарантия 2 года", en: "2-year warranty" },
    title: {
      uz: "Kariesni mikroskop ostida davolash (Estetik plomba)",
      ru: "Лечение кариеса под микроскопом (Эстетическая пломба)",
      en: "Microscope Caries Treatment & Composite Filling",
    },
    desc: {
      uz: "Og'riqsiz anesteziya, karies to'qimalarini aniq tozalash va yapon kompozit plombasi.",
      ru: "Безболезненная анестезия, точная очистка и японский нанокомпозит.",
      en: "Painless anesthesia, selective caries removal, and Japanese nano-composite restoration.",
    },
    protocol: {
      uz: ["Mahalliy anesteziya", "Kofferdam izolyatsiyasi", "Mikroskop ostida tozalash", "Anatomik plomba"],
      ru: ["Местная анестезия", "Изоляция коффердамом", "Очистка под микроскопом", "Анатомическая пломба"],
      en: ["Local anesthesia", "Rubber dam isolation", "Microscopic cleaning", "Anatomic layering"],
    },
  },
  {
    id: "srv-root-canal",
    category: "therapy",
    branches: ["br-chilonzor", "br-yunusobod", "br-mirzo"],
    price: 680000,
    durationMin: 60,
    warranty: { uz: "3 yil kafolat", ru: "Гарантия 3 года", en: "3-year warranty" },
    title: {
      uz: "Ildiz kanallarini endodontik davolash (Pulpit)",
      ru: "Эндодонтическое лечение каналов (Пульпит)",
      en: "Microscope Root Canal Therapy (Endodontics)",
    },
    desc: {
      uz: "Pulpit va periodontitda tish ildiz kanallarini ultratovush va gutta-percha bilan yopish.",
      ru: "Ультразвуковая обработка каналов и 3D-обтурация гуттаперчей.",
      en: "Ultrasonic canal disinfection and 3D warm gutta-percha obturation.",
    },
    protocol: {
      uz: ["Rentgen nazorati", "Kanal uzunligini o'lchash", "Antiseptik ishlov", "3D plombalash"],
      ru: ["Рентген-контроль", "Апекслокация", "Антисептическая ирригация", "3D обтурация"],
      en: ["X-ray check", "Apex location", "Disinfection", "3D obturation"],
    },
  },
  {
    id: "srv-implant-osstem",
    category: "implant",
    branches: ["br-chilonzor", "br-yunusobod", "br-mirzo"],
    price: 4200000,
    durationMin: 60,
    warranty: { uz: "10 yil kafolat", ru: "Гарантия 10 лет", en: "10-year warranty" },
    title: {
      uz: "Tish implantatsiyasi (Osstem / Straumann protokoli)",
      ru: "Имплантация зубов (протокол Osstem / Straumann)",
      en: "Dental Implant Placement (Osstem / Straumann)",
    },
    desc: {
      uz: "3D shablon yordamida kesimsiz va tez bituvchi titan implant o'rnatish.",
      ru: "Малоинвазивная установка титанового импланта по 3D хирургическому шаблону.",
      en: "3D-guided minimally invasive titanium implant placement with fast healing.",
    },
    protocol: {
      uz: ["3D jarrohlik shabloni", "Og'riqsiz anesteziya", "Implant o'rnatish", "Tekshiruv rentgeni"],
      ru: ["3D шаблон", "Комфортная анестезия", "Установка импланта", "Контрольный снимок"],
      en: ["3D surgical guide", "Anesthesia", "Implant insertion", "Control radiograph"],
    },
  },
  {
    id: "srv-aligners",
    category: "ortho",
    branches: ["br-chilonzor", "br-mirzo"],
    price: 9500000,
    durationMin: 45,
    warranty: { uz: "Natija kafolati", ru: "Гарантия результата", en: "Outcome guarantee" },
    title: {
      uz: "Shaffof elaynerlar bilan tish tekislash (3D ClinCheck)",
      ru: "Выравнивание зубов прозрачными элайнерами",
      en: "Clear Aligners Orthodontics (3D Simulation)",
    },
    desc: {
      uz: "Breketsiz, ko'rinmas kappalar yordamida tish qatorini kompyuterda modellashtirib tekislash.",
      ru: "Незаметное исправление прикуса с цифровым прогнозом результата до старта.",
      en: "Invisible removable aligners with digital smile preview before treatment starts.",
    },
    protocol: {
      uz: ["iTero 3D skan", "Virtual tabassum modeli", "Elaynerlar to'plami", "Oylik nazorat"],
      ru: ["3D скан iTero", "Виртуальная модель", "Комплект элайнеров", "Контроль раз в месяц"],
      en: ["iTero 3D scan", "Digital setup", "Aligner kit", "Monthly check-ups"],
    },
  },
  {
    id: "srv-hygiene-airflow",
    category: "esthetic",
    branches: ["br-chilonzor", "br-yunusobod", "br-mirzo", "br-sergeli"],
    price: 420000,
    durationMin: 40,
    warranty: { uz: "6 oylik eslatma", ru: "Напоминание через 6 мес", en: "6-month recall" },
    title: {
      uz: "Professional AirFlow tozalash va ftorlash",
      ru: "Профессиональная чистка AirFlow и фторирование",
      en: "AirFlow Prophylaxis & Enamel Remineralization",
    },
    desc: {
      uz: "Tish toshlari va pigment qoplamini yumshoq tozalash, milkni mustahkamlash.",
      ru: "Бережное удаление зубного камня и налёта с укреплением эмали.",
      en: "Gentle ultrasonic & AirFlow plaque removal followed by enamel remineralization.",
    },
    protocol: {
      uz: ["Ultratovush tozalash", "AirFlow jilolash", "Ftor-lak qoplash", "Gigiyena tavsiyasi"],
      ru: ["Ультразвук", "Полировка AirFlow", "Фторирование", "Подбор щётки/пасты"],
      en: ["Ultrasonic scaling", "AirFlow polishing", "Fluoride varnish", "Home care guide"],
    },
  },
  {
    id: "srv-wisdom-extraction",
    category: "surgery",
    branches: ["br-chilonzor", "br-yunusobod", "br-sergeli"],
    price: 550000,
    durationMin: 45,
    warranty: { uz: "Bepul qayta ko'rik", ru: "Бесплатный осмотр", en: "Free follow-up" },
    title: {
      uz: "Murakkab aql tishini og'riqsiz olib tashlash",
      ru: "Атравматичное удаление зуба мудрости",
      en: "Atraumatic Wisdom Tooth Extraction",
    },
    desc: {
      uz: "Piezo ultratovush jarrohligi bilan shish va og'riqni minimallashtirib tish olish.",
      ru: "Пьезохирургическое удаление с минимальным отёком и быстрым восстановлением.",
      en: "Piezosurgery extraction minimizing trauma and accelerating tissue healing.",
    },
    protocol: {
      uz: ["Rentgen tahlili", "Anesteziya", "Piezo ajratish", "Chok va parvarish"],
      ru: ["Снимок корней", "Анестезия", "Пьезо-удаление", "Шов и рекомендации"],
      en: ["Root X-ray", "Anesthesia", "Piezo separation", "Suture & care"],
    },
  },
];

export const INITIAL_DOCTORS = [
  {
    id: "doc-azimov",
    name: "Dr. Jasur Azimov",
    branchId: "br-chilonzor",
    license: "UZ-MED-44819",
    experience: 12,
    rating: 4.9,
    languages: ["uz", "ru", "en"],
    specialty: {
      uz: "Endodontist-Terapevt (Mikroskop)",
      ru: "Врач-эндодонтист (Микроскоп)",
      en: "Microscope Endodontist",
    },
    slots: ["09:30", "11:00", "14:00", "16:30", "18:00"],
  },
  {
    id: "doc-karimova",
    name: "Dr. Madina Karimova",
    branchId: "br-chilonzor",
    license: "UZ-MED-51904",
    experience: 9,
    rating: 4.95,
    languages: ["uz", "ru"],
    specialty: {
      uz: "Ortodont (Elayner va Breketlar)",
      ru: "Ортодонт (Элайнеры и Брекеты)",
      en: "Orthodontist (Aligners & Braces)",
    },
    slots: ["10:00", "12:00", "15:00", "17:00"],
  },
  {
    id: "doc-rakhimov",
    name: "Dr. Timur Raximov",
    branchId: "br-yunusobod",
    license: "UZ-MED-39210",
    experience: 14,
    rating: 4.92,
    languages: ["uz", "ru", "en"],
    specialty: {
      uz: "Jarroh-Implantolog",
      ru: "Хирург-имплантолог",
      en: "Oral & Implant Surgeon",
    },
    slots: ["09:00", "11:30", "14:30", "17:30"],
  },
  {
    id: "doc-usmanova",
    name: "Dr. Nilufar Usmonova",
    branchId: "br-mirzo",
    license: "UZ-MED-60312",
    experience: 8,
    rating: 4.88,
    languages: ["uz", "en"],
    specialty: {
      uz: "Estetik stomatolog & Gigiyenist",
      ru: "Эстетический стоматолог и гигиенист",
      en: "Esthetic Dentist & Hygienist",
    },
    slots: ["10:30", "13:00", "15:30", "18:30"],
  },
  {
    id: "doc-toshmatov",
    name: "Dr. Bekzod Toshmatov",
    branchId: "br-sergeli",
    license: "UZ-MED-47721",
    experience: 11,
    rating: 4.85,
    languages: ["uz", "ru"],
    specialty: {
      uz: "Terapevt va Shoshilinch yordam",
      ru: "Терапевт и неотложная помощь",
      en: "General & Emergency Dentist",
    },
    slots: ["09:00", "10:30", "13:30", "16:00", "19:00"],
  },
];

// FDI 32-tooth map layout: Upper right (18->11), Upper left (21->28), Lower right (48->41), Lower left (31->38)
export const UPPER_TEETH = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
export const LOWER_TEETH = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

export function getToothMeta(fdiNumber) {
  const unit = fdiNumber % 10;
  let group = "molar";
  let issues = {
    uz: ["Chuqur karies", "Pulpit og'rig'i", "Chaynash yuzasi yemirilishi"],
    ru: ["Глубокий кариес", "Боль при пульпите", "Стираемость эмали"],
    en: ["Deep caries", "Pulpitis pain", "Occlusal wear"],
  };
  let serviceIds = ["srv-caries-endo", "srv-root-canal", "srv-implant-osstem"];

  if (unit === 1 || unit === 2) {
    group = "incisor";
    issues = {
      uz: ["Emal yorilishi", "Tish rangi o'zgarishi", "Tishlar orasidagi bo'shliq"],
      ru: ["Скол эмали", "Потемнение эмали", "Диастема / тремы"],
      en: ["Enamel chipping", "Discoloration", "Spacing / alignment"],
    };
    serviceIds = ["srv-hygiene-airflow", "srv-aligners", "srv-caries-endo"];
  } else if (unit === 3) {
    group = "canine";
    issues = {
      uz: ["Bo'yin qismida sezuvchanlik", "Noto'g'ri tish qatori", "Yashirin karies"],
      ru: ["Чувствительность у десны", "Нарушение прикуса", "Скрытый кариес"],
      en: ["Cervical sensitivity", "Bite misalignment", "Hidden caries"],
    };
    serviceIds = ["srv-aligners", "srv-caries-endo", "srv-consult-3d"];
  } else if (unit === 4 || unit === 5) {
    group = "premolar";
    issues = {
      uz: ["Kontakt karies", "Eski plomba tushishi", "Ildiz yallig'lanishi"],
      ru: ["Контактный кариес", "Выпадение старой пломбы", "Воспаление канала"],
      en: ["Interproximal caries", "Lost old filling", "Root inflammation"],
    };
    serviceIds = ["srv-caries-endo", "srv-root-canal", "srv-consult-3d"];
  } else if (unit === 8) {
    group = "wisdom";
    issues = {
      uz: ["Noto'g'ri o'sish (retensiya)", "Milk yallig'lanishi (perikoronit)", "Qo'shni tishga bosim"],
      ru: ["Ретенция / дистопия", "Перикоронит (воспаление капюшона)", "Давление на 7-й зуб"],
      en: ["Impacted growth", "Pericoronitis gum swelling", "Pressure on adjacent molar"],
    };
    serviceIds = ["srv-wisdom-extraction", "srv-consult-3d"];
  }

  return { number: fdiNumber, group, issues, serviceIds };
}

export const FAQ_ITEMS = [
  {
    q: {
      uz: "Birinchi tashrif va 3D diagnostika qancha vaqt oladi?",
      ru: "Сколько времени занимает первичный приём и 3D диагностика?",
      en: "How long does the first visit and 3D scan take?",
    },
    a: {
      uz: "3D CBCT skanerlash 15 soniya, shifokor ko'rigi va to'liq davolash rejasini tuzish jami 30 daqiqa davom etadi.",
      ru: "Само 3D сканирование занимает 15 секунд, а осмотр и составление плана лечения — около 30 минут.",
      en: "The 3D scan takes 15 seconds, and the full exam plus written treatment plan takes around 30 minutes.",
    },
  },
  {
    q: {
      uz: "Filiallar o'rtasida tibbiy kartam umumiy bo'ladimi?",
      ru: "Общая ли медицинская карта во всех филиалах?",
      en: "Is my dental record shared across all branches?",
    },
    a: {
      uz: "Ha, SmileNetwork Pro tarmog'ining 4 ta filialida barcha rentgen tasvirlari va davolash tarixi yagona tizimda saqlanadi.",
      ru: "Да, во всех 4 филиалах SmileNetwork Pro ваши снимки и история лечения доступны в единой базе.",
      en: "Yes, your X-rays and treatment history are synchronized across all 4 SmileNetwork Pro branches.",
    },
  },
  {
    q: {
      uz: "Sterilizatsiya xavfsizligi qanday tekshiriladi?",
      ru: "Как контролируется стерильность инструментов?",
      en: "How do you verify instrument sterilization?",
    },
    a: {
      uz: "Har bir asbob Class B avtoklavda 134°C da sterillanadi va bemor ko'z o'ngida indikatorli paketdan ochiladi.",
      ru: "Все инструменты проходят автоклав Class B при 134°C и вскрываются из крафт-пакета с индикатором при пациенте.",
      en: "Instruments are autoclaved at 134°C in Class B units and unsealed from indicator pouches in front of you.",
    },
  },
];

# Stomatologiya

Stomatologiya klinikasi uchun frontend va backend (REST API). Loyiha foydalanuvchilar, filiallar, shifokorlar, xizmatlar va qabullarni (appointment) boshqarish imkonini beradi. Muhim amallar uchun audit log mavjud.

## Imkoniyatlar

- Foydalanuvchilarni ro'yxatdan o'tkazish va rollar bilan boshqarish (bemor, shifokor, admin)
- Filiallarni boshqarish (manzil, ish vaqti, jihozlar, sutkalik ish rejimi)
- Shifokorlar profili (mutaxassislik, tajriba, tillar, qabul vaqtlari)
- Xizmatlar katalogi (narx, davomiylik, kafolat, filiallarga bog'lash)
- Qabullarni yaratish va holatini kuzatish
- Audit log: tizimdagi amallar tarixi
- Uch tilli ma'lumotlar (`Uz`, `Ru`, `En`)
- Swagger orqali interaktiv API hujjatlari

## Texnologiyalar

- **Node.js** va **Express**
- **PostgreSQL**
- **Sequelize** (ORM)
- **Swagger** (API hujjatlari)
- **Nodemon** (ishlab chiqish rejimi)

## Loyiha tuzilmasi

```
Stomatologiya/
├── backend/                # Server (Node.js, Express, Sequelize)
│   ├── app.js              # Kirish nuqtasi
│   ├── validation/         # So'rovlarni tekshirish
│   ├── .env                # Muhit o'zgaruvchilari (GitHub'ga yuklanmaydi)
│   └── package.json
├── frontend/               # Foydalanuvchi interfeysi
├── Taqdimot.html           # Loyiha taqdimoti
└── package.json
```

> `backend` va `frontend` ichidagi papka nomlari (modellar, yo'nalishlar va boshqalar) loyihangizga qarab farq qilishi mumkin.

## Ma'lumotlar bazasi jadvallari

| Jadval | Tavsif |
| --- | --- |
| `Users` | Foydalanuvchilar va ularning rollari |
| `Branches` | Klinika filiallari |
| `Doctors` | Shifokorlar (foydalanuvchi va filialga bog'langan) |
| `services` | Xizmatlar |
| `service_branches` | Xizmat va filial o'rtasidagi bog'lanish (ko'p-ko'pga) |
| `appointments` | Qabullar |
| `audit_logs` | Amallar tarixi |

## O'rnatish

### Talablar

- Node.js (v18 yoki yangiroq)
- PostgreSQL
- Git

### Qadamlar

1. Repozitoriyni yuklab oling:

   ```bash
   git clone https://github.com/Parizoda-max/Stomatologiya.git
   cd Stomatologiya/backend
   ```

2. Kutubxonalarni o'rnating:

   ```bash
   npm install
   ```

3. PostgreSQL'da bo'sh baza yarating:

   ```sql
   CREATE DATABASE stomatologiya;
   ```

4. `backend` papkasida `.env` faylini yarating (namuna pastda).

5. Serverni ishga tushiring:

   ```bash
   npm run dev
   ```

Jadvallar server birinchi marta ishga tushganda Sequelize orqali avtomatik yaratiladi.

### Frontend

`frontend` papkasiga o'tib, uni ishga tushiring:

```bash
cd ../frontend
npm install
npm run dev
```

> Frontend'ni ishga tushirish buyrug'i ishlatilgan texnologiyaga qarab farq qilishi mumkin (`npm start` yoki `npm run dev`). `frontend/package.json` ichidagi `scripts` bo'limiga qarang.

## Muhit o'zgaruvchilari (`.env`)

Quyida namuna keltirilgan. O'zgaruvchi nomlarini `app.js` va bazaga ulanish faylingizdagi nomlarga moslang:

```env
PORT=3333

DB_HOST=localhost
DB_PORT=5432
DB_NAME=stomatologiya
DB_USER=postgres
DB_PASSWORD=sizning_parolingiz

JWT_SECRET=kamida_32_belgili_tasodifiy_maxfiy_kalit
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

> **Muhim:** `.env` faylini hech qachon GitHub'ga yuklamang. U `.gitignore` ichida bo'lishi shart.
> `JWT_SECRET` uchun tasodifiy, kamida 32 belgili qiymat ishlating. Production'da `FRONTEND_ORIGINS` ga frontendning aniq HTTPS originlarini yozing; `*` qabul qilinmaydi.

Frontend production build uchun `frontend/.env` faylida API manzilini belgilang:

```env
VITE_API_URL=https://api.example.com/api
```

## API hujjatlari

Server ishga tushgach, Swagger sahifasi shu manzilda ochiladi:

```
http://localhost:3333/api-docs
```

Asosiy yo'nalishlar:

| Yo'nalish | Vazifasi |
| --- | --- |
| `/api/users` | Foydalanuvchilar |
| `/api/branches` | Filiallar |
| `/api/doctors` | Shifokorlar |
| `/api/services` | Xizmatlar |
| `/api/appointments` | Qabullar |
| `/api/audit` | Audit loglar |

Filial, shifokor va xizmatlarni `GET` orqali ommaviy o'qish mumkin. Boshqa boshqaruv endpointlari JWT Bearer token talab qiladi. Foydalanuvchilar va audit boshqaruvi faqat `super_admin` uchun; filial/xizmat/shifokor boshqaruvi `admin` yoki `super_admin` uchun. Bemor faqat o'z qabullarini ko'radi va bekor qiladi; bron vaqtlarining bandligi PII'siz ommaviy endpoint orqali tekshiriladi.

### Ma'lumot yaratish tartibi

Bog'lanishlar tufayli yozuvlarni quyidagi tartibda yarating:

1. Filial (`/api/branches`)
2. Shifokor foydalanuvchisi, `role: "doctor"` bilan (`/api/users`)
3. Shifokor (`/api/doctors`), `userId` va `branchId` bilan
4. Xizmat (`/api/services`), `branchIds` bilan
5. Qabul (`/api/appointments`)

## So'rov namunalari

### Foydalanuvchi yaratish

`POST /api/users`

```json
{
  "username": "jdoe",
  "password": "S3cure!Pass2026",
  "firstname": "John",
  "lastname": "Doe",
  "birthday": "1995-04-12",
  "gender": "male",
  "address": "Toshkent sh., Amir Temur ko'chasi 12",
  "phone": "+998901234567",
  "avatar": "https://example.com/avatars/jdoe.png",
  "role": "patient",
  "isBlocked": false
}
```

### Filial yaratish

`POST /api/branches`

```json
{
  "code": "TSH-01",
  "nameUz": "Chilonzor filiali",
  "nameRu": "Chilonzor filiali",
  "nameEn": "Chilonzor filiali",
  "addressUz": "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12",
  "addressRu": "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12",
  "addressEn": "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi 12",
  "hours": "09:00-18:00",
  "phone": "+998712345678",
  "is247": false,
  "equipment": ["Rentgen", "Stomatologik kreslo", "Sterilizator"]
}
```

### Shifokor yaratish

`POST /api/doctors`

```json
{
  "userId": 2,
  "branchId": 1,
  "license": "LIC-2024-0001",
  "experience": 8,
  "rating": 0,
  "languages": ["O'zbek", "Rus", "Ingliz"],
  "specialtyUz": "Stomatolog-terapevt",
  "specialtyRu": "Stomatolog-terapevt",
  "specialtyEn": "Stomatolog-terapevt",
  "slots": ["09:00", "10:00", "11:00", "14:00", "15:00"]
}
```

### Xizmat yaratish

`POST /api/services`

```json
{
  "category": "terapiya",
  "price": 150000,
  "durationMin": 45,
  "titleUz": "Tishni davolash",
  "titleRu": "Tishni davolash",
  "titleEn": "Tishni davolash",
  "descUz": "Kariesni davolash va plomba qo'yish",
  "descRu": "Kariesni davolash va plomba qo'yish",
  "descEn": "Kariesni davolash va plomba qo'yish",
  "warrantyUz": "1 yil kafolat",
  "warrantyRu": "1 yil kafolat",
  "warrantyEn": "1 yil kafolat",
  "protocol": {
    "steps": ["Ko'rik", "Og'riqsizlantirish", "Davolash", "Plomba"]
  },
  "branchIds": [1]
}
```

## Xavfsizlik

- Parollar bazada faqat xeshlangan holatda saqlanadi.
- Maxfiy endpointlar JWT va rol bo'yicha tekshiriladi; foydalanuvchi/blok holati har so'rovda bazadan tekshiriladi.
- Foydalanuvchi o'z profilini tahrirlashi mumkin, lekin o'z roli yoki blok holatini o'zgartira olmaydi.
- CORS faqat `FRONTEND_ORIGINS` da ko'rsatilgan originlarga ruxsat beradi.
- Audit yozuvini yaratish va o'qish `super_admin` bilan cheklangan.
- `.env` fayli va maxfiy kalitlar repozitoriyga yuklanmaydi.

## Ko'p uchraydigan muammolar

| Xato | Sabab va yechim |
| --- | --- |
| `Failed to fetch` (Swagger'da) | Server ishlamayapti yoki CORS yoqilmagan. Terminalda xatolarni tekshiring. |
| `... is not defined` | `app.js` da import qilinmagan nom bor. Import qatorini qo'shing yoki keraksiz chaqiruvni o'chiring. |
| Bazaga ulanmayapti | `.env` dagi `DB_*` qiymatlarini va PostgreSQL ishlayotganini tekshiring. |
| `Username already exists` | Bu foydalanuvchi nomi band, boshqasini tanlang. |

## Muallif

[Parizoda-max](https://github.com/Parizoda-max)

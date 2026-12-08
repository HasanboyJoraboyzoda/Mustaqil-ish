/* =========================================================
   Qorbozor — demo ma'lumotlar
   ========================================================= */

const CATEGORIES = [
  { id: "elektronika", name: "Elektronika",     icon: "📱", c1: "#4facfe", c2: "#7f5cff" },
  { id: "transport",   name: "Transport",       icon: "🚗", c1: "#43e8d8", c2: "#2f80ed" },
  { id: "kochmas",     name: "Ko'chmas mulk",   icon: "🏠", c1: "#7ee8fa", c2: "#4f7cff" },
  { id: "uy",          name: "Uy va bog'",      icon: "🛋️", c1: "#a18cd1", c2: "#5b8def" },
  { id: "kiyim",       name: "Kiyim-kechak",    icon: "🧥", c1: "#89f7fe", c2: "#66a6ff" },
  { id: "sport",       name: "Sport va dam olish", icon: "⛷️", c1: "#5ee7df", c2: "#3a7bd5" },
  { id: "ish",         name: "Ish",             icon: "💼", c1: "#8e9eff", c2: "#5f2fd1" },
  { id: "tamir",      name: "Ta'mirlash",      icon: "🛠️", c1: "#38c6f4", c2: "#1d5fd6" },
  { id: "talim",       name: "Ta'lim",          icon: "🎓", c1: "#b490ff", c2: "#4a6cf7" },
  { id: "gozallik",    name: "Go'zallik",       icon: "💇", c1: "#c3a6ff", c2: "#6b8cff" },
  { id: "yetkazish",   name: "Yuk tashish",     icon: "🚚", c1: "#52d9c4", c2: "#2763c9" },
  { id: "it",          name: "IT xizmatlar",    icon: "💻", c1: "#6fd6ff", c2: "#8a63ff" },
];

const CITIES = [
  "Toshkent", "Samarqand", "Buxoro", "Andijon", "Namangan", "Farg'ona",
  "Qarshi", "Navoiy", "Nukus", "Urganch", "Jizzax", "Termiz", "Guliston", "Chirchiq",
];

const POPULAR_TAGS = ["iPhone", "Kvartira", "Chang'i", "Santexnik", "Noutbuk", "Ingliz tili", "Konditsioner", "Yuk tashish"];

/* date — kunlar oldin (0 = bugun) */
const LISTINGS = [
  { id: 1,  type: "elon",   category: "elektronika", title: "iPhone 15 Pro, 256 GB, Natural Titanium", price: 13900000, city: "Toshkent", daysAgo: 0, views: 842, condition: "Ishlatilgan", featured: true, seller: "Jasur", phone: "+998 90 111 22 33", rating: 4.9, icon: "📱",
    description: "Ideal holatda, batareya 96%. Quti, zaryadlovchi va 2 ta g'ilof bilan beriladi. Hech qachon ta'mirlanmagan, barcha funksiyalar ishlaydi." },
  { id: 2,  type: "elon",   category: "kochmas",     title: "2 xonali kvartira, Chilonzor 9-kvartal", price: 685000000, city: "Toshkent", daysAgo: 1, views: 1530, condition: "—", featured: true, seller: "Dilnoza", phone: "+998 93 222 33 44", rating: 4.7, icon: "🏢",
    description: "Evro ta'mir, 4/9 qavat, 58 m². Isitish markaziy, yangi derazalar, mebel bilan. Metroga 5 daqiqa piyoda." },
  { id: 3,  type: "xizmat", category: "tamir",      title: "Santexnik — 24/7 chaqiruv, kafolat bilan", price: 150000, city: "Toshkent", daysAgo: 0, views: 610, condition: "—", featured: false, seller: "Bahodir usta", phone: "+998 97 333 44 55", rating: 4.8, icon: "🔧",
    description: "Qishda muzlagan quvurlarni tiklash, isitish tizimini sozlash, kran va unitaz o'rnatish. 1 soat ichida yetib boraman." },
  { id: 4,  type: "elon",   category: "sport",       title: "Chang'i to'plami Rossignol, 170 sm + botinka", price: 3200000, city: "Chirchiq", daysAgo: 2, views: 390, condition: "Ishlatilgan", featured: true, seller: "Aziz", phone: "+998 99 444 55 66", rating: 4.6, icon: "⛷️",
    description: "Chimgan va Amirsoyda 2 mavsum ishlatilgan. Botinka 43-o'lcham, tayoqlar va sumka bilan. Qish uchun tayyor!" },
  { id: 5,  type: "elon",   category: "transport",   title: "Chevrolet Cobalt 2022, avtomat, oq", price: 158000000, city: "Samarqand", daysAgo: 3, views: 2100, condition: "Ishlatilgan", featured: false, seller: "Sherzod", phone: "+998 91 555 66 77", rating: 4.5, icon: "🚗",
    description: "Probeg 34 000 km, bitta egasi, avariyasiz. Qishki shinalar komplekti sovg'a. Hujjatlar tayyor." },
  { id: 6,  type: "xizmat", category: "talim",       title: "Ingliz tili — IELTS 7+ ga tayyorlash", price: 800000, city: "Toshkent", daysAgo: 1, views: 455, condition: "—", featured: true, seller: "Madina", phone: "+998 94 666 77 88", rating: 5.0, icon: "🎓",
    description: "Oylik kurs, haftasiga 3 dars. Mock testlar, speaking club va shaxsiy reja. Onlayn yoki oflayn." },
  { id: 7,  type: "elon",   category: "kiyim",       title: "Qishki pukhovik The North Face, L o'lcham", price: 1450000, city: "Buxoro", daysAgo: 4, views: 230, condition: "Yangi", featured: false, seller: "Nodira", phone: "+998 90 777 88 99", rating: 4.4, icon: "🧥",
    description: "Original, birkasi bilan. -25°C gacha issiq ushlaydi. O'lcham to'g'ri kelmagani uchun sotilmoqda." },
  { id: 8,  type: "elon",   category: "elektronika", title: "MacBook Air M3, 16/512, Midnight", price: 17500000, city: "Toshkent", daysAgo: 2, views: 980, condition: "Yangi", featured: true, seller: "Timur", phone: "+998 93 888 99 00", rating: 4.9, icon: "💻",
    description: "Yopiq qutida, rasmiy kafolat 1 yil. Chek bor. Ofis yoki o'qish uchun ideal." },
  { id: 9,  type: "xizmat", category: "yetkazish",   title: "Yuk tashish — Labo, Isuzu, gruzchiklar bilan", price: 250000, city: "Namangan", daysAgo: 0, views: 340, condition: "—", featured: false, seller: "Ulug'bek", phone: "+998 95 999 00 11", rating: 4.6, icon: "🚚",
    description: "Kvartira ko'chirish, mebel tashish, shaharlararo. Narx soatbay yoki kelishilgan holda." },
  { id: 10, type: "elon",   category: "uy",          title: "Burchak divan, kulrang velyur, yangi", price: 4900000, city: "Andijon", daysAgo: 5, views: 275, condition: "Yangi", featured: false, seller: "Gulnora", phone: "+998 97 123 45 67", rating: 4.3, icon: "🛋️",
    description: "Yig'iladigan mexanizm, ichida saqlash qutisi. O'lchami 280×180 sm. Yetkazib berish bepul." },
  { id: 11, type: "xizmat", category: "it",          title: "Veb-sayt va Telegram bot ishlab chiqish", price: 3000000, city: "Toshkent", daysAgo: 3, views: 720, condition: "—", featured: true, seller: "CodeFrost studio", phone: "+998 90 246 80 24", rating: 4.9, icon: "🧑‍💻",
    description: "Landing, internet-do'kon, CRM integratsiya, to'lov tizimlari (Click, Payme). Portfolio so'rov bo'yicha." },
  { id: 12, type: "elon",   category: "elektronika", title: "Samsung 55\" QLED 4K Smart TV", price: 6700000, city: "Farg'ona", daysAgo: 6, views: 410, condition: "Ishlatilgan", featured: false, seller: "Rustam", phone: "+998 91 135 79 13", rating: 4.5, icon: "📺",
    description: "1 yil ishlatilgan, ekranda nuqson yo'q. Pult va devor kronshteyni bilan." },
  { id: 13, type: "xizmat", category: "tamir",      title: "Konditsioner va isitgich o'rnatish, servis", price: 200000, city: "Samarqand", daysAgo: 1, views: 298, condition: "—", featured: false, seller: "Klimat Pro", phone: "+998 93 864 20 86", rating: 4.7, icon: "❄️",
    description: "Invertor konditsionerlarni isitish rejimiga sozlash, freon to'ldirish, tozalash. Kafolat 6 oy." },
  { id: 14, type: "elon",   category: "kochmas",     title: "Hovli uy 6 sotix, Urgut tumani", price: 420000000, city: "Samarqand", daysAgo: 8, views: 870, condition: "—", featured: false, seller: "Farrux", phone: "+998 99 753 15 97", rating: 4.2, icon: "🏡",
    description: "4 xona, gaz, suv, svet bor. Bog'da mevali daraxtlar. Hujjatlari to'liq tayyor." },
  { id: 15, type: "elon",   category: "ish",         title: "Sotuv menejeri kerak — oylik 6 mln dan", price: 6000000, city: "Toshkent", daysAgo: 2, views: 1120, condition: "—", featured: false, seller: "Winter Trade LLC", phone: "+998 71 200 30 40", rating: 4.4, icon: "💼",
    description: "To'liq ish kuni, rasmiy ishga joylashuv, bonus tizimi. Tajriba 1 yildan. Rus tilini bilish afzallik." },
  { id: 16, type: "xizmat", category: "gozallik",    title: "Uyga chiqib manikyur va pedikyur", price: 120000, city: "Toshkent", daysAgo: 0, views: 188, condition: "—", featured: false, seller: "Sevara", phone: "+998 94 321 65 49", rating: 4.8, icon: "💅",
    description: "Steril asboblar, gel-lak, dizayn. Qishki chegirma — 2 kishi uchun 15% arzon." },
  { id: 17, type: "elon",   category: "sport",       title: "Snoubord Burton + bog'ichlar, 156 sm", price: 4100000, city: "Toshkent", daysAgo: 4, views: 265, condition: "Ishlatilgan", featured: false, seller: "Kamron", phone: "+998 90 159 75 35", rating: 4.6, icon: "🏂",
    description: "1 mavsum ishlatilgan, chiziqlar yo'q. Boshlovchi va o'rta daraja uchun mos." },
  { id: 18, type: "elon",   category: "transport",   title: "BYD Song Plus DM-i 2024, gibrid", price: 395000000, city: "Toshkent", daysAgo: 1, views: 1680, condition: "Yangi", featured: true, seller: "AutoSnow", phone: "+998 98 444 33 22", rating: 4.8, icon: "🚙",
    description: "Salondan yangi, to'liq komplektatsiya, isitiladigan o'rindiqlar va rul. Kredit va lizing mumkin." },
  { id: 19, type: "xizmat", category: "talim",       title: "Matematika repetitor — DTM va olimpiada", price: 600000, city: "Namangan", daysAgo: 6, views: 150, condition: "—", featured: false, seller: "Akmal ustoz", phone: "+998 97 852 96 31", rating: 4.9, icon: "📐",
    description: "15 yillik tajriba, o'quvchilarim 180+ ball to'plagan. Guruh va individual darslar." },
  { id: 20, type: "elon",   category: "uy",          title: "Elektr kamin, masofadan boshqariladigan", price: 1250000, city: "Nukus", daysAgo: 3, views: 140, condition: "Yangi", featured: false, seller: "Aybek", phone: "+998 91 741 85 29", rating: 4.1, icon: "🔥",
    description: "2 kVt quvvat, olov effekti, termostat. 25 m² xonani tez isitadi. Qutisida." },
  { id: 21, type: "xizmat", category: "yetkazish",   title: "Qor tozalash xizmati — hovli va tom", price: 180000, city: "Jizzax", daysAgo: 0, views: 96, condition: "—", featured: false, seller: "Qorkurak brigadasi", phone: "+998 95 147 25 83", rating: 4.5, icon: "☃️",
    description: "Hovli, tom va avtoturargohlarni qordan tozalash. Texnika va brigada bilan. Tezkor chaqiruv." },
  { id: 22, type: "elon",   category: "kiyim",       title: "Bolalar qishki kombinezoni, 4-5 yosh", price: 380000, city: "Urganch", daysAgo: 7, views: 112, condition: "Ishlatilgan", featured: false, seller: "Feruza", phone: "+998 93 963 85 27", rating: 4.3, icon: "🧤",
    description: "Suv o'tkazmaydi, ichi junli. Bir mavsum kiyilgan, toza va butun. Shapka sovg'a." },
  { id: 23, type: "elon",   category: "elektronika", title: "PlayStation 5 Slim + 2 joystick + 5 o'yin", price: 7400000, city: "Qarshi", daysAgo: 2, views: 690, condition: "Ishlatilgan", featured: false, seller: "Doston", phone: "+998 90 369 25 81", rating: 4.7, icon: "🎮",
    description: "Disk versiya, kafolati 4 oy qolgan. FC 25, GTA V, Spider-Man 2 va boshqalar." },
  { id: 24, type: "xizmat", category: "it",          title: "Kompyuter ta'mirlash va Windows o'rnatish", price: 100000, city: "Termiz", daysAgo: 5, views: 205, condition: "—", featured: false, seller: "PC Doctor", phone: "+998 99 258 14 70", rating: 4.6, icon: "🖥️",
    description: "Diagnostika bepul. Virus tozalash, SSD o'rnatish, ma'lumotlarni tiklash. Uyga chiqish mavjud." },
];

const PROVIDERS = [
  { name: "Bahodir Karimov", role: "Santexnik · Toshkent",      rating: 4.9, jobs: 412, years: 12, c1: "#4facfe", c2: "#7f5cff" },
  { name: "Madina Yusupova", role: "Ingliz tili o'qituvchisi",  rating: 5.0, jobs: 286, years: 8,  c1: "#a18cd1", c2: "#5b8def" },
  { name: "CodeFrost studio", role: "Veb va mobil ishlab chiqish", rating: 4.9, jobs: 134, years: 5, c1: "#43e8d8", c2: "#2f80ed" },
  { name: "Klimat Pro",       role: "Konditsioner servis · Samarqand", rating: 4.8, jobs: 520, years: 9, c1: "#6fd6ff", c2: "#8a63ff" },
];

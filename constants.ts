import { Product, Testimonial, ContactInfo } from './types';

// --- CONFIGURATION ---
// Ganti dengan ID Google Sheet Anda (dari URL: docs.google.com/spreadsheets/d/[ID_DISINI]/edit)
export const GOOGLE_SHEET_CONFIG = {
  spreadsheetId: "19Z7wwZiRD_g5u1sWgvgx3d3TMRyqo3pHkotvZDg0jjE", // Kosongkan untuk menggunakan data default (MOCK)
  sheets: {
    products: "Products",
    testimonials: "Testimonials",
    contact: "Contact"
  }
};

export const DEFAULT_CONTACT_INFO: ContactInfo = {
  address: "FPP4+F2H Srobyong, Kabupaten Jepara, Jawa Tengah",
  whatsapp: "+62 895-4220-88008",
  whatsappClean: "62895422088008",
  email: "ukiransmeubel@gmail.com",
  mapsCoordinates: { lat: -6.5138000, lng: 110.7051000 }
};

export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Sofa Tamu Ganesha Royal",
    category: "Sofa & Kursi",
    price: 15000000,
    image: "https://picsum.photos/id/1033/800/800",
    wood: "Jati",
    style: "Ukiran",
    dimensions: "320cm x 210cm",
    description: "Set sofa tamu dengan ukiran detail Ganesha khas Jepara. Finishing natural melamin dengan sentuhan emas pada ukiran."
  },
  {
    id: 2,
    name: "Meja Makan Salina 6 Kursi",
    category: "Meja Makan",
    price: 8500000,
    image: "https://picsum.photos/id/1060/800/800",
    wood: "Jati",
    style: "Klasik",
    dimensions: "180cm x 100cm",
    description: "Meja makan set dengan 6 kursi. Kaki meja berbentuk cakar singa yang kokoh dan elegan."
  },
  {
    id: 3,
    name: "Lemari Pakaian Pintu 3 Minimalis",
    category: "Lemari & Buffet",
    price: 6000000,
    image: "https://picsum.photos/id/1070/800/800",
    wood: "Mahoni",
    style: "Minimalis",
    dimensions: "160cm x 210cm x 55cm",
    description: "Lemari pakaian desain minimalis modern, cat duco putih tulang. Cocok untuk interior rumah modern."
  },
  {
    id: 4,
    name: "Tempat Tidur Rahwana",
    category: "Tempat Tidur",
    price: 9000000,
    image: "https://picsum.photos/id/1040/800/800",
    wood: "Jati",
    style: "Ukiran",
    dimensions: "180cm x 200cm (No. 1)",
    description: "Dipan Rahwana dengan ukiran full 3 dimensi yang sangat artistik dan mewah."
  },
  {
    id: 5,
    name: "Buffet TV Retro Scandi",
    category: "Lemari & Buffet",
    price: 3500000,
    image: "https://picsum.photos/id/1078/800/800",
    wood: "Jati",
    style: "Minimalis",
    dimensions: "150cm x 45cm x 60cm",
    description: "Buffet TV bergaya Scandinavian retro dengan kaki jengki yang unik."
  },
  {
    id: 6,
    name: "Kursi Teras Betawi",
    category: "Sofa & Kursi",
    price: 2500000,
    image: "https://picsum.photos/id/1080/800/800",
    wood: "Jati",
    style: "Klasik",
    dimensions: "Standard",
    description: "Sepasang kursi teras model Betawi Lenong dengan meja bundar marmer."
  }
];

export const TESTIMONIALS: Testimonial[] = [
  { id: 1, name: "Budi Santoso", role: "Interior Designer", text: "Ukiran sangat halus dan detail. Kualitas kayu jati grade A benar-benar terasa." },
  { id: 2, name: "Siti Aminah", role: "Ibu Rumah Tangga", text: "Pelayanan sangat ramah, pengiriman ke Jakarta aman tanpa lecet sedikitpun." },
  { id: 3, name: "Hendra Wijaya", role: "Kolektor Seni", text: "Ukiran Jepara asli. Ini bukan sekadar furniture, tapi karya seni." }
];
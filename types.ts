export enum Page {
  HOME = 'home',
  ABOUT = 'about',
  PRODUCTS = 'products',
  CONTACT = 'contact',
}

export type Category = 'Sofa & Kursi' | 'Meja Makan' | 'Lemari & Buffet' | 'Tempat Tidur' | 'Custom Order';
export type WoodType = 'Jati' | 'Mahoni' | 'Trembesi' | 'Semua';
export type StyleType = 'Minimalis' | 'Klasik' | 'Ukiran' | 'Semua';

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  image: string;
  wood: WoodType;
  style: StyleType;
  dimensions: string;
  description: string;
}

export interface Testimonial {
  id: number;
  name: string;
  text: string;
  role: string;
}

export interface ContactInfo {
  address: string;
  whatsapp: string;
  whatsappClean: string;
  email: string;
  mapsCoordinates: {
    lat: number;
    lng: number;
  };
}
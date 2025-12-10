import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, MapPin, Mail, Instagram, ChevronRight, Award, PenTool, Truck, ArrowRight, Filter, Database, Loader, Send } from 'lucide-react';
import { Page, Product, Category, WoodType, StyleType, Testimonial, ContactInfo } from './types';
import { DEFAULT_CONTACT_INFO, MOCK_PRODUCTS, TESTIMONIALS, GOOGLE_SHEET_CONFIG } from './constants';

// --- UTILS: GOOGLE SHEETS PARSER ---

const parseCSV = (str: string) => {
  const arr: string[][] = [];
  let quote = false;
  let col = 0, row = 0;

  for (let c = 0; c < str.length; c++) {
    let cc = str[c], nc = str[c + 1];
    arr[row] = arr[row] || [];
    arr[row][col] = arr[row][col] || '';

    if (cc === '"' && quote && nc === '"') { arr[row][col] += cc; ++c; continue; }
    if (cc === '"') { quote = !quote; continue; }
    if (cc === ',' && !quote) { ++col; continue; }
    if (cc === '\r' && nc === '\n' && !quote) { ++row; col = 0; ++c; continue; }
    if (cc === '\n' && !quote) { ++row; col = 0; continue; }
    if (cc === '\r' && !quote) { ++row; col = 0; continue; }

    arr[row][col] += cc;
  }
  return arr;
};

const arrayToObjects = (arr: string[][]) => {
  if (arr.length < 2) return [];
  const headers = arr[0].map(h => h.trim());
  return arr.slice(1).map(row => {
    const obj: any = {};
    headers.forEach((h, i) => {
      obj[h] = row[i]?.trim(); // Handle potential missing columns
    });
    return obj;
  });
};

// Custom Hook for Data Fetching
const useGoogleSheetData = () => {
  const [data, setData] = useState<{
    products: Product[];
    testimonials: Testimonial[];
    contact: ContactInfo;
    loading: boolean;
    error: string | null;
  }>({
    products: MOCK_PRODUCTS,
    testimonials: TESTIMONIALS,
    contact: DEFAULT_CONTACT_INFO,
    loading: false,
    error: null
  });

  const dismissError = () => {
    setData(prev => ({ ...prev, error: null }));
  };

  useEffect(() => {
    if (!GOOGLE_SHEET_CONFIG.spreadsheetId) return;

    const fetchData = async () => {
      setData(prev => ({ ...prev, loading: true }));
      try {
        const fetchSheet = async (sheetName: string) => {
          // Note: This URL structure requires the spreadsheet to be "Shared" with the link (Viewer),
          // NOT just "Published to the web".
          const url = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_CONFIG.spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${sheetName}`;
          const res = await fetch(url);
          if (!res.ok) throw new Error(`Failed to fetch ${sheetName}`);
          const text = await res.text();
          return arrayToObjects(parseCSV(text));
        };

        const [productsRaw, testimonialsRaw, contactRaw] = await Promise.all([
          fetchSheet(GOOGLE_SHEET_CONFIG.sheets.products),
          fetchSheet(GOOGLE_SHEET_CONFIG.sheets.testimonials),
          fetchSheet(GOOGLE_SHEET_CONFIG.sheets.contact)
        ]);

        // Transform Products
        const products: Product[] = productsRaw.map((p: any) => ({
          id: Number(p.id) || Math.random(),
          name: p.name || 'Unknown Product',
          category: p.category as Category,
          price: Number(p.price?.replace(/[^0-9.-]+/g, "")) || 0,
          image: p.image || 'https://via.placeholder.com/800',
          wood: p.wood as WoodType,
          style: p.style as StyleType,
          dimensions: p.dimensions || '-',
          description: p.description || ''
        }));

        // Transform Testimonials
        const testimonials: Testimonial[] = testimonialsRaw.map((t: any) => ({
          id: Number(t.id) || Math.random(),
          name: t.name,
          role: t.role,
          text: t.text
        }));

        // Transform Contact
        // Assumes Contact sheet has columns: key, value
        const contactMap: Record<string, string> = {};
        contactRaw.forEach((row: any) => {
          if (row.key && row.value) contactMap[row.key] = row.value;
        });

        const contact: ContactInfo = {
          address: contactMap['address'] || DEFAULT_CONTACT_INFO.address,
          whatsapp: contactMap['whatsapp'] || DEFAULT_CONTACT_INFO.whatsapp,
          whatsappClean: contactMap['whatsappClean'] || DEFAULT_CONTACT_INFO.whatsappClean,
          email: contactMap['email'] || DEFAULT_CONTACT_INFO.email,
          mapsCoordinates: {
            lat: Number(contactMap['lat']) || DEFAULT_CONTACT_INFO.mapsCoordinates.lat,
            lng: Number(contactMap['lng']) || DEFAULT_CONTACT_INFO.mapsCoordinates.lng
          }
        };

        setData({ products, testimonials, contact, loading: false, error: null });
      } catch (err: any) {
        console.error("Error fetching Google Sheets:", err);
        setData(prev => ({ ...prev, loading: false, error: "Gagal memuat data terbaru. Menggunakan data offline." }));
      }
    };

    fetchData();
  }, []);

  return { ...data, dismissError };
};

// --- COMPONENTS ---

// 1. Navigation Header
const Header: React.FC<{ activePage: Page; setPage: (p: Page) => void }> = ({ activePage, setPage }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Beranda', page: Page.HOME },
    { label: 'Tentang Kami', page: Page.ABOUT },
    { label: 'Katalog Produk', page: Page.PRODUCTS },
    { label: 'Hubungi Kami', page: Page.CONTACT },
  ];

  return (
    <header className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-sm shadow-md py-3' : 'bg-transparent py-5'}`}>
      <div className="container mx-auto px-4 flex justify-between items-center">
        {/* Logo */}
        <div 
          className="cursor-pointer" 
          onClick={() => setPage(Page.HOME)}
        >
          <h1 className={`font-serif text-2xl font-bold tracking-wider ${isScrolled ? 'text-wood-dark' : 'text-wood-dark lg:text-white'}`}>
            UKIRANS <span className="text-wood-accent">FURNITURE</span>
          </h1>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex space-x-8">
          {navLinks.map((link) => (
            <button
              key={link.page}
              onClick={() => setPage(link.page)}
              className={`text-sm font-medium tracking-wide hover:text-wood-accent transition-colors uppercase ${
                activePage === link.page 
                  ? 'text-wood-accent border-b-2 border-wood-accent' 
                  : (isScrolled ? 'text-stone-800' : 'text-white')
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Mobile Menu Toggle */}
        <button className="lg:hidden text-wood-dark" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 w-full bg-white shadow-lg lg:hidden flex flex-col p-4 space-y-4">
           {navLinks.map((link) => (
            <button
              key={link.page}
              onClick={() => {
                setPage(link.page);
                setIsMobileMenuOpen(false);
              }}
              className={`text-left text-sm font-bold uppercase ${activePage === link.page ? 'text-wood-accent' : 'text-stone-800'}`}
            >
              {link.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};

// 2. Footer
const Footer: React.FC<{ setPage: (p: Page) => void; contact: ContactInfo }> = ({ setPage, contact }) => {
  return (
    <footer className="bg-stone-900 text-stone-300 py-12">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-serif text-2xl text-white mb-4">UKIRANS FURNITURE</h3>
          <p className="mb-4 text-sm leading-relaxed text-stone-400">
            Menghadirkan keindahan seni ukir Jepara ke dalam hunian Anda. Kualitas premium, bahan pilihan, dan sentuhan tangan ahli.
          </p>
          <div className="flex space-x-4">
             <a href="#" className="hover:text-wood-accent transition"><Instagram size={20} /></a>
             <a href={`mailto:${contact.email}`} className="hover:text-wood-accent transition"><Mail size={20} /></a>
          </div>
        </div>

        <div>
          <h4 className="text-white font-serif text-lg mb-4">Navigasi</h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => setPage(Page.HOME)} className="hover:text-wood-accent">Beranda</button></li>
            <li><button onClick={() => setPage(Page.ABOUT)} className="hover:text-wood-accent">Tentang Kami</button></li>
            <li><button onClick={() => setPage(Page.PRODUCTS)} className="hover:text-wood-accent">Produk</button></li>
            <li><button onClick={() => setPage(Page.CONTACT)} className="hover:text-wood-accent">Cara Pemesanan</button></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-serif text-lg mb-4">Kontak Kami</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="text-wood-accent flex-shrink-0 mt-1" />
              <span>{contact.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="text-wood-accent flex-shrink-0" />
              <span>{contact.whatsapp}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="text-wood-accent flex-shrink-0" />
              <span>{contact.email}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800 mt-10 pt-6 text-center text-xs text-stone-500">
        &copy; {new Date().getFullYear()} UKIRANS FURNITURE. All Rights Reserved.
      </div>
    </footer>
  );
};

// 3. Product Card
const ProductCard: React.FC<{ product: Product; onClick: () => void }> = ({ product, onClick }) => {
  return (
    <div className="group bg-white rounded-sm shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-stone-100 cursor-pointer h-full flex flex-col" onClick={onClick}>
      <div className="relative h-64 overflow-hidden bg-stone-200 flex-shrink-0">
        <img 
          src={product.image} 
          alt={product.name} 
          loading="lazy"
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <span className="bg-white text-wood-dark px-6 py-2 text-sm tracking-widest font-bold uppercase hover:bg-wood-accent hover:text-white transition">
            Lihat Detail
          </span>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <p className="text-xs text-wood-accent uppercase tracking-widest font-bold mb-1">{product.category}</p>
        <h3 className="font-serif text-lg font-bold text-stone-800 mb-2 group-hover:text-wood-DEFAULT transition-colors truncate">{product.name}</h3>
        <div className="flex justify-between items-center mt-auto">
          <p className="text-stone-600 font-medium">Rp {product.price.toLocaleString('id-ID')}</p>
          <span className="text-xs text-stone-400 italic">{product.wood}</span>
        </div>
      </div>
    </div>
  );
};

// 4. Section Heading Helper
const SectionHeading: React.FC<{ title: string; subtitle: string; align?: 'left' | 'center' }> = ({ title, subtitle, align = 'center' }) => (
  <div className={`mb-12 ${align === 'center' ? 'text-center' : 'text-left'}`}>
    <span className="text-wood-accent uppercase tracking-[0.2em] text-sm font-bold block mb-2">{subtitle}</span>
    <h2 className="font-serif text-3xl md:text-4xl text-wood-dark font-bold relative inline-block">
      {title}
      <span className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-16 h-1 bg-wood-accent rounded-full"></span>
    </h2>
  </div>
);

// --- PAGES ---

// Home Page
interface HomePageProps {
  setPage: (p: Page) => void;
  products: Product[];
  testimonials: Testimonial[];
}

const HomePage: React.FC<HomePageProps> = ({ setPage, products, testimonials }) => {
  return (
    <>
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0">
           <img 
            src="https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2000&auto=format&fit=crop" 
            alt="Hero Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-stone-900/40"></div>
        </div>
        <div className="relative z-10 px-4 max-w-4xl mx-auto mt-16">
          <span className="text-white/90 text-sm md:text-base uppercase tracking-[0.3em] font-bold mb-4 block animate-fade-in-up">
            Est. 2024 Jepara, Indonesia
          </span>
          <h1 className="font-serif text-5xl md:text-7xl text-white font-bold mb-6 leading-tight drop-shadow-lg">
            Keindahan Abadi <br/> <span className="text-wood-accent italic">Ukiran Jepara</span>
          </h1>
          <p className="text-stone-200 text-lg md:text-xl mb-8 font-light max-w-2xl mx-auto">
            Menghadirkan kemewahan furniture handcrafted dengan kualitas kayu jati terbaik dan sentuhan seni warisan leluhur.
          </p>
          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button 
              onClick={() => setPage(Page.PRODUCTS)}
              className="bg-wood-accent text-white px-8 py-3 text-sm uppercase tracking-widest font-bold hover:bg-white hover:text-wood-dark transition-colors duration-300"
            >
              Lihat Koleksi
            </button>
            <button 
              onClick={() => setPage(Page.CONTACT)}
              className="border-2 border-white text-white px-8 py-3 text-sm uppercase tracking-widest font-bold hover:bg-white hover:text-wood-dark transition-colors duration-300"
            >
              Pesan Custom
            </button>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <SectionHeading title="Mengapa Memilih Kami" subtitle="Kualitas & Kepercayaan" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { icon: Award, title: "Kualitas Premium", desc: "Menggunakan kayu Jati Grade A dan finishing berkualitas tinggi untuk ketahanan maksimal." },
              { icon: PenTool, title: "Ukiran Handcrafted", desc: "Dikerjakan langsung oleh pengrajin ahli asli Jepara dengan detail yang presisi dan bernilai seni." },
              { icon: Truck, title: "Pengiriman Aman", desc: "Layanan pengiriman terpercaya ke seluruh Indonesia dengan garansi keamanan barang." }
            ].map((item, idx) => (
              <div key={idx} className="text-center p-6 border border-stone-100 hover:border-wood-accent/30 hover:shadow-lg transition-all duration-300 bg-stone-50 rounded-lg">
                <div className="w-16 h-16 bg-wood-light/20 rounded-full flex items-center justify-center mx-auto mb-6 text-wood-DEFAULT">
                  <item.icon size={32} />
                </div>
                <h3 className="font-serif text-xl font-bold text-stone-800 mb-3">{item.title}</h3>
                <p className="text-stone-600 leading-relaxed text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers Preview */}
      <section className="py-20 bg-stone-50">
        <div className="container mx-auto px-4">
          <SectionHeading title="Produk Unggulan" subtitle="Koleksi Terbaik" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} onClick={() => setPage(Page.PRODUCTS)} />
            ))}
          </div>
          
          <div className="text-center mt-12">
            <button 
              onClick={() => setPage(Page.PRODUCTS)}
              className="inline-flex items-center gap-2 text-wood-dark border-b border-wood-dark pb-1 hover:text-wood-accent hover:border-wood-accent transition-colors font-bold uppercase tracking-widest text-sm"
            >
              Lihat Semua Produk <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-wood-dark text-white">
        <div className="container mx-auto px-4 text-center max-w-4xl">
           <Award size={40} className="mx-auto text-wood-accent mb-6" />
           <h2 className="font-serif text-3xl mb-12">Kata Mereka Tentang Kami</h2>
           <div className="grid md:grid-cols-3 gap-8">
             {testimonials.map((t) => (
               <div key={t.id} className="bg-white/5 p-6 rounded-lg backdrop-blur-sm">
                 <p className="italic text-stone-300 mb-4">"{t.text}"</p>
                 <h4 className="font-bold text-wood-accent">{t.name}</h4>
                 <span className="text-xs text-stone-400 uppercase tracking-wider">{t.role}</span>
               </div>
             ))}
           </div>
        </div>
      </section>
    </>
  );
};

// About Page
const AboutPage: React.FC<{ contact: ContactInfo }> = ({ contact }) => {
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-16">
          <span className="text-wood-accent font-bold uppercase tracking-widest text-sm block mb-3">Tentang Kami</span>
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-wood-dark mb-6">Warisan Seni Ukir Jepara</h1>
          <p className="text-lg text-stone-600 leading-relaxed">
            UKIRANS FURNITURE bukan sekadar toko meubel, kami adalah penjaga tradisi. Berdiri di jantung kota Jepara, kami mendedikasikan diri untuk menghadirkan karya seni kayu terbaik ke seluruh dunia.
          </p>
        </div>

        {/* Content Split */}
        <div className="grid md:grid-cols-2 gap-12 items-center mb-20">
          <div className="relative h-[500px] rounded-lg overflow-hidden shadow-2xl">
             <img 
               src="https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?q=80&w=1000&auto=format&fit=crop" 
               alt="Craftsman working" 
               className="w-full h-full object-cover"
             />
          </div>
          <div className="space-y-6">
            <h3 className="font-serif text-3xl font-bold text-stone-800">Filosofi & Komitmen</h3>
            <p className="text-stone-600 leading-relaxed">
              Setiap goresan pahat pada kayu adalah cerita. Kami percaya bahwa furniture tidak hanya berfungsi sebagai perabot, tetapi juga sebagai elemen yang memberikan jiwa pada sebuah ruangan.
            </p>
            <p className="text-stone-600 leading-relaxed">
              Kami menggunakan kayu legal bersertifikat dan memberdayakan pengrajin lokal berpengalaman puluhan tahun. Komitmen kami adalah kualitas tanpa kompromi, mulai dari pemilihan bahan baku hingga proses finishing akhir.
            </p>
            
            <div className="bg-stone-100 p-6 rounded-lg border-l-4 border-wood-accent">
              <h4 className="font-bold text-wood-dark mb-2">Visi Kami</h4>
              <p className="text-sm text-stone-600">Menjadi referensi utama furniture ukiran Jepara yang mendunia dengan tetap mempertahankan nilai-nilai tradisional dan kualitas handcrafted.</p>
            </div>
          </div>
        </div>

        {/* Location Map */}
        <div className="bg-white p-4 shadow-lg rounded-lg">
          <div className="mb-6">
            <h3 className="font-serif text-2xl font-bold text-stone-800 mb-2">Lokasi Workshop</h3>
            <p className="text-stone-600">{contact.address}</p>
          </div>
          <div className="w-full h-96 bg-stone-200 rounded-lg overflow-hidden">
            <iframe 
              src={`https://maps.google.com/maps?q=${contact.mapsCoordinates.lat},${contact.mapsCoordinates.lng}&z=15&output=embed`}
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              title="Lokasi UKIRANS FURNITURE"
            ></iframe>
          </div>
        </div>
      </div>
    </div>
  );
};

// Products Page
interface ProductsPageProps {
  products: Product[];
  contact: ContactInfo;
}

const ProductsPage: React.FC<ProductsPageProps> = ({ products, contact }) => {
  const [activeCategory, setActiveCategory] = useState<Category | 'Semua'>('Semua');
  const [activeWood, setActiveWood] = useState<WoodType>('Semua');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(p => {
    const matchCat = activeCategory === 'Semua' || p.category === activeCategory;
    const matchWood = activeWood === 'Semua' || p.wood === activeWood;
    return matchCat && matchWood;
  });

  const categories: (Category | 'Semua')[] = ['Semua', 'Sofa & Kursi', 'Meja Makan', 'Lemari & Buffet', 'Tempat Tidur'];
  const woods: WoodType[] = ['Semua', 'Jati', 'Mahoni'];

  // Modal for product detail
  const ProductModal = () => {
    if (!selectedProduct) return null;
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}>
        <div className="bg-white rounded-lg w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
          <div className="w-full md:w-1/2 h-64 md:h-auto relative bg-stone-200">
            <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
          </div>
          <div className="w-full md:w-1/2 p-8 flex flex-col relative">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 text-stone-400 hover:text-stone-800"><X /></button>
            
            <span className="text-wood-accent font-bold uppercase text-xs tracking-widest mb-2">{selectedProduct.category}</span>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">{selectedProduct.name}</h2>
            <p className="text-2xl text-wood-dark font-medium mb-6">Rp {selectedProduct.price.toLocaleString('id-ID')}</p>
            
            <div className="space-y-4 mb-8 flex-grow">
              <div className="border-b border-stone-100 pb-2">
                <span className="text-stone-500 text-sm block">Dimensi</span>
                <span className="text-stone-800 font-medium">{selectedProduct.dimensions}</span>
              </div>
              <div className="border-b border-stone-100 pb-2">
                <span className="text-stone-500 text-sm block">Bahan Baku</span>
                <span className="text-stone-800 font-medium">Kayu {selectedProduct.wood} Solid</span>
              </div>
              <div className="border-b border-stone-100 pb-2">
                <span className="text-stone-500 text-sm block">Gaya</span>
                <span className="text-stone-800 font-medium">{selectedProduct.style}</span>
              </div>
              <div>
                <span className="text-stone-500 text-sm block mb-1">Deskripsi</span>
                <p className="text-stone-700 text-sm leading-relaxed">{selectedProduct.description}</p>
              </div>
            </div>

            <a 
              href={`https://wa.me/${contact.whatsappClean}?text=Halo UKIRANS, saya tertarik dengan produk ${selectedProduct.name}`}
              target="_blank"
              rel="noreferrer"
              className="bg-green-600 text-white py-3 px-6 rounded text-center font-bold uppercase tracking-widest hover:bg-green-700 transition flex items-center justify-center gap-2"
            >
              <Phone size={18} /> Pesan via WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="pt-24 pb-20 min-h-screen bg-stone-50">
      {selectedProduct && <ProductModal />}
      
      <div className="container mx-auto px-4">
        <SectionHeading title="Katalog Koleksi" subtitle="Temukan Furniture Impian Anda" />

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-1/4">
            <div className="bg-white p-6 rounded-lg shadow-sm sticky top-24">
              <div className="flex items-center gap-2 mb-4 text-wood-dark border-b border-stone-100 pb-2">
                <Filter size={20} />
                <h3 className="font-bold uppercase tracking-wide">Filter</h3>
              </div>
              
              <div className="mb-6">
                <h4 className="font-serif text-lg font-bold mb-3 text-stone-800">Kategori</h4>
                <ul className="space-y-2">
                  {categories.map(cat => (
                    <li key={cat}>
                      <button 
                        onClick={() => setActiveCategory(cat)}
                        className={`text-sm w-full text-left py-1 hover:text-wood-accent transition ${activeCategory === cat ? 'text-wood-accent font-bold pl-2 border-l-2 border-wood-accent' : 'text-stone-600'}`}
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-serif text-lg font-bold mb-3 text-stone-800">Jenis Kayu</h4>
                <div className="flex flex-wrap gap-2">
                  {woods.map(wood => (
                    <button
                      key={wood}
                      onClick={() => setActiveWood(wood)}
                      className={`text-xs px-3 py-1 rounded-full border transition ${activeWood === wood ? 'bg-wood-dark text-white border-wood-dark' : 'bg-white text-stone-600 border-stone-200 hover:border-wood-accent'}`}
                    >
                      {wood}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="w-full lg:w-3/4">
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} onClick={() => setSelectedProduct(product)} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-lg border border-dashed border-stone-300">
                <p className="text-stone-500">Tidak ada produk yang sesuai dengan filter Anda.</p>
                <button 
                  onClick={() => { setActiveCategory('Semua'); setActiveWood('Semua'); }}
                  className="mt-4 text-wood-accent hover:underline"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Contact Page
const ContactPage: React.FC<{ contact: ContactInfo }> = ({ contact }) => {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    subject: 'Tanya Produk',
    message: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const getMessageBody = () => {
    return `Halo UKIRANS FURNITURE,
    
Saya ingin bertanya/memesan melalui website:

Nama: ${formData.name || '-'}
Kontak: ${formData.contact || '-'}
Subjek: ${formData.subject}

Pesan:
${formData.message || '-'}`;
  };

  const handleSend = (type: 'wa' | 'email') => {
    if (!formData.name || !formData.contact || !formData.message) {
      alert("Mohon lengkapi Nama, Kontak, dan Pesan Anda.");
      return;
    }

    const body = getMessageBody();

    if (type === 'wa') {
      const url = `https://wa.me/${contact.whatsappClean}?text=${encodeURIComponent(body)}`;
      window.open(url, '_blank');
    } else {
      const url = `mailto:${contact.email}?subject=${encodeURIComponent(formData.subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = url;
    }
  };

  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4">
        <SectionHeading title="Hubungi Kami" subtitle="Konsultasi & Pemesanan" />

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Info & Steps */}
          <div className="space-y-8">
            <div className="bg-wood-dark text-white p-8 rounded-lg shadow-lg">
              <h3 className="font-serif text-2xl mb-6 font-bold">Informasi Kontak</h3>
              <div className="space-y-6">
                <a href={`https://wa.me/${contact.whatsappClean}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 hover:text-wood-accent transition group">
                   <div className="bg-white/10 p-3 rounded-full group-hover:bg-white/20">
                     <Phone />
                   </div>
                   <div>
                     <p className="text-xs text-stone-400 uppercase tracking-widest">WhatsApp (Fast Response)</p>
                     <p className="text-lg font-bold">{contact.whatsapp}</p>
                   </div>
                </a>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-4 hover:text-wood-accent transition group">
                   <div className="bg-white/10 p-3 rounded-full group-hover:bg-white/20">
                     <Mail />
                   </div>
                   <div>
                     <p className="text-xs text-stone-400 uppercase tracking-widest">Email</p>
                     <p className="text-lg font-bold">{contact.email}</p>
                   </div>
                </a>
                <div className="flex items-start gap-4">
                   <div className="bg-white/10 p-3 rounded-full mt-1">
                     <MapPin />
                   </div>
                   <div>
                     <p className="text-xs text-stone-400 uppercase tracking-widest">Alamat Workshop</p>
                     <p className="text-lg leading-snug">{contact.address}</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-lg border border-stone-200 shadow-sm">
              <h3 className="font-serif text-2xl text-stone-800 mb-6 font-bold">Cara Pemesanan</h3>
              <ul className="space-y-6">
                 {[
                   { step: 1, title: "Pilih / Custom Produk", desc: "Pilih dari katalog atau kirim desain custom Anda." },
                   { step: 2, title: "Konfirmasi Detail", desc: "Konsultasi harga, bahan, dan ukuran via WhatsApp." },
                   { step: 3, title: "Pembayaran DP", desc: "Lakukan pembayaran uang muka (DP) untuk mulai produksi." },
                   { step: 4, title: "Proses Produksi", desc: "Kami kerjakan dengan teliti (Estimasi 2-4 minggu)." },
                   { step: 5, title: "Pelunasan & Kirim", desc: "Barang siap, pelunasan, dan pengiriman aman ke lokasi." }
                 ].map((item) => (
                   <li key={item.step} className="flex gap-4">
                     <div className="flex-shrink-0 w-8 h-8 rounded-full bg-wood-accent text-white flex items-center justify-center font-bold">
                       {item.step}
                     </div>
                     <div>
                       <h4 className="font-bold text-stone-800">{item.title}</h4>
                       <p className="text-sm text-stone-600">{item.desc}</p>
                     </div>
                   </li>
                 ))}
              </ul>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white p-8 rounded-lg shadow-lg border-t-4 border-wood-accent">
            <h3 className="font-serif text-2xl text-stone-800 mb-2 font-bold">Kirim Pesan</h3>
            <p className="text-stone-500 mb-8 text-sm">Isi formulir di bawah ini dan pilih metode pengiriman pesan Anda.</p>
            
            <form className="space-y-5" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border border-stone-300 p-3 rounded focus:outline-none focus:border-wood-accent focus:ring-1 focus:ring-wood-accent transition" 
                  placeholder="Nama Anda" 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Email / WhatsApp</label>
                <input 
                  type="text" 
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  className="w-full border border-stone-300 p-3 rounded focus:outline-none focus:border-wood-accent focus:ring-1 focus:ring-wood-accent transition" 
                  placeholder="example@email.com / 0812..." 
                  required 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Subjek</label>
                <select 
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full border border-stone-300 p-3 rounded focus:outline-none focus:border-wood-accent focus:ring-1 focus:ring-wood-accent transition"
                >
                  <option>Tanya Produk</option>
                  <option>Custom Order</option>
                  <option>Cek Status Pesanan</option>
                  <option>Lainnya</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Pesan</label>
                <textarea 
                  rows={5} 
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full border border-stone-300 p-3 rounded focus:outline-none focus:border-wood-accent focus:ring-1 focus:ring-wood-accent transition" 
                  placeholder="Tuliskan detail kebutuhan furniture Anda..." 
                  required
                ></textarea>
              </div>
              
              <div className="grid grid-cols-2 gap-4 pt-2">
                <button 
                  type="button" 
                  onClick={() => handleSend('wa')}
                  className="w-full bg-green-600 text-white font-bold uppercase tracking-widest py-4 px-2 hover:bg-green-700 transition duration-300 flex items-center justify-center gap-2 rounded text-sm md:text-base"
                >
                  <Phone size={20} /> Via WhatsApp
                </button>
                <button 
                  type="button" 
                  onClick={() => handleSend('email')}
                  className="w-full bg-stone-800 text-white font-bold uppercase tracking-widest py-4 px-2 hover:bg-stone-900 transition duration-300 flex items-center justify-center gap-2 rounded text-sm md:text-base"
                >
                  <Mail size={20} /> Via Email
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.HOME);
  
  // Initialize data fetching
  const { products, testimonials, contact, loading, error, dismissError } = useGoogleSheetData();

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 text-wood-dark">
        <Loader className="animate-spin mb-4" size={48} />
        <p className="font-serif text-xl animate-pulse">Memuat Katalog Ukirans...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 antialiased">
      <Header activePage={currentPage} setPage={setCurrentPage} />
      
      {error && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded z-50 shadow-md flex items-center gap-2">
           <span>{error}</span>
           <button onClick={dismissError} className="p-1 hover:bg-red-200 rounded"><X size={16} /></button>
        </div>
      )}
      
      <main className="flex-grow">
        {currentPage === Page.HOME && (
          <HomePage 
            setPage={setCurrentPage} 
            products={products}
            testimonials={testimonials}
          />
        )}
        {currentPage === Page.ABOUT && (
          <AboutPage contact={contact} />
        )}
        {currentPage === Page.PRODUCTS && (
          <ProductsPage products={products} contact={contact} />
        )}
        {currentPage === Page.CONTACT && (
          <ContactPage contact={contact} />
        )}
      </main>

      <Footer setPage={setCurrentPage} contact={contact} />
      
      {/* Floating WhatsApp Button (Mobile/Desktop) */}
      <a 
        href={`https://wa.me/${contact.whatsappClean}`}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-6 right-6 bg-green-500 text-white p-4 rounded-full shadow-xl hover:bg-green-600 transition-transform hover:scale-110 z-40 flex items-center justify-center"
        aria-label="Chat WhatsApp"
      >
        <Phone size={28} fill="currentColor" className="text-white" />
      </a>
    </div>
  );
};

export default App;
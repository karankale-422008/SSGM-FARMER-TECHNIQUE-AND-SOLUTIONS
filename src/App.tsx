import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Languages,
  Leaf,
  PackageCheck,
  Search,
  ShieldCheck,
  Smartphone,
  Sprout,
  Store,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CompanyAdminDashboard } from './components/admin/CompanyAdminDashboard';
import { DistributorPOS } from './components/pos/DistributorPOS';
import { ProductModal } from './components/ProductModal';
import { CATEGORIES, PRODUCTS, type CategoryId, type Language, type Product } from './data/products';
import type { AppPortal } from './types/pos';

export function App() {
  const [portal, setPortal] = useState<AppPortal>('storefront');
  const [lang, setLang] = useState<Language>('en');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === 'all'
          ? true
          : activeCategory === 'kit'
            ? Boolean(product.inFourInOneKit)
            : product.category === activeCategory;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCategory;

      const haystack = [
        product.name.en,
        product.name.mr,
        product.subtitle.en,
        product.subtitle.mr,
        ...product.benefits.en,
        ...product.benefits.mr,
        ...product.crops.en,
        ...product.crops.mr,
      ]
        .join(' ')
        .toLowerCase();

      return matchesCategory && haystack.includes(q);
    });
  }, [activeCategory, searchQuery]);

  const kitProducts = useMemo(
    () => PRODUCTS.filter((p) => p.inFourInOneKit),
    []
  );

  return (
    <div className={`min-h-screen bg-[#f8faf7] text-stone-900 ${lang === 'mr' ? 'marathi-text' : ''}`}>
      {/* Global Portal Switcher */}
      <div className="border-b border-emerald-950 bg-[#071f13] px-4 py-2 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
            SSGM Platform
          </span>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setPortal('storefront')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${
                portal === 'storefront'
                  ? 'bg-amber-400 text-emerald-950'
                  : 'bg-emerald-900/60 text-emerald-100 hover:bg-emerald-800'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              Farmer Website
            </button>
            <button
              onClick={() => setPortal('pos')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${
                portal === 'pos'
                  ? 'bg-emerald-500 text-emerald-950'
                  : 'bg-emerald-900/60 text-emerald-100 hover:bg-emerald-800'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Distributor POS
            </button>
            <button
              onClick={() => setPortal('admin')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-bold transition ${
                portal === 'admin'
                  ? 'bg-white text-emerald-950'
                  : 'bg-emerald-900/60 text-emerald-100 hover:bg-emerald-800'
              }`}
            >
              <Building2 className="h-3.5 w-3.5" />
              Company Admin
            </button>
          </div>
        </div>
      </div>

      {portal === 'pos' ? (
        <DistributorPOS />
      ) : portal === 'admin' ? (
        <CompanyAdminDashboard />
      ) : (
        <>
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-900 text-amber-300 shadow-sm">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-base font-extrabold tracking-tight text-emerald-950 sm:text-lg">
                SSGM
              </span>
              <span className="block text-[11px] font-semibold tracking-wider text-emerald-700 uppercase">
                Farmer Technique &amp; Solutions
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold text-stone-700 md:flex">
            <a href="#products" className="transition hover:text-emerald-800">
              {lang === 'mr' ? 'उत्पादने' : 'Products'}
            </a>
            <a href="#kit" className="transition hover:text-emerald-800">
              {lang === 'mr' ? '४ इन १ किट' : '4-in-1 Kit'}
            </a>
            <a href="#soil-science" className="transition hover:text-emerald-800">
              {lang === 'mr' ? 'माती व pH माहिती' : 'Soil pH Science'}
            </a>
          </nav>

          <button
            onClick={() => setLang((prev) => (prev === 'en' ? 'mr' : 'en'))}
            className="inline-flex items-center gap-2 rounded-full border border-emerald-900/15 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-900 hover:text-white sm:text-sm"
            aria-label="Toggle language between English and Marathi"
          >
            <Languages className="h-4 w-4" />
            <span>{lang === 'en' ? 'मराठीत पहा' : 'View in English'}</span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        className="relative overflow-hidden bg-gradient-to-br from-[#0b3520] via-[#10442a] to-[#185a38] text-white"
      >
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-amber-200 uppercase">
              <Award className="h-4 w-4" />
              {lang === 'mr'
                ? 'शेतकऱ्यांचा विश्वासू कृषी ब्रँड'
                : 'Trusted Bio-Organic Agriculture Brand'}
            </div>

            <h1 className="mt-5 text-3xl leading-tight font-extrabold tracking-tight sm:text-5xl">
              {lang === 'mr' ? (
                <>
                  SSGM फार्मर टेक्निक अँड सोल्युशन्स
                  <span className="mt-2 block text-amber-300">
                    समृद्ध माती, सशक्त पीक, भरघोस उत्पादन
                  </span>
                </>
              ) : (
                <>
                  SSGM Farmer Technique &amp; Solutions
                  <span className="mt-2 block text-amber-300">
                    Healthy Soil. Stronger Crops. Higher Yield.
                  </span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
              {lang === 'mr'
                ? 'मातीचा pH सुधारक, पांढऱ्या मुळ्यांची वाढ, फळांची चकाकी व साखर वाढवणारे, तसेच रेसिड्यु-फ्री पीक संरक्षण देणारी ११ प्रमाणित कृषी उत्पादने.'
                : 'Explore our complete catalog of 11 specialized bio-organic agricultural formulations — from soil pH conditioners and white-root boosters to residue-free grape & fruit quality enhancers.'}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="#products"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-extrabold text-emerald-950 shadow-lg transition hover:bg-amber-300"
              >
                {lang === 'mr' ? 'सर्व उत्पादने पहा' : 'Explore All 11 Products'}
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#kit"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition hover:bg-white/20"
              >
                {lang === 'mr' ? '४ इन १ किट पहा' : 'View 4-in-1 Kit'}
              </a>
            </div>
          </div>

          {/* Hero Highlights */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <FlaskConical className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 text-lg font-bold">
                {lang === 'mr' ? 'pH ७.० संतुलन' : 'Ideal pH 7.0 Balance'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                {lang === 'mr'
                  ? 'जमिनीचा pH ७ वर आणून झाडाला १००% अन्नद्रव्ये उपलब्ध करून देते.'
                  : 'Unlocks up to 100% soil nutrient absorption without harming beneficial microbes.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <Leaf className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 text-lg font-bold">
                {lang === 'mr' ? 'रेसिड्यु-फ्री उत्पादने' : 'Residue-Free Care'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                {lang === 'mr'
                  ? 'निर्यातक्षम द्राक्षे व फळबागांसाठी सुरक्षित जैविक फॉर्म्युलेशन.'
                  : 'Export-grade bio-organic formulations safe for grapes, pomegranates & vegetables.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <Droplets className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 text-lg font-bold">
                {lang === 'mr' ? 'ड्रिप व फवारणी' : 'Drip & Foliar Ready'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                {lang === 'mr'
                  ? 'प्रत्येक उत्पादनाचे अचूक प्रमाण व वापरण्याची स्पष्ट माहिती.'
                  : 'Clear acre-wise drip and liter-wise foliar spray dosage for every crop stage.'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
              <ShieldCheck className="h-7 w-7 text-amber-300" />
              <h3 className="mt-3 text-lg font-bold">
                {lang === 'mr' ? 'बुरशी व व्हायरस संरक्षण' : 'Crop Shield'}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-emerald-100/80">
                {lang === 'mr'
                  ? 'भुरी, डाऊनी, करपा आणि व्हायरसवर प्रभावी जैविक नियंत्रण.'
                  : 'Systemic & contact bio-protection against powdery mildew, downy, blight & viruses.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured 4-in-1 Kit */}
      <section id="kit" className="border-b border-emerald-900/10 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 uppercase">
                <PackageCheck className="h-3.5 w-3.5" />
                {lang === 'mr' ? 'विशेष पॅकेज' : 'Complete Crop Nutrition Kit'}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-stone-900 sm:text-3xl">
                {lang === 'mr'
                  ? 'SSGM ४ इन १ किट (4-in-1 Kit)'
                  : 'SSGM 4-in-1 Complete Crop Kit'}
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                {lang === 'mr'
                  ? 'पांढऱ्या मुळ्या, NPK संतुलन, मातीचा pH व फळांची चकाकी या चारही गरजांसाठी एकत्रित सोल्युशन.'
                  : 'Four synergistic formulations covering white roots, NPK uptake, soil pH balance, and potash-driven fruit shine.'}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {kitProducts.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setSelectedProduct(item)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-[#f8faf7] text-left transition hover:-translate-y-1 hover:border-emerald-700/40 hover:shadow-lg"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-white">
                  <img
                    src={item.image}
                    alt={`${item.name.en} — SSGM Farmer Technique & Solutions`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-emerald-900 px-2.5 py-1 text-xs font-bold text-amber-300">
                    #{idx + 1}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-base font-extrabold text-stone-900">{item.name[lang]}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">{item.subtitle[lang]}</p>
                  <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-bold text-emerald-800 group-hover:text-emerald-600">
                    {lang === 'mr' ? 'माहिती पहा' : 'View Details'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Product Catalog */}
      <section id="products" className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
                {lang === 'mr' ? 'आमची सर्व उत्पादने' : 'Product Catalog'}
              </h2>
              <p className="mt-1 text-sm text-stone-600">
                {lang === 'mr'
                  ? 'कोणत्याही उत्पादनावर क्लिक करून संपूर्ण फायदे आणि वापरण्याचे प्रमाण तपासा.'
                  : 'Click any product to view full benefits, crop recommendations, and exact dosage instructions.'}
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === 'mr'
                    ? 'उत्पादन किंवा पीक शोधा...'
                    : 'Search product, benefit, or crop...'
                }
                className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pr-4 pl-10 text-sm text-stone-900 shadow-xs transition outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? 'bg-emerald-900 text-white shadow-sm'
                      : 'border border-stone-200 bg-white text-stone-700 hover:border-emerald-700/40 hover:bg-emerald-50'
                  }`}
                >
                  {cat.label[lang]}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
              <p className="text-base font-semibold text-stone-700">
                {lang === 'mr'
                  ? 'तुमच्या शोधाशी जुळणारे उत्पादन सापडले नाही.'
                  : 'No products matched your search.'}
              </p>
              <button
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-xl bg-emerald-900 px-4 py-2 text-xs font-bold text-white"
              >
                {lang === 'mr' ? 'सर्व उत्पादने दाखवा' : 'Reset Filters'}
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="relative aspect-square cursor-pointer overflow-hidden bg-[#f4f8f4]"
                  >
                    <img
                      src={product.image}
                      alt={`${product.name.en} — SSGM Farmer Technique & Solutions`}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {product.inFourInOneKit && (
                        <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-950 shadow-xs">
                          4-in-1 Kit
                        </span>
                      )}
                      {product.isResidueFree && (
                        <span className="rounded-full bg-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
                          Residue Free
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                        {product.applicationType[lang]}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-xl font-extrabold text-stone-900">
                      {product.name[lang]}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-stone-500">
                      {lang === 'mr' ? product.name.en : product.name.mr}
                    </p>
                    <p className="mt-2 text-sm font-medium text-emerald-900">
                      {product.subtitle[lang]}
                    </p>

                    <ul className="mt-4 space-y-1.5">
                      {product.benefits[lang].slice(0, 2).map((b, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-stone-600">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span className="line-clamp-2">{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 rounded-xl bg-emerald-50/80 px-3 py-2 text-xs font-medium text-emerald-950">
                      <span className="font-bold">
                        {lang === 'mr' ? 'प्रमाण: ' : 'Dosage: '}
                      </span>
                      <span className="line-clamp-2">{product.dosage[lang]}</span>
                    </div>

                    <button
                      onClick={() => setSelectedProduct(product)}
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                    >
                      {lang === 'mr' ? 'संपूर्ण माहिती व फायदे पहा' : 'View Full Description & Dosage'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Soil pH Science Section */}
      <section id="soil-science" className="border-t border-emerald-900/10 bg-emerald-950 py-14 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold tracking-wider text-amber-300 uppercase">
              {lang === 'mr' ? 'शेतकरी ज्ञान केंद्र' : 'Farmer Knowledge Center'}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              {lang === 'mr'
                ? 'मातीचा pH ७ का महत्त्वाचा आहे?'
                : 'Why Soil pH 7.0 Matters for Your Yield'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
              {lang === 'mr'
                ? 'मातीचे आरोग्य हे जमिनीच्या pH वर अवलंबून असते. ज्या जमिनीचा pH ७ आहे, त्या जमिनीतून झाड १००% अन्नद्रव्ये उचलते. परंतु pH ७ च्या पुढे गेल्यास झाड फक्त २० ते ३०% अन्नद्रव्ये उचलते आणि ७०–८०% खत वाया जाते.'
                : 'Healthy soil depends on balanced pH. When soil pH is at the ideal 7.0, crops absorb nearly 100% of applied nutrients. Above pH 7.0, plants absorb only 20–30%, leaving 70–80% of your fertilizer unused in the soil.'}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-2xl border border-emerald-700/60 bg-emerald-900/60 p-5">
              <div className="text-3xl font-extrabold text-amber-300">100%</div>
              <div className="mt-1 text-sm font-bold">
                {lang === 'mr' ? 'pH ७.० वर अन्नद्रव्य शोषण' : 'Nutrient Uptake at pH 7.0'}
              </div>
              <p className="mt-1 text-xs text-emerald-200/80">
                {lang === 'mr'
                  ? 'रिबर्थ (Rebirth) द्वारे पंच-आम्ल संतुलन.'
                  : 'Achieved safely with Panch-Amla based Rebirth.'}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-700/60 bg-emerald-900/60 p-5">
              <div className="text-3xl font-extrabold text-rose-300">20–30%</div>
              <div className="mt-1 text-sm font-bold">
                {lang === 'mr' ? 'pH > ७ असल्यास शोषण' : 'Uptake Above pH 7.0'}
              </div>
              <p className="mt-1 text-xs text-emerald-200/80">
                {lang === 'mr'
                  ? '७०–८०% अन्नद्रव्ये जमिनीत अडकून राहतात.'
                  : '70–80% nutrients remain locked in alkaline soil.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#082416] py-10 text-emerald-100/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <p className="text-base font-extrabold text-white">
              SSGM Farmer Technique &amp; Solutions
            </p>
            <p className="mt-1 text-xs text-emerald-200/70">
              {lang === 'mr'
                ? 'शेतकऱ्यांच्या प्रगतीसाठी आधुनिक आणि जैविक कृषी सोल्युशन्स.'
                : 'Modern bio-organic crop nutrition and protection solutions for progressive farmers.'}
            </p>
          </div>
          <p className="text-xs text-emerald-200/60">
            &copy; {new Date().getFullYear()} SSGM Farmer Technique &amp; Solutions
          </p>
        </div>
      </footer>

      <ProductModal
        product={selectedProduct}
        lang={lang}
        onClose={() => setSelectedProduct(null)}
      />
        </>
      )}
    </div>
  );
}

export default App;

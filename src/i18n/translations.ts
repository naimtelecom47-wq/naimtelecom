export type Language = 'en' | 'bn';

export interface Translations {
  searchPlaceholder: string;
  login: string;
  account: string;
  cart: string;
  shopNow: string;
  exploreProducts: string;
  shopByCategory: string;
  featuredTitle: string;
  viewAllProducts: string;
  browseFullCatalog: string;
  addToCart: string;
  buyNow: string;
  inStock: string;
  outOfStock: string;
  save: string;
  trackOrder: string;
  specialDeals: string;
  mobileServicing: string;
  contactUs: string;
  checkout: string;
  orderSummary: string;
  subtotal: string;
  delivery: string;
  totalPayable: string;
  confirmOrder: string;
  insideDhaka: string;
  outsideDhaka: string;
  free: string;
  cashOnDelivery: string;
  printInvoice: string;
  nav: {
    home: string;
    allProducts: string;
    mobilePhones: string;
    chargers: string;
    mobileAccessories: string;
    audio: string;
    smartWatches: string;
    speakers: string;
    powerBanks: string;
    computerAccessories: string;
    mobileServicing: string;
    trackOrder: string;
    contactUs: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    searchPlaceholder: 'Search smartphones, chargers, earbuds, power banks...',
    login: 'Login',
    account: 'Account',
    cart: 'Cart',
    shopNow: 'Shop Now',
    exploreProducts: 'Explore Products',
    shopByCategory: 'Shop by Category',
    featuredTitle: 'Featured Electronics & Accessories',
    viewAllProducts: 'View all products',
    browseFullCatalog: 'Browse full catalog',
    addToCart: 'Add to Cart',
    buyNow: 'Buy Now',
    inStock: 'In stock',
    outOfStock: 'Out of stock',
    save: 'Save',
    trackOrder: 'Track Order',
    specialDeals: 'Special Deals & Exclusive Offers',
    mobileServicing: 'Mobile Servicing',
    contactUs: 'Contact Us',
    checkout: 'Checkout',
    orderSummary: 'Order Summary',
    subtotal: 'Subtotal',
    delivery: 'Delivery',
    totalPayable: 'Total Payable',
    confirmOrder: 'Confirm Order',
    insideDhaka: 'Inside Dhaka',
    outsideDhaka: 'Outside Dhaka',
    free: 'Free',
    cashOnDelivery: 'Cash on Delivery',
    printInvoice: 'Print Invoice',
    nav: {
      home: 'Home',
      allProducts: 'All Products',
      mobilePhones: 'Mobile Phones',
      chargers: 'Chargers',
      mobileAccessories: 'Mobile Accessories',
      audio: 'Headphones & Earbuds',
      smartWatches: 'Smart Watches',
      speakers: 'Speakers',
      powerBanks: 'Power Banks',
      computerAccessories: 'Computer Accessories',
      mobileServicing: 'Mobile Servicing',
      trackOrder: 'Track Order',
      contactUs: 'Contact Us',
    },
  },
  bn: {
    searchPlaceholder: 'স্মার্টফোন, চার্জার, ইয়ারবাড, পাওয়ার ব্যাংক খুঁজুন...',
    login: 'লগইন',
    account: 'অ্যাকাউন্ট',
    cart: 'কার্ট',
    shopNow: 'এখনই কিনুন',
    exploreProducts: 'সব পণ্য দেখুন',
    shopByCategory: 'ক্যাটাগরি অনুযায়ী কেনাকাটা',
    featuredTitle: 'জনপ্রিয় ইলেকট্রনিক্স ও এক্সেসরিজ',
    viewAllProducts: 'সব পণ্য দেখুন',
    browseFullCatalog: 'সম্পূর্ণ ক্যাটালগ দেখুন',
    addToCart: 'কার্টে যোগ করুন',
    buyNow: 'এখনই কিনুন',
    inStock: 'স্টকে আছে',
    outOfStock: 'স্টক নেই',
    save: 'ছাড়',
    trackOrder: 'অর্ডার ট্র্যাক',
    specialDeals: 'বিশেষ অফার ও ডিলস',
    mobileServicing: 'মোবাইল সার্ভিসিং',
    contactUs: 'যোগাযোগ',
    checkout: 'চেকআউট',
    orderSummary: 'অর্ডার বিবরণী',
    subtotal: 'মোট পণ্যমূল্য',
    delivery: 'ডেলিভারি চার্জ',
    totalPayable: 'সর্বমোট প্রদেয়',
    confirmOrder: 'অর্ডার নিশ্চিত করুন',
    insideDhaka: 'ঢাকার ভেতরে',
    outsideDhaka: 'ঢাকার বাইরে',
    free: 'ফ্রি',
    cashOnDelivery: 'ক্যাশ অন ডেলিভারি',
    printInvoice: 'ইনভয়েস প্রিন্ট করুন',
    nav: {
      home: 'হোম',
      allProducts: 'সব পণ্য',
      mobilePhones: 'মোবাইল ফোন',
      chargers: 'চার্জার',
      mobileAccessories: 'এক্সেসরিজ',
      audio: 'হেডফোন ও ইয়ারবাড',
      smartWatches: 'স্মার্ট ওয়াচ',
      speakers: 'স্পিকার',
      powerBanks: 'পাওয়ার ব্যাংক',
      computerAccessories: 'কম্পিউটার',
      mobileServicing: 'সার্ভিসিং',
      trackOrder: 'অর্ডার ট্র্যাক',
      contactUs: 'যোগাযোগ',
    },
  },
};

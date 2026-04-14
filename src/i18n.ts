import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: "Garage Pro",
      welcome: "Welcome to Garage Pro",
      loginWithGoogle: "Login with Google",
      setupGarage: "Setup Your Garage",
      garageName: "Garage Name",
      garageAddress: "Garage Address",
      saveProfile: "Save Profile",
      dashboard: "Dashboard",
      parkingEntry: "Parking Entry",
      search: "Search",
      reports: "Reports",
      settings: "Settings",
      language: "Language",
      tokenNumber: "Token Number",
      customerName: "Customer Name",
      customerPhone: "Mobile Number",
      vehicleCategory: "Vehicle Category",
      vehicleModel: "Vehicle Model",
      motorcycle: "Motorcycle",
      cycle: "Cycle",
      privateCar: "Private Car",
      entry: "Entry",
      exit: "Exit",
      status: "Status",
      active: "Active",
      released: "Released",
      submit: "Submit",
      release: "Release",
      downloadExcel: "Download Excel",
      dailyReport: "Daily Report",
      monthlyReport: "Monthly Report",
      totalEntries: "Total Entries",
      totalReleased: "Total Released",
      searchPlaceholder: "Search by Phone, Token or Model...",
      autoFillHint: "Auto-fill active for this number",
      noResults: "No results found",
      today: "Today",
      time: "Time",
      date: "Date",
    }
  },
  bn: {
    translation: {
      appName: "গ্যারেজ প্রো",
      welcome: "গ্যারেজ প্রো-তে স্বাগতম",
      loginWithGoogle: "গুগল দিয়ে লগইন করুন",
      setupGarage: "আপনার গ্যারেজ সেটআপ করুন",
      garageName: "গ্যারেজের নাম",
      garageAddress: "গ্যারেজের ঠিকানা",
      saveProfile: "প্রোফাইল সংরক্ষণ করুন",
      dashboard: "ড্যাশবোর্ড",
      parkingEntry: "পার্কিং এন্ট্রি",
      search: "সার্চ",
      reports: "রিপোর্ট",
      settings: "সেটিংস",
      language: "ভাষা",
      tokenNumber: "টোকেন নাম্বার",
      customerName: "কাস্টমারের নাম",
      customerPhone: "মোবাইল নাম্বার",
      vehicleCategory: "গাড়ির ধরন",
      vehicleModel: "গাড়ির মডেল",
      motorcycle: "মোটরসাইকেল",
      cycle: "সাইকেল",
      privateCar: "প্রাইভেট কার",
      entry: "এন্ট্রি",
      exit: "বের হওয়া",
      status: "অবস্থা",
      active: "পার্কিংয়ে আছে",
      released: "বের হয়ে গেছে",
      submit: "জমা দিন",
      release: "রিলিজ করুন",
      downloadExcel: "এক্সেল ডাউনলোড করুন",
      dailyReport: "দৈনিক রিপোর্ট",
      monthlyReport: "মাসিক রিপোর্ট",
      totalEntries: "মোট এন্ট্রি",
      totalReleased: "মোট রিলিজ",
      searchPlaceholder: "মোবাইল, টোকেন বা মডেল দিয়ে সার্চ করুন...",
      autoFillHint: "এই নাম্বারের জন্য অটো-ফিল সক্রিয়",
      noResults: "কোনো তথ্য পাওয়া যায়নি",
      today: "আজ",
      time: "সময়",
      date: "তারিখ",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "bn", // Default to Bangla as requested
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;

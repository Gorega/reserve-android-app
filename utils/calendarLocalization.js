import { LocaleConfig } from 'react-native-calendars';

// Calendar translations for different languages
const calendarTranslations = {
  en: {
    monthNames: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ],
    monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    today: 'Today'
  },
  ar: {
    monthNames: [
      'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
      'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
    ],
    monthNamesShort: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'],
    dayNames: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    dayNamesShort: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    today: 'اليوم'
  },
  he: {
    monthNames: [
      'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
      'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'
    ],
    monthNamesShort: ['ינו', 'פבר', 'מרץ', 'אפר', 'מאי', 'יונ', 'יול', 'אוג', 'ספט', 'אוק', 'נוב', 'דצמ'],
    dayNames: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'],
    dayNamesShort: ['א\'', 'ב\'', 'ג\'', 'ד\'', 'ה\'', 'ו\'', 'שבת'],
    today: 'היום'
  }
};

// Configure LocaleConfig for each supported language
const configureCalendarLocale = (language) => {
  const locale = calendarTranslations[language] || calendarTranslations.en;
  
  // Configure LocaleConfig for react-native-calendars
  LocaleConfig.locales[language] = {
    monthNames: locale.monthNames,
    monthNamesShort: locale.monthNamesShort,
    dayNames: locale.dayNames,
    dayNamesShort: locale.dayNamesShort,
    today: locale.today
  };
  
  // Set the current locale
  LocaleConfig.defaultLocale = language;
};

// Initialize all locales
const initializeCalendarLocales = () => {
  Object.keys(calendarTranslations).forEach(lang => {
    const locale = calendarTranslations[lang];
    LocaleConfig.locales[lang] = {
      monthNames: locale.monthNames,
      monthNamesShort: locale.monthNamesShort,
      dayNames: locale.dayNames,
      dayNamesShort: locale.dayNamesShort,
      today: locale.today
    };
  });
};

export { 
  calendarTranslations, 
  configureCalendarLocale, 
  initializeCalendarLocales 
};
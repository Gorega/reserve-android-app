// Translations for the Reserve App
// Contains all text content in Arabic, English, and Hebrew

const translations = {
  // Common UI elements
  common: {
    welcome: {
      ar: 'مرحباً بك في تطبيق الحجز',
      en: 'Welcome to Reserve App',
      he: 'ברוך הבא לאפליקציית ההזמנות'
    },
    indexTab:{
      ar: 'استكشف',
      en: 'Explore',
      he: 'סיור'
    },
    signIn: {
      ar: 'تسجيل الدخول',
      en: 'Sign in',
      he: 'התחברות'
    },
    signUp: {
      ar: 'إنشاء حساب',
      en: 'Create account',
      he: 'צור חשבון'
    },
    logout: {
      ar: 'تسجيل الخروج',
      en: 'Logout',
      he: 'התנתק'
    },
    edit: {
      ar: 'تعديل',
      en: 'Edit',
      he: 'עריכה'
    },
    save: {
      ar: 'حفظ',
      en: 'Save',
      he: 'שמור'
    },
    cancel: {
      ar: 'إلغاء',
      en: 'Cancel',
      he: 'ביטול'
    },
    confirm: {
      ar: 'تأكيد',
      en: 'Confirm',
      he: 'אישור'
    },
    version: {
      ar: 'الإصدار',
      en: 'Version',
      he: 'גרסה'
    },
    ok: {
      ar: 'حسناً',
      en: 'OK',
      he: 'אישור'
    },
    done: {
      ar: 'تم',
      en: 'Done',
      he: 'בוצע'
    },
    // Add missing translations for index page
    all: {
      ar: 'الكل',
      en: 'All',
      he: 'הכל'
    },
    startSearch: {
      ar: 'ابدأ البحث',
      en: 'Start your search',
      he: 'התחל את החיפוש שלך'
    },
    viewAll: {
      ar: 'عرض الكل',
      en: 'View all',
      he: 'צפה בהכל'
    },
    perHour: {
      ar: ' / ساعة',
      en: ' / hour',
      he: ' / שעה'
    },
    perNight: {
      ar: ' / ليلة',
      en: ' / night',
      he: ' / לילה'
    },
    tryAgain: {
      ar: 'إعادة المحاولة',
      en: 'Try Again',
      he: 'נסה שוב'
    },
    networkError: {
      ar: 'خطأ في الشبكة أثناء تحميل القوائم. الرجاء المحاولة مرة أخرى.',
      en: 'Network error while loading listings. Please try again.',
      he: 'שגיאת רשת בעת טעינת הרשימות. אנא נסה שוב.'
    },
    reviews: {
      ar: 'تقييمات',
      en: 'reviews',
      he: 'ביקורות'
    },
    showLess: {
      ar: 'عرض أقل',
      en: 'Show less',
      he: 'הצג פחות'
    },
    error: {
      ar: 'خطأ',
      en: 'Error',
      he: 'שגיאה'
    },
    success: {
      ar: 'نجاح',
      en: 'Success',
      he: 'הצלחה'
    },
    goBack: {
      ar: 'العودة',
      en: 'Go Back',
      he: 'חזור'
    },
    listingNotFound: {
      ar: 'القائمة غير موجودة',
      en: 'Listing not found',
      he: 'הרישום לא נמצא'
    },
    comingSoon: {
      ar: 'قريباً',
      en: 'Coming Soon',
      he: 'בקרוב'
    },
    somethingWentWrong: {
      ar: 'حدث خطأ ما. الرجاء المحاولة مرة أخرى.',
      en: 'Something went wrong. Please try again.',
      he: 'משהו השתבש. אנא נסה שוב.'
    },
    searching: {
      ar: 'جاري البحث...',
      en: 'Searching...',
      he: 'מחפש...'
    }
  },
  
  // Wishlist screen
  wishlist: {
    wishlists: {
      ar: 'المفضلة',
      en: 'Wishlists',
      he: 'מועדפים'
    },
    collections: {
      ar: 'المجموعات',
      en: 'Collections',
      he: 'אוספים'
    },
    savedProperties: {
      ar: 'العقارات المحفوظة',
      en: 'Saved Properties',
      he: 'נכסים שמורים'
    },
    noSavedProperties: {
      ar: 'لا توجد عقارات مفضلة',
      en: 'No saved properties',
      he: 'אין נכסים שמורים'
    },
    savePropertiesHint: {
      ar: 'عندما تعجبك عقارات، احفظها هنا بالضغط على أيقونة القلب',
      en: 'When you find properties you like, save them here by tapping the heart icon',
      he: 'כשאתה מוצא נכסים שאתה אוהב, שמור אותם כאן על ידי הקשה על סמל הלב'
    },
    exploreProperties: {
      ar: 'استكشف العقارات',
      en: 'Explore properties',
      he: 'חקור נכסים'
    },
    signInToSaveProperties: {
      ar: 'قم بتسجيل الدخول لحفظ وعرض العقارات المفضلة لديك',
      en: 'Sign in to save and view your favorite properties',
      he: 'התחבר כדי לשמור ולצפות בנכסים המועדפים עליך'
    },
    failedToLoadWishlist: {
      ar: 'فشل في تحميل بيانات المفضلة',
      en: 'Failed to load wishlist data',
      he: 'נכשל בטעינת נתוני המועדפים'
    },
    errorLoadingWishlist: {
      ar: 'خطأ في تحميل بيانات المفضلة. الرجاء المحاولة مرة أخرى.',
      en: 'Error loading wishlist data. Please try again.',
      he: 'שגיאה בטעינת נתוני המועדפים. אנא נסה שוב.'
    },
    itemRemoved: {
      ar: 'تمت إزالة العنصر من المفضلة',
      en: 'Item removed from wishlist',
      he: 'הפריט הוסר מהמועדפים'
    },
    failedToRemove: {
      ar: 'فشل في إزالة العنصر من المفضلة',
      en: 'Failed to remove from wishlist',
      he: 'נכשל בהסרה מהמועדפים'
    },
    collectionsComingSoon: {
      ar: 'ميزة المجموعات قيد التطوير وستكون متاحة قريباً',
      en: 'Collections feature is under development and will be available soon',
      he: 'תכונת האוספים נמצאת בפיתוח ותהיה זמינה בקרוב'
    }
  },

  // Reservations screen
  reservations: {
    title: {
      ar: 'الحجوزات',
      en: 'Reservations',
      he: 'הזמנות'
    },
    reservation: {
      ar: 'الحجز',
      en: 'Reservation',
      he: 'הזמנה'
    },
    payment: {
      ar: 'الدفع',
      en: 'Payment',
      he: 'פירוט תשלום'
    },
    confirm: {  
      ar: 'تأكيد',
      en: 'Confirm',
      he: 'אישור'
    },
    today: {
      ar: 'اليوم',
      en: 'Today',
      he: 'היום'
    },
    upcoming: {
      ar: 'القادمة',
      en: 'Upcoming',
      he: 'קרובות'
    },
    bookingId: {
      ar: 'رقم الحجز',
      en: 'Booking',
      he: 'הזמנה מספר'
    },
    guests: {
      ar: '{count} ضيف',
      en: '{count} {count === 1 ? "guest" : "guests"}',
      he: '{count} אורחים'
    },
    message: {
      ar: 'رسالة',
      en: 'Message',
      he: 'הודעה'
    },
    details: {
      ar: 'تفاصيل',
      en: 'Details',
      he: 'פרטים'
    },
    noTodayReservations: {
      ar: 'لا توجد حجوزات لليوم',
      en: 'No reservations for today',
      he: 'אין הזמנות להיום'
    },
    noUpcomingReservations: {
      ar: 'لا توجد حجوزات قادمة',
      en: 'No upcoming reservations',
      he: 'אין הזמנות קרובות'
    },
    status: {
      confirmed: {
        ar: 'مؤكد',
        en: 'Confirmed',
        he: 'מאושר'
      },
      checkedIn: {
        ar: 'تم تسجيل الوصول',
        en: 'Checked In',
        he: 'נרשם'
      },
      completed: {
        ar: 'مكتمل',
        en: 'Completed',
        he: 'הושלם'
      }
    },
    myReservations: {
      ar: 'حجوزاتي',
      en: 'My Reservations',
      he: 'ההזמנות שלי'
    },
    yourTrip: {
      ar: 'تاريخ حجزك',
      en: 'Your trip',
      he: 'הטיול שלך'
    },
    dates: {
      ar: 'التواريخ',
      en: 'Dates',
      he: 'תאריכים'
    },
    upcoming: {
      ar: 'القادمة',
      en: 'Upcoming',
      he: 'הקרובות'
    },
    past: {
      ar: 'السابقة',
      en: 'Past',
      he: 'קודמות'
    },
    cancelled: {
      ar: 'الملغاة',
      en: 'Cancelled',
      he: 'מבוטלות'
    },
    checkIn: {
      ar: 'تسجيل الدخول',
      en: 'Check In',
      he: 'כניסה'
    },
    checkOut: {
      ar: 'تسجيل الخروج',
      en: 'Check Out',
      he: 'יציאה'
    },
    totalPrice: {
      ar: 'السعر الإجمالي',
      en: 'Total Price',
      he: 'מחיר כולל'
    },
    priceDetails: {
      ar: 'تفاصيل السعر',
      en: 'Price details',
      he: 'פרטי מחיר'
    },
    payWith: {
      ar: 'الدفع باستخدام',
      en: 'Pay with',
      he: 'שלם באמצעות'
    },
    creditOrDebitCard: {
      ar: 'بطاقة ائتمان أو خصم',
      en: 'Credit or debit card',
      he: 'כרטיס אשראי או חיוב'
    },
    cashOnCheckIn: {
      ar: 'نقداً عند تسجيل الوصول',
      en: 'Cash on check-in',
      he: 'מזומן בצ\'ק אין'
    },
    continue: {
      ar: 'متابعة',
      en: 'Continue',
      he: 'המשך'
    },
    reviewAndConfirm: {
      ar: 'مراجعة وتأكيد',
      en: 'Review and confirm',
      he: 'סקור ואשר'
    },
    reviewYourReservation: {
      ar: 'مراجعة حجزك',
      en: 'Review your reservation',
      he: 'סקור את ההזמנה שלך'
    },
    confirmReservation: {
      ar: 'تأكيد الحجز',
      en: 'Confirm reservation',
      he: 'אשר הזמנה'
    },
    payAndConfirm: {
      ar: 'دفع ${fee}$ وتأكيد',
      en: 'Pay ${fee} and confirm',
      he: 'שלם ${fee}$ ואשר'
    },
    tripDetails: {
      ar: 'تفاصيل الرحلة',
      en: 'Trip details',
      he: 'פרטי הטיול'
    },
    time: {
      ar: 'الوقت',
      en: 'Time',
      he: 'זמן'
    },
    duration: {
      ar: 'المدة',
      en: 'Duration',
      he: 'משך'
    },
    hour: {
      ar: 'ساعة',
      en: 'hour',
      he: 'שעה'
    },
    hours: {
      ar: 'ساعات',
      en: 'hours',
      he: 'שעות'
    },
    night: {
      ar: 'ليلة',
      en: 'night',
      he: 'לילה'
    },
    nights: {
      ar: 'ليالي',
      en: 'nights',
      he: 'לילות'
    },
    confirmationFee: {
      ar: 'رسوم تأكيد الحجز',
      en: 'Reservation confirmation fee',
      he: 'דמי אישור הזמנה'
    },
    confirmationFeeExplanation: {
      ar: 'رسوم تأكيد الحجز (${percent}%) مطلوبة لتأمين حجزك. سيتم دفع المبلغ المتبقي عند تسجيل الوصول.',
      en: 'Reservation confirmation fee (${percent}%) is required to secure your booking. The remaining amount will be paid at check-in.',
      he: 'דמי אישור הזמנה (${percent}%) נדרשים כדי להבטיח את ההזמנה שלך. הסכום הנותר ישולם בצ\'ק אין.'
    },
    showPriceDetails: {
      ar: 'عرض تفاصيل السعر',
      en: 'Show price details',
      he: 'הצג פרטי מחיר'
    },
    hidePriceDetails: {
      ar: 'إخفاء تفاصيل السعر',
      en: 'Hide price details',
      he: 'הסתר פרטי מחיר'
    },
    selectDate: {
      ar: 'اختر التاريخ',
      en: 'Select Date',
      he: 'בחר תאריך'
    },
    selectEndDate: {
      ar: 'اختر تاريخ الانتهاء',
      en: 'Select End Date',
      he: 'בחר תאריך סיום'
    },
    selectTime: {
      ar: 'اختر الوقت',
      en: 'Select Time',
      he: 'בחר זמן'
    },
    startTime: {
      ar: 'وقت البدء',
      en: 'Start Time',
      he: 'זמן התחלה'
    },
    endTime: {
      ar: 'وقت الانتهاء',
      en: 'End Time',
      he: 'זמן סיום'
    },
    hour: {
      ar: 'ساعة',
      en: 'Hour',
      he: 'שעה'
    },
    minute: {
      ar: 'دقيقة',
      en: 'Minute',
      he: 'דקה'
    },
    total: {
      ar: 'المجموع',
      en: 'Total',
      he: 'סה"כ'
    },
    bookingType: {
      ar: 'نوع الحجز',
      en: 'Booking Type',
      he: 'סוג הזמנה'
    },
    hourly: {
      ar: 'بالساعة',
      en: 'Hourly',
      he: 'שעתי'
    },
    daily: {
      ar: 'يومي',
      en: 'Daily',
      he: 'יומי'
    },
    messageHost: {
      ar: 'مراسلة المضيف',
      en: 'Message Host',
      he: 'הודעה למארח'
    },
    bookingDetails: {
      ar: 'تفاصيل الحجز',
      en: 'Booking Details',
      he: 'פרטי הזמנה'
    },
    cancelReservation: {
      ar: 'إلغاء الحجز',
      en: 'Cancel Reservation',
      he: 'ביטול הזמנה'
    },
    addReview: {
      ar: 'إضافة تقييم',
      en: 'Add Review',
      he: 'הוסף ביקורת'
    },
    noReservations: {
      ar: 'لا توجد حجوزات {type}',
      en: 'No {type} reservations',
      he: 'אין הזמנות {type}'
    },
    exploreProperties: {
      ar: 'استكشف الأماكن',
      en: 'Explore Properties',
      he: 'חקור נכסים'
    },
    signInToViewReservations: {
      ar: 'قم بتسجيل الدخول لعرض وإدارة حجوزاتك',
      en: 'Sign in to view and manage your reservations',
      he: 'התחבר כדי לצפות ולנהל את ההזמנות שלך'
    },
    confirmCancellation: {
      ar: 'تأكيد الإلغاء',
      en: 'Confirm Cancellation',
      he: 'אשר ביטול'
    },
    confirmCancellationMessage: {
      ar: 'هل أنت متأكد من رغبتك في إلغاء هذا الحجز؟',
      en: 'Are you sure you want to cancel this reservation?',
      he: 'האם אתה בטוח שברצונך לבטל הזמנה זו?'
    },
    cancelledSuccessfully: {
      ar: 'تم إلغاء الحجز بنجاح',
      en: 'Reservation was cancelled successfully',
      he: 'ההזמנה בוטלה בהצלחה'
    },
    failedToCancel: {
      ar: 'فشل إلغاء الحجز',
      en: 'Failed to cancel reservation',
      he: 'נכשל בביטול ההזמנה'
    },
    failedToLoad: {
      ar: 'فشل في تحميل بيانات الحجوزات',
      en: 'Failed to load reservations data',
      he: 'נכשל בטעינת נתוני הזמנות'
    },
    errorLoading: {
      ar: 'خطأ في تحميل بيانات الحجوزات. الرجاء المحاولة مرة أخرى.',
      en: 'Error loading reservations data. Please try again.',
      he: 'שגיאה בטעינת נתוני הזמנות. אנא נסה שוב.'
    },
    noReasonProvided: {
      ar: 'لم يتم تقديم سبب',
      en: 'No reason provided',
      he: 'לא צוינה סיבה'
    },
    selected: {
      ar: 'محدد',
      en: 'Selected',
      he: 'נבחר'
    },
    unavailable: {
      ar: 'غير متاح',
      en: 'Unavailable',
      he: 'לא זמין'
    },
    available: {
      ar: 'متاح',
      en: 'Available',
      he: 'זמין'
    },
    dateIsBlocked: {
      ar: 'هذا التاريخ محجوز من قبل المضيف',
      en: 'This date is blocked by the host',
      he: 'תאריך זה חסום על ידי המארח'
    },
    dateIsNotAvailable: {
      ar: 'هذا التاريخ غير متاح للحجز',
      en: 'This date is not available for booking',
      he: 'תאריך זה אינו זמין להזמנה'
    },
    rangeContainsBlockedDates: {
      ar: 'نطاق التواريخ المحدد يحتوي على تواريخ محجوزة',
      en: 'Selected date range contains blocked dates',
      he: 'טווח התאריכים שנבחר מכיל תאריכים חסומים'
    },
    rangeContainsUnavailableDates: {
      ar: 'نطاق التواريخ المحدد يحتوي على تواريخ غير متاحة',
      en: 'Selected date range contains unavailable dates',
      he: 'טווח התאריכים שנבחר מכיל תאריכים לא זמינים'
    },
    unavailableTime: {
      ar: 'وقت غير متاح',
      en: 'Unavailable Time',
      he: 'זמן לא זמין'
    },
    timeRangeNotAvailable: {
      ar: 'نطاق الوقت المحدد غير متاح للحجز',
      en: 'Selected time range is not available for booking',
      he: 'טווח הזמן שנבחר אינו זמין להזמנה'
    },
    availableByDefaultMode: {
      ar: 'جميع التواريخ متاحة افتراضيًا، التواريخ المحجوزة معطلة',
      en: 'All dates available by default, blocked dates are disabled',
      he: 'כל התאריכים זמינים כברירת מחדל, תאריכים חסומים מושבתים'
    },
    blockedByDefaultMode: {
      ar: 'جميع التواريخ محجوزة افتراضيًا، فقط التواريخ المتاحة مفعلة',
      en: 'All dates blocked by default, only available dates are enabled',
      he: 'כל התאריכים חסומים כברירת מחדל, רק תאריכים זמינים מופעלים'
    },
    availableDates: {
      ar: 'تواريخ متاحة',
      en: 'available dates',
      he: 'תאריכים זמינים'
    }
  },

  // Messages screen
  messages: {
    title: {
      ar: 'الرسائل',
      en: 'Messages',
      he: 'הודעות'
    },
    noMessages: {
      ar: 'لا توجد رسائل بعد',
      en: 'No messages yet',
      he: 'אין הודעות עדיין'
    },
    emptyStateMessage: {
      ar: 'عندما يراسلك الضيوف حول قوائمك، ستظهر هنا',
      en: 'When guests message you about your listings, they\'ll appear here',
      he: 'כאשר אורחים שולחים לך הודעות על הרישומים שלך, הן יופיעו כאן'
    },
    guest: {
      ar: 'ضيف',
      en: 'Guest',
      he: 'אורח'
    },
    yesterday: {
      ar: 'أمس',
      en: 'Yesterday',
      he: 'אתמול'
    },
    regarding: {
      ar: 'بخصوص',
      en: 'Re',
      he: 'בנוגע ל'
    },
    yourListing: {
      ar: 'قائمتك',
      en: 'Your listing',
      he: 'הרישום שלך'
    }
  },

  // Auth screens
  auth: {
    loginPrompt: {
      ar: 'قم بتسجيل الدخول للوصول إلى حسابك وإدارة حجوزاتك والمزيد',
      en: 'Sign in to access your account, manage bookings and more',
      he: 'התחבר כדי לגשת לחשבון שלך, לנהל הזמנות ועוד'
    },
    authRequired: {
      ar: 'مطلوب المصادقة',
      en: 'Authentication Required',
      he: 'נדרש אימות'
    },
    signInRequired: {
      ar: 'الرجاء تسجيل الدخول للمتابعة',
      en: 'Please sign in to continue',
      he: 'אנא התחבר כדי להמשיך'
    },
    // Add missing translations for wishlist login
    loginRequired: {
      ar: 'تسجيل الدخول مطلوب',
      en: 'Login Required',
      he: 'נדרשת התחברות'
    },
    wishlistLoginMessage: {
      ar: 'يرجى تسجيل الدخول لإضافة هذا العقار إلى المفضلة',
      en: 'Please sign in to add this property to your wishlist',
      he: 'אנא התחבר כדי להוסיף נכס זה למועדפים שלך'
    },
    signInToContactHost: {
      ar: 'يرجى تسجيل الدخول للتواصل مع المضيف',
      en: 'Please sign in to contact the host',
      he: 'אנא התחבר כדי ליצור קשר עם המארח'
    },
    signInToReport: {
      ar: 'يرجى تسجيل الدخول للإبلاغ عن هذه القائمة',
      en: 'Please sign in to report this listing',
      he: 'אנא התחבר כדי לדווח על רישום זה'
    },
    signInToReview: {
      ar: 'يرجى تسجيل الدخول لترك تقييم',
      en: 'Please sign in to leave a review',
      he: 'אנא התחבר כדי להשאיר ביקורת'
    }
  },
  
  // Listing page
  listing: {
    hostedBy: {
      ar: 'يستضيفه',
      en: 'Hosted by',
      he: 'מארח על ידי'
    },
    propertyDetails: {
      ar: 'تفاصيل العقار',
      en: 'Property Details',
      he: 'פרטי הנכס'
    },
    vehicleDetails: {
      ar: 'تفاصيل المركبة',
      en: 'Vehicle Details',
      he: 'פרטי הרכב'
    },
    serviceDetails: {
      ar: 'تفاصيل الخدمة',
      en: 'Service Details',
      he: 'פרטי השירות'
    },
    guestsMax: {
      ar: 'ضيوف كحد أقصى',
      en: 'guests max',
      he: 'אורחים מקסימום'
    },
    bedroom: {
      ar: 'غرفة نوم',
      en: 'bedroom',
      he: 'חדר שינה'
    },
    bedrooms: {
      ar: 'غرف نوم',
      en: 'bedrooms',
      he: 'חדרי שינה'
    },
    bathroom: {
      ar: 'حمام',
      en: 'bathroom',
      he: 'חדר אמבטיה'
    },
    bathrooms: {
      ar: 'حمامات',
      en: 'bathrooms',
      he: 'חדרי אמבטיה'
    },
    automatic: {
      ar: 'أوتوماتيكي',
      en: 'Automatic',
      he: 'אוטומטי'
    },
    manual: {
      ar: 'يدوي',
      en: 'Manual',
      he: 'ידני'
    },
    seat: {
      ar: 'مقعد',
      en: 'seat',
      he: 'מושב'
    },
    seats: {
      ar: 'מושבים',
      en: 'seats',
      he: 'מושבים'
    },
    amenities: {
      ar: 'وسائل الراحة',
      en: 'Amenities',
      he: 'שירותים'
    },
    showAllAmenities: {
      ar: 'عرض جميع وسائل الراحة',
      en: 'Show all amenities',
      he: 'הצג את כל השירותים'
    },
    location: {
      ar: 'الموقع',
      en: 'Location',
      he: 'מיקום'
    },
    reviews: {
      ar: 'التقييمات',
      en: 'Reviews',
      he: 'ביקורות'
    },
    showAllReviews: {
      ar: 'عرض جميع التقييمات',
      en: 'Show all reviews',
      he: 'הצג את כל הביקורות'
    },
    noReviews: {
      ar: 'لا توجد تقييمات حتى الآن',
      en: 'No reviews yet',
      he: 'אין ביקורות עדיין'
    },
    addYourReview: {
      ar: 'أضف تقييمك',
      en: 'Add Your Review',
      he: 'הוסף את הביקורת שלך'
    },
    yourRating: {
      ar: 'تقييمك',
      en: 'Your Rating',
      he: 'הדירוג שלך'
    },
    yourComment: {
      ar: 'تعليقك',
      en: 'Your Comment',
      he: 'התגובה שלך'
    },
    writeYourCommentHere: {
      ar: 'اكتب تعليقك هنا...',
      en: 'Write your comment here...',
      he: 'כתוב את התגובה שלך כאן...'
    },
    submitReview: {
      ar: 'إرسال التقييم',
      en: 'Submit Review',
      he: 'שלח ביקורת'
    },
    reviewCommentRequired: {
      ar: 'الرجاء إضافة تعليق إلى تقييمك',
      en: 'Please add a comment to your review',
      he: 'אנא הוסף תגובה לביקורת שלך'
    },
    reviewAddedSuccess: {
      ar: 'تمت إضافة تقييمك بنجاح',
      en: 'Your review was added successfully',
      he: 'הביקורת שלך נוספה בהצלחה'
    },
    noBookingsFound: {
      ar: 'لم يتم العثور على حجوزات',
      en: 'No Bookings Found',
      he: 'לא נמצאו הזמנות'
    },
    bookingRequiredForReview: {
      ar: 'تحتاج إلى إكمال حجز لهذه القائمة قبل أن تتمكن من ترك تقييم.',
      en: 'You need to complete a booking for this listing before you can leave a review.',
      he: 'עליך להשלים הזמנה עבור רישום זה לפני שתוכל להשאיר ביקורת.'
    },
    alreadyReviewed: {
      ar: 'تم التقييم بالفعل',
      en: 'Already Reviewed',
      he: 'כבר נכתבה ביקורת'
    },
    alreadyReviewedMessage: {
      ar: 'לقد قمت بالفعل بإرسال تقييم لهذا الحجز.',
      en: 'You have already submitted a review for this booking.',
      he: 'כבר שלחת ביקורת עבור הזמנה זו.'
    },
    reviewSubmitError: {
      ar: 'حدث خطأ أثناء إرسال تقييمك',
      en: 'An error occurred while submitting your review',
      he: 'אירעה שגיאה בעת שליחת הביקורת שלך'
    },
    failedToCheckBooking: {
      ar: 'فشل في التحقق من حالة الحجز. الرجاء المحاولة مرة أخرى لاحقًا.',
      en: 'Failed to check booking status. Please try again later.',
      he: 'נכשל בבדיקת סטטוס ההזמנה. אנא נסה שוב מאוחר יותר.'
    },
    cancellationPolicy: {
      ar: 'سياسة الإلغاء',
      en: 'Cancellation Policy',
      he: 'מדיניות ביטולים'
    },
    flexiblePolicy: {
      ar: 'مرن',
      en: 'Flexible',
      he: 'גמיש'
    },
    moderatePolicy: {
      ar: 'معتدل',
      en: 'Moderate',
      he: 'מתון'
    },
    strictPolicy: {
      ar: 'صارم',
      en: 'Strict',
      he: 'קפדני'
    },
    non_refundablePolicy: {
      ar: 'غير قابل للاسترداد',
      en: 'Non-refundable',
      he: 'לא ניתן להחזר'
    },
    flexiblePolicyDescription: {
      ar: 'إلغاء مجاني حتى 24 ساعة قبل تسجيل الوصول للحصول على استرداد كامل.',
      en: 'Free cancellation up to 24 hours before check-in for a full refund.',
      he: 'ביטול חינם עד 24 שעות לפני הצ\'ק-אין להחזר מלא.'
    },
    moderatePolicyDescription: {
      ar: 'إلغاء مجاني حتى 5 أيام قبل تسجيل الوصول للحصول على استرداد بنسبة 50٪.',
      en: 'Free cancellation up to 5 days before check-in for a 50% refund.',
      he: 'ביטול חינם עד 5 ימים לפני הצ\'ק-אין להחזר של 50%.'
    },
    strictPolicyDescription: {
      ar: 'إلغاء مجاني حتى 7 أيام قبل تسجيل الوصول للحصول على استرداد بنسبة 50٪.',
      en: 'Free cancellation up to 7 days before check-in for a 50% refund.',
      he: 'ביטול חינם עד 7 ימים לפני הצ\'ק-אין להחזר של 50%.'
    },
    non_refundablePolicyDescription: {
      ar: 'لا توجد استردادات متاحة بعد الحجز.',
      en: 'No refunds available after booking.',
      he: 'אין החזרים זמינים לאחר ההזמנה.'
    },
    houseRules: {
      ar: 'قواعد المنزل',
      en: 'House Rules',
      he: 'כללי הבית'
    },
    safetyAndProperty: {
      ar: 'السلامة والممتلكات',
      en: 'Safety & Property',
      he: 'בטיחות ורכוש'
    },
    reportThisListing: {
      ar: 'الإبلاغ عن هذه القائمة',
      en: 'Report this listing',
      he: 'דווח על רישום זה'
    },
    editListing: {
      ar: 'تعديل القائمة',
      en: 'Edit Listing',
      he: 'ערוך רישום'
    },
    contactHost: {
      ar: 'تواصل مع المضيف',
      en: 'Contact Host',
      he: 'צור קשר עם המארח'
    },
    reserve: {
      ar: 'حجز',
      en: 'Reserve',
      he: 'הזמן'
    },
    reportListing: {
      ar: 'الإبلاغ عن القائمة',
      en: 'Report Listing',
      he: 'דווח על רישום'
    },
    reasonForReporting: {
      ar: 'سبب الإبلاغ',
      en: 'Reason for reporting',
      he: 'סיבה לדיווח'
    },
    inappropriateContent: {
      ar: 'محتوى غير لائق',
      en: 'Inappropriate content',
      he: 'תוכן לא ראוי'
    },
    scamOrFraud: {
      ar: 'احتيال أو نصب',
      en: 'Scam or fraud',
      he: 'הונאה או מרמה'
    },
    notAsDescribed: {
      ar: 'ليس كما هو موصوف',
      en: 'Not as described',
      he: 'לא כפי שתואר'
    },
    offensiveContent: {
      ar: 'محتوى مسيء',
      en: 'Offensive content',
      he: 'תוכן פוגעני'
    },
    other: {
      ar: 'أخرى',
      en: 'Other',
      he: 'אחר'
    },
    details: {
      ar: 'التفاصيل',
      en: 'Details',
      he: 'פרטים'
    },
    reportDetailsPlaceholder: {
      ar: 'يرجى تقديم المزيد من التفاصيل حول المشكلة...',
      en: 'Please provide more details about the issue...',
      he: 'אנא ספק פרטים נוספים על הבעיה...'
    },
    submitReport: {
      ar: 'إرسال التقرير',
      en: 'Submit Report',
      he: 'שלח דיווח'
    },
    reportDetailsRequired: {
      ar: 'يرجى تقديم تفاصيل حول سبب الإبلاغ عن هذه القائمة',
      en: 'Please provide details about why you are reporting this listing',
      he: 'אנא ספק פרטים על הסיבה לדיווח על רישום זה'
    },
    reportSubmitted: {
      ar: 'تم إرسال التقرير',
      en: 'Report Submitted',
      he: 'הדוח נשלח'
    },
    reportSubmittedMessage: {
      ar: 'شكرًا لتقريرك. سنراجعه في أقرب وقت ممكن.',
      en: 'Thank you for your report. We will review it as soon as possible.',
      he: 'תודה על הדיווח שלך. אנו נבדוק אותו בהקדם האפשרי.'
    },
    alreadyReported: {
      ar: 'تم الإبلاغ بالفعل',
      en: 'Already Reported',
      he: 'כבר דווח'
    },
    alreadyReportedMessage: {
      ar: 'לقد قمת בכבד דיווח על רישום זה. הצוות שלנו בודק אותו.',
      en: 'You have already reported this listing. Our team is reviewing it.',
      he: 'כבר דיווחת על רישום זה. הצוות שלנו בודק אותו.'
    },
    reportSubmitError: {
      ar: 'حدث خطأ أثناء إرسال تقريرك. الرجاء المحاولة مرة أخرى لاحقًا.',
      en: 'An error occurred while submitting your report. Please try again later.',
      he: 'אירעה שגיאה בעת שליחת הדוח שלך. אנא נסה שוב מאוחר יותר.'
    },
    sharingError: {
      ar: 'خطأ في المشاركة',
      en: 'Sharing Error',
      he: 'שגיאת שיתוף'
    },
    sharingErrorMessage: {
      ar: 'حدث خطأ أثناء مشاركة هذه القائمة. الرجاء المحاولة مرة أخرى لاحقًا.',
      en: 'There was an error sharing this listing. Please try again later.',
      he: 'אירעה שגיאה בשיתוף רישום זה. אנא נסה שוב מאוחר יותר.'
    },
    checkOutThisListing: {
      ar: 'تحقق من هذه القائمة',
      en: 'Check out this listing',
      he: 'בדוק את הרישום הזה'
    },
    notAvailable: {
      ar: 'عذراً، هذه التواريخ لم تعد متاحة. يرجى اختيار تواريخ مختلفة.',
      en: 'Sorry, these dates are no longer available. Please select different dates.',
      he: 'מצטערים, תאריכים אלה אינם זמינים יותר. אנא בחר תאריכים אחרים.'
    },
    failedToVerifyAvailability: {
      ar: 'فشل في التحقق من التوافر. يرجى المحاولة مرة أخرى.',
      en: 'Failed to verify availability. Please try again.',
      he: 'נכשל באימות הזמינות. אנא נסה שוב.'
    },
    noPaymentLocations: {
      ar: 'لا توجد مواقع دفع',
      en: 'No Payment Locations',
      he: 'אין מיקומי תשלום'
    },
    noPaymentLocationsMessage: {
      ar: 'عذراً، لا توجد مواقع دفع متاحة للدفع النقدي. يرجى اختيار طريقة دفع أخرى.',
      en: 'Sorry, there are no payment locations available for cash payments. Please choose another payment method.',
      he: 'מצטערים, אין מיקומי תשלום זמינים לתשלומים במזומן. אנא בחר שיטת תשלום אחרת.'
    },
    failedToFetchPaymentLocations: {
      ar: 'فشل في جلب مواقع الدفع. يرجى المحاولة مرة أخرى.',
      en: 'Failed to fetch payment locations. Please try again.',
      he: 'נכשל בהבאת מיקומי תשלום. אנא נסה שוב.'
    },
    dateRangeIsBlocked: {
      ar: 'نطاق التواريخ هذا محجوز من قبل المضيف',
      en: 'This date range is blocked by the host',
      he: 'טווח תאריכים זה חסום על ידי המארח'
    },
    dateRangeNotAvailable: {
      ar: 'نطاق التواريخ هذا غير متاح للحجز',
      en: 'This date range is not available for booking',
      he: 'טווח תאריכים זה אינו זמין להזמנה'
    }
  },
  
  // Payment screen
  payment: {
    paymentDetails: {
      ar: 'تفاصيل الدفع',
      en: 'Payment details',
      he: 'פרטי תשלום'
    },
    enterCardInfo: {
      ar: 'أدخل معلومات بطاقتك لدفع رسوم تأكيد الحجز',
      en: 'Enter your card information to pay the reservation confirmation fee',
      he: 'הזן את פרטי הכרטיס שלך כדי לשלם את דמי אישור ההזמנה'
    },
    confirmationFee: {
      ar: 'رسوم التأكيد',
      en: 'Confirmation fee',
      he: 'דמי אישור'
    },
    dueAtCheckIn: {
      ar: 'المستحق عند تسجيل الوصول',
      en: 'Due at check-in',
      he: 'לתשלום בצ\'ק אין'
    },
    cardNumber: {
      ar: 'رقم البطاقة',
      en: 'Card number',
      he: 'מספר כרטיס'
    },
    cardNumberRequired: {
      ar: 'رقم البطاقة مطلوب',
      en: 'Card number is required',
      he: 'נדרש מספר כרטיס'
    },
    invalidCardNumber: {
      ar: 'الرجاء إدخال رقم بطاقة صالح مكون من 16 رقمًا',
      en: 'Please enter a valid 16-digit card number',
      he: 'אנא הזן מספר כרטיס תקף בן 16 ספרות'
    },
    expiryDate: {
      ar: 'تاريخ انتهاء الصلاحية',
      en: 'Expiry date',
      he: 'תאריך תפוגה'
    },
    expiryDateRequired: {
      ar: 'تاريخ انتهاء الصلاحية مطلوب',
      en: 'Expiry date is required',
      he: 'נדרש תאריך תפוגה'
    },
    invalidExpiryDate: {
      ar: 'الرجاء استخدام تنسيق MM/YY',
      en: 'Please use MM/YY format',
      he: 'אנא השתמש בפורמט MM/YY'
    },
    cvv: {
      ar: 'رمز التحقق CVV',
      en: 'CVV',
      he: 'CVV'
    },
    cvvRequired: {
      ar: 'رمز التحقق CVV مطلوب',
      en: 'CVV is required',
      he: 'נדרש CVV'
    },
    invalidCvv: {
      ar: 'يجب أن يكون رمز التحقق CVV من 3 أو 4 أرقام',
      en: 'CVV must be 3 or 4 digits',
      he: 'CVV חייב להיות 3 או 4 ספרות'
    },
    cardholderName: {
      ar: 'اسم حامل البطاقة',
      en: 'Cardholder name',
      he: 'שם בעל הכרטיס'
    },
    cardholderNameRequired: {
      ar: 'اسم حامل البطاقة مطلوب',
      en: 'Cardholder name is required',
      he: 'נדרש שם בעל הכרטיס'
    },
    zipCode: {
      ar: 'الرمز البريدي',
      en: 'ZIP/Postal code',
      he: 'מיקוד'
    },
    zipCodeRequired: {
      ar: 'الرمز البريدي مطلوب',
      en: 'ZIP code is required',
      he: 'נדרש מיקוד'
    },
    invalidInformation: {
      ar: 'معلومات غير صالحة',
      en: 'Invalid Information',
      he: 'מידע לא תקף'
    },
    checkFormErrors: {
      ar: 'يرجى التحقق من الأخطاء في النموذج والمحاولة مرة أخرى.',
      en: 'Please check the form for errors and try again.',
      he: 'אנא בדוק את הטופס לשגיאות ונסה שוב.'
    },
    securePayment: {
      ar: 'معلومات الدفع الخاصة بك آمنة',
      en: 'Your payment information is secure',
      he: 'פרטי התשלום שלך מאובטחים'
    },
    confirmationFeeNote: {
      ar: 'سيتم خصم رسوم التأكيد فقط الآن. سيتم دفع المبلغ المتبقي عند تسجيل الوصول.',
      en: 'You will only be charged the confirmation fee now. The remaining amount will be paid at check-in.',
      he: 'כעת יחויבו רק דמי האישור. הסכום הנותר ישולם בצ\'ק אין.'
    },
    pay: {
      ar: 'دفع',
      en: 'Pay',
      he: 'שלם'
    },
    dueNowConfirmationFee: {
      ar: 'المستحق الآن (رسوم التأكيد)',
      en: 'Due now (confirmation fee)',
      he: 'לתשלום עכשיו (דמי אישור)'
    },
    paymentMethod: {
      ar: 'طريقة الدفع',
      en: 'Payment method',
      he: 'אמצעי תשלום'
    },
    cashPayment: {
      ar: 'الدفع النقدي',
      en: 'Cash payment',
      he: 'תשלום במזומן'
    },
    payConfirmationFeeAtLocation: {
      ar: 'دفع رسوم التأكيد في الموقع المحدد',
      en: 'Pay confirmation fee at selected location',
      he: 'שלם את דמי האישור במיקום שנבחר'
    },
    selectPaymentLocation: {
      ar: 'اختر موقع الدفع',
      en: 'Select Payment Location',
      he: 'בחר מיקום תשלום'
    },
    paymentLocation: {
      ar: 'موقع الدفع',
      en: 'Payment Location',
      he: 'מיקום תשלום'
    },
    selectAPaymentLocation: {
      ar: 'اختر موقع دفع',
      en: 'Select a payment location',
      he: 'בחר מיקום תשלום'
    },
    paymentLocationNote: {
      ar: 'يجب عليك دفع رسوم التأكيد في غضون 12 ساعة في الموقع المحدد.',
      en: 'You must pay the confirmation fee within 12 hours at the selected location.',
      he: 'עליך לשלם את דמי האישור תוך 12 שעות במיקום שנבחר.'
    },
    hours: {
      ar: 'ساعات العمل',
      en: 'Hours',
      he: 'שעות פעילות'
    },
    searchByNameOrAddress: {
      ar: 'البحث بالاسم أو العنوان',
      en: 'Search by name or address',
      he: 'חפש לפי שם או כתובת'
    },
    noPaymentLocationsFound: {
      ar: 'لم يتم العثور على مواقع دفع',
      en: 'No payment locations found',
      he: 'לא נמצאו מיקומי תשלום'
    }
  },

  // Profile screen
  profile: {
    enhancedProfile: {
      ar: 'الملف الشخصي المحسن',
      en: 'Enhanced Profile',
      he: 'פרופיל משופר'
    },
    joined: {
      ar: 'انضم في',
      en: 'Joined in',
      he: 'הצטרף ב'
    },
    verified: {
      ar: 'تم التحقق',
      en: 'Verified',
      he: 'מאומת'
    },
    account: {
      ar: 'الحساب',
      en: 'Account',
      he: 'חשבון'
    },
    personalInfo: {
      ar: 'المعلومات الشخصية',
      en: 'Personal Information',
      he: 'מידע אישי'
    },
    payment: {
      ar: 'الدفع والمصاريف',
      en: 'Payment and Expenses',
      he: 'תשלום והוצאות'
    },
    notifications: {
      ar: 'الإشعارات',
      en: 'Notifications',
      he: 'התראות'
    },
    app: {
      ar: 'التطبيق',
      en: 'App',
      he: 'אפליקציה'
    },
    language: {
      ar: 'اللغة',
      en: 'Language',
      he: 'שפה'
    },
    darkMode: {
      ar: 'الوضع الداكن',
      en: 'Dark Mode',
      he: 'מצב כהה'
    },
    settings: {
      ar: 'الإعدادات',
      en: 'Settings',
      he: 'הגדרות'
    },
    help: {
      ar: 'المساعدة',
      en: 'Help',
      he: 'עזרה'
    },
    legal: {
      ar: 'قانوني',
      en: 'Legal',
      he: 'משפטי'
    },
    termsAndConditions: {
      ar: 'الشروط والأحكام',
      en: 'Terms and Conditions',
      he: 'תנאים והגבלות'
    },
    privacyPolicy: {
      ar: 'سياسة الخصوصية',
      en: 'Privacy Policy',
      he: 'מדיניות פרטיות'
    },
    guestUser: {
      ar: 'مستخدم زائر',
      en: 'Guest User',
      he: 'משתמש אורח'
    },
    editProfile: {
      ar: 'تعديل الملف الشخصي',
      en: 'Edit Profile',
      he: 'ערוך פרופיל'
    },
    personalInfoDescription: {
      ar: 'معلوماتك الشخصية والتحقق من الهوية',
      en: 'Your personal information and identity verification',
      he: 'המידע האישי שלך ואימות זהות'
    },
    paymentDescription: {
      ar: 'طرق الدفع وتاريخ المعاملات',
      en: 'Payment methods and transaction history',
      he: 'אמצעי תשלום והיסטוריית עסקאות'
    },
    notificationsDescription: {
      ar: 'تفضيلات الإشعارات والتنبيهات',
      en: 'Notification and alert preferences',
      he: 'העדפות התראות והתרעות'
    },
    languageDescription: {
      ar: 'تغيير لغة التطبيق',
      en: 'Change app language',
      he: 'שנה את שפת האפליקציה'
    },
    settingsDescription: {
      ar: 'إعدادات التطبيق والتفضيلات',
      en: 'App settings and preferences',
      he: 'הגדרות והעדפות אפליקציה'
    },
    privacyDescription: {
      ar: 'إعدادات الخصوصية والبيانات',
      en: 'Privacy and data settings',
      he: 'הגדרות פרטיות ונתונים'
    },
    // Personal Info Screen
    fullName: {
      ar: 'الاسم الكامل',
      en: 'Full Name',
      he: 'שם מלא'
    },
    email: {
      ar: 'البريد الإلكتروني',
      en: 'Email',
      he: 'דוא"ל'
    },
    phone: {
      ar: 'رقم الهاتف',
      en: 'Phone Number',
      he: 'מספר טלפון'
    },
    bio: {
      ar: 'نبذة شخصية',
      en: 'Bio',
      he: 'ביוגרפיה'
    },
    changePhoto: {
      ar: 'تغيير الصورة',
      en: 'Change Photo',
      he: 'שנה תמונה'
    },
    changeProfilePhoto: {
      ar: 'تغيير صورة الملف الشخصي',
      en: 'Change Profile Photo',
      he: 'שנה תמונת פרופיל'
    },
    photoOptions: {
      ar: 'اختر مصدر الصورة',
      en: 'Choose photo source',
      he: 'בחר מקור תמונה'
    },
    takePhoto: {
      ar: 'التقاط صورة',
      en: 'Take Photo',
      he: 'צלם תמונה'
    },
    chooseFromLibrary: {
      ar: 'اختيار من المكتبة',
      en: 'Choose from Library',
      he: 'בחר מהספרייה'
    },
    nameRequired: {
      ar: 'الاسم مطلوب',
      en: 'Name is required',
      he: 'נדרש שם'
    },
    profileUpdated: {
      ar: 'تم تحديث الملف الشخصي بنجاح',
      en: 'Profile updated successfully',
      he: 'הפרופיל עודכן בהצלחה'
    },
    updateFailed: {
      ar: 'فشل تحديث الملف الشخصي',
      en: 'Failed to update profile',
      he: 'עדכון הפרופיל נכשל'
    },
    verificationStatus: {
      ar: 'حالة التحقق',
      en: 'Verification Status',
      he: 'סטטוס אימות'
    },
    emailVerification: {
      ar: 'التحقق من البريد الإلكتروني',
      en: 'Email Verification',
      he: 'אימות דוא"ל'
    },
    phoneVerification: {
      ar: 'التحقق من رقم الهاتف',
      en: 'Phone Verification',
      he: 'אימות טלפון'
    },
    idVerification: {
      ar: 'التحقق من الهوية',
      en: 'ID Verification',
      he: 'אימות תעודת זהות'
    },
    verifyNow: {
      ar: 'تحقق الآن',
      en: 'Verify Now',
      he: 'אמת עכשיו'
    },
    // Payment Screen
    paymentMethods: {
      ar: 'طرق الدفع',
      en: 'Payment Methods',
      he: 'אמצעי תשלום'
    },
    addPaymentMethod: {
      ar: 'إضافة طريقة دفع',
      en: 'Add Payment Method',
      he: 'הוסף אמצעי תשלום'
    },
    noPaymentMethods: {
      ar: 'لا توجد طرق دفع محفوظة',
      en: 'No saved payment methods',
      he: 'אין אמצעי תשלום שמורים'
    },
    default: {
      ar: 'افتراضي',
      en: 'Default',
      he: 'ברירת מחדל'
    },
    expires: {
      ar: 'تنتهي في',
      en: 'Expires',
      he: 'פג תוקף'
    },
    setDefault: {
      ar: 'تعيين كافتراضي',
      en: 'Set as Default',
      he: 'הגדר כברירת מחדל'
    },
    remove: {
      ar: 'إزالة',
      en: 'Remove',
      he: 'הסר'
    },
    removeCard: {
      ar: 'إزالة البطاقة',
      en: 'Remove Card',
      he: 'הסר כרטיס'
    },
    removeCardConfirmation: {
      ar: 'هل أنت متأكد من رغبتك في إزالة هذه البطاقة؟',
      en: 'Are you sure you want to remove this card?',
      he: 'האם אתה בטוח שברצונך להסיר כרטיס זה?'
    },
    paymentIntegrationMessage: {
      ar: 'سيتم دعم إضافة بطاقات الدفع قريبًا',
      en: 'Adding payment cards will be supported soon',
      he: 'הוספת כרטיסי תשלום תתמך בקרוב'
    },
    transactionHistory: {
      ar: 'سجل المعاملات',
      en: 'Transaction History',
      he: 'היסטוריית עסקאות'
    },
    noTransactions: {
      ar: 'لا توجد معاملات',
      en: 'No transactions',
      he: 'אין עסקאות'
    }
  },
  
  // Host section
  host: {
    becomeHost: {
      ar: 'كن مضيفاً',
      en: 'Become a Host',
      he: 'היה מארח'
    },
    hostDescription: {
      ar: 'اكسب دخلاً إضافياً وانضم إلى مجتمعنا من المضيفين المتميزين',
      en: 'Earn extra income and join our community of exceptional hosts',
      he: 'הרוויח הכנסה נוספת והצטרף לקהילת המארחים יוצאת הדופן שלנו'
    },
    becomeHostButton: {
      ar: 'ابدأ الآن',
      en: 'Get Started',
      he: 'התחל עכשיו'
    },
    youAreHost: {
      ar: 'أنت مضيف',
      en: 'You are a Host',
      he: 'אתה מארח'
    },
    switchToHost: {
      ar: 'انتقل إلى وضع المضيف لإدارة قوائمك وحجوزاتك',
      en: 'Switch to host mode to manage your listings and reservations',
      he: 'עבור למצב מארח כדי לנהל את הרישומים וההזמנות שלך'
    },
    hostDashboard: {
      ar: 'لوحة تحكم المضيف',
      en: 'Host Dashboard',
      he: 'לוח בקרה למארח'
    },
    failedToBecomeHost: {
      ar: 'فشل في أن تصبح مضيفاً. الرجاء المحاولة مرة أخرى.',
      en: 'Failed to become a host. Please try again.',
      he: 'נכשל להפוך למארח. אנא נסה שוב.'
    },
    failedToSwitchMode: {
      ar: 'فشل في التبديل إلى وضع المضيف. الرجاء المحاولة مرة أخرى.',
      en: 'Failed to switch to host mode. Please try again.',
      he: 'נכשל במעבר למצב מארח. אנא נסה שוב.'
    },
    hosting: {
      ar: 'الاستضافة',
      en: 'Hosting',
      he: 'אירוח'
    },
    manageListings: {
      ar: 'إدارة القوائم',
      en: 'Manage Listings',
      he: 'ניהול רישומים'
    },
    manageReservations: {
      ar: 'إدارة الحجوزات',
      en: 'Manage Reservations',
      he: 'ניהול הזמנות'
    },
    stats: {
      ar: 'الإحصائيات',
      en: 'Stats',
      he: 'סטטיסטיקה'
    },
    today: {
      ar: 'اليوم',
      en: 'Today',
      he: 'היום'
    },
    calendar: {
      ar: 'التقويم',
      en: 'Calendar',
      he: 'לוח שנה'
    },
    listings: {
      ar: 'القوائم',
      en: 'Listings',
      he: 'רישומים'
    },
    menu: {
      ar: 'القائمة',
      en: 'Menu',
      he: 'תפריט'
    }
  },
  
  // Settings screen
  settings: {
    appSettings: {
      ar: 'إعدادات التطبيق',
      en: 'App Settings',
      he: 'הגדרות אפליקציה'
    },
    notifications: {
      ar: 'الإشعارات',
      en: 'Notifications',
      he: 'התראות'
    },
    pushNotifications: {
      ar: 'إشعارات التطبيق',
      en: 'Push Notifications',
      he: 'התראות דחיפה'
    },
    emailNotifications: {
      ar: 'إشعارات البريد الإلكتروني',
      en: 'Email Notifications',
      he: 'התראות דוא"ל'
    },
    marketingEmails: {
      ar: 'رسائل تسويقية',
      en: 'Marketing Emails',
      he: 'דואר שיווקי'
    },
    security: {
      ar: 'الأمان',
      en: 'Security',
      he: 'אבטחה'
    },
    privacy: {
      ar: 'الخصوصية',
      en: 'Privacy',
      he: 'פרטיות'
    },
    supportAndLegal: {
      ar: 'الدعم والقانوني',
      en: 'Support & Legal',
      he: 'תמיכה ומשפטי'
    },
    helpCenter: {
      ar: 'מרכז المساعدة',
      en: 'Help Center',
      he: 'מרכז עזרה'
    },
    deleteAccount: {
      ar: 'حذف الحساب',
      en: 'Delete Account',
      he: 'מחק חשבון'
    },
    deleteAccountConfirmation: {
      ar: 'هذا الإجراء لا رجعة فيه. هل أنت متأكد أنك تريد حذف حسابك؟',
      en: 'This action is irreversible. Are you sure you want to delete your account?',
      he: 'פעולה זו היא בלתי הפיכה. האם אתה בטוח שברצונך למחוק את חשבונך?'
    },
    accountDeleted: {
      ar: 'تم حذف حسابك بنجاح',
      en: 'Your account has been successfully deleted',
      he: 'חשבונך נמחק בהצלחה'
    },
    logoutConfirmation: {
      ar: 'هل أنت متأكد أنك تريد تسجيل الخروج؟',
      en: 'Are you sure you want to log out?',
      he: 'האם אתה בטוח שברצונך להתנתק?'
    },
    featureInDevelopment: {
      ar: 'هذه الميزة قيد التطوير.',
      en: 'This feature is under development.',
      he: 'תכונה זו נמצאת בפיתוח.'
    },
    selectLanguage: {
      ar: 'اختر اللغة',
      en: 'Select Language',
      he: 'בחר שפה'
    },
    languageChanged: {
      ar: 'تم تغيير اللغة',
      en: 'Language Changed',
      he: 'השפה שונתה'
    },
    languageChangeMessage: {
      ar: 'تم تغيير لغة التطبيق. قد تحتاج إلى إعادة تشغيل التطبيق لتطبيق التغييرات بالكامل.',
      en: 'App language has been changed. You may need to restart the app to fully apply the changes.',
      he: 'שפת האפליקציה שונתה. ייתכן שתצטרך להפעיל מחדש את האפליקציה כדי להחיל את השינויים במלואם.'
    },
    loginRequired: {
      ar: 'يجب تسجيل الدخول للوصول إلى هذه الصفحة',
      en: 'You must be logged in to access this page',
      he: 'עליך להתחבר כדי לגשת לדף זה'
    },
    changePassword: {
      ar: 'تغيير كلمة المرور',
      en: 'Change Password',
      he: 'שנה סיסמה'
    },
    currentPassword: {
      ar: 'كلمة المرور الحالية',
      en: 'Current Password',
      he: 'סיסמה נוכחית'
    },
    newPassword: {
      ar: 'كلمة المرور الجديدة',
      en: 'New Password',
      he: 'סיסמה חדשה'
    },
    confirmNewPassword: {
      ar: 'تأكيد كلمة المرور الجديدة',
      en: 'Confirm New Password',
      he: 'אשר סיסמה חדשה'
    },
    enterCurrentPassword: {
      ar: 'أدخل كلمة المرور الحالية',
      en: 'Enter current password',
      he: 'הזן סיסמה נוכחית'
    },
    enterNewPassword: {
      ar: 'أدخل كلمة المرور الجديدة',
      en: 'Enter new password',
      he: 'הזן סיסמה חדשה'
    },
    reenterNewPassword: {
      ar: 'أعد إدخال كلمة المرور الجديدة',
      en: 'Re-enter new password',
      he: 'הזן מחדש סיסמה חדשה'
    },
    passwordRequirements: {
      ar: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل',
      en: 'Password must be at least 8 characters',
      he: 'הסיסמה חייבת להיות לפחות 8 תווים'
    },
    updatePassword: {
      ar: 'تحديث كلمة المرور',
      en: 'Update Password',
      he: 'עדכן סיסמה'
    },
    passwordChanged: {
      ar: 'تم تغيير كلمة المرور بنجاح',
      en: 'Password changed successfully',
      he: 'הסיסמה שונתה בהצלחה'
    },
    currentPasswordRequired: {
      ar: 'كلمة المرور الحالية مطلوبة',
      en: 'Current password is required',
      he: 'נדרשת סיסמה נוכחית'
    },
    newPasswordRequired: {
      ar: 'كلمة المرور الجديدة مطلوبة',
      en: 'New password is required',
      he: 'נדרשת סיסמה חדשה'
    },
    passwordTooShort: {
      ar: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل',
      en: 'Password must be at least 8 characters',
      he: 'הסיסמה חייבת להיות לפחות 8 תווים'
    },
    passwordsDoNotMatch: {
      ar: 'كلمات المرور غير متطابقة',
      en: 'Passwords do not match',
      he: 'הסיסמאות אינן תואמות'
    }
  },
  
  // Legal section
  legal: {
    lastUpdated: {
      ar: 'آخر تحديث',
      en: 'Last Updated',
      he: 'עודכן לאחרונה'
    },
    dateFormat: {
      ar: '{date, date, long}',
      en: '{date, date, long}',
      he: '{date, date, long}'
    },
    informationCollection: {
      ar: 'جمع المعلومات',
      en: 'Information Collection',
      he: 'איסוף מידע'
    },
    informationCollectionContent: {
      ar: 'نحن نجمع معلومات عندما تقوم بالتسجيل في تطبيقنا، وتسجيل الدخول إلى حسابك، وإجراء حجز، والمشاركة في ميزات أخرى. المعلومات التي يتم جمعها تشمل اسمك، وعنوان بريدك الإلكتروني، ورقم هاتفك، وتفاصيل الدفع، وغيرها من المعلومات التي تختار تقديمها.',
      en: 'We collect information when you register on our app, log into your account, make a booking, and engage in other features. Information collected includes your name, email address, phone number, payment details, and other information you choose to provide.',
      he: 'אנו אוספים מידע כאשר אתה נרשם לאפליקציה שלנו, מתחבר לחשבון שלך, מבצע הזמנה ומשתמש בתכונות אחרות. המידע שנאסף כולל את שמך, כתובת הדוא"ל שלך, מספר הטלפון שלך, פרטי תשלום ומידע אחר שתבחר לספק.'
    },
    informationUse: {
      ar: 'استخدام المعلومات',
      en: 'Information Use',
      he: 'שימוש במידע'
    },
    informationUseContent: {
      ar: 'نستخدم المعلومات التي نجمعها منك لإدارة حسابك، وتسهيل الحجوزات، وتخصيص تجربتك، وتحسين خدماتنا. قد نستخدم بريدك الإلكتروني للاتصال بك بشأن حسابك، وتأكيدات الحجز، وتحديثات الخدمة، والعروض الترويجية.',
      en: 'We use the information we collect from you to manage your account, facilitate bookings, personalize your experience, and improve our services. We may use your email to contact you regarding your account, booking confirmations, service updates, and promotional offers.',
      he: 'אנו משתמשים במידע שאנו אוספים ממך כדי לנהל את חשבונך, לאפשר הזמנות, להתאים אישית את החוויה שלך ולשפר את השירותים שלנו. אנו עשויים להשתמש בדוא"ל שלך כדי ליצור איתך קשר בנוגע לחשבונך, אישורי הזמנות, עדכוני שירות והצעות קידום מכירות.'
    },
    informationSharing: {
      ar: 'مشاركة المعلومات',
      en: 'Information Sharing',
      he: 'שיתוף מידע'
    },
    informationSharingContent: {
      ar: 'لا نبيع أو نتاجر أو ننقل معلوماتك الشخصية إلى أطراف خارجية. قد نشارك معلوماتك مع مزودي الخدمات الموثوق بهم الذين يساعدوننا في تشغيل تطبيقنا وإجراء أعمالنا، بشرط أن يوافقوا على الحفاظ على سرية هذه المعلومات.',
      en: 'We do not sell, trade, or transfer your personal information to outside parties. We may share your information with trusted service providers who assist us in operating our app and conducting our business, as long as they agree to keep this information confidential.',
      he: 'אנו לא מוכרים, סוחרים או מעבירים את המידע האישי שלך לגורמים חיצוניים. אנו עשויים לשתף את המידע שלך עם ספקי שירותים אמינים שמסייעים לנו בהפעלת האפליקציה שלנו ובניהול העסק שלנו, כל עוד הם מסכימים לשמור על סודיות המידע הזה.'
    },
    cookies: {
      ar: 'ملفات تعريف الارتباط',
      en: 'Cookies',
      he: 'עוגיות'
    },
    cookiesContent: {
      ar: 'نحن نستخدم ملفات تعريف الارتباط لفهم وحفظ تفضيلاتك للزيارات المستقبلية، وتجميع البيانات المجمعة حول حركة المرور على الموقع والتفاعل حتى نتمكن من تقديم تجارب وأدوات أفضل في المستقبل.',
      en: 'We use cookies to understand and save your preferences for future visits, and compile aggregate data about site traffic and interaction so that we can offer better site experiences and tools in the future.',
      he: 'אנו משתמשים בעוגיות כדי להבין ולשמור את ההעדפות שלך לביקורים עתידיים, ולאסוף נתונים מצטברים על תעבורת האתר ואינטראקציה כדי שנוכל להציע חוויות וכלים טובים יותר בעתיד.'
    },
    security: {
      ar: 'الأمان',
      en: 'Security',
      he: 'אבטחה'
    },
    securityContent: {
      ar: 'نحن نطبق مجموعة متنوعة من إجراءات الأمان للحفاظ على سلامة معلوماتك الشخصية عند تقديم أو الوصول إلى معلوماتك الشخصية. نحن نستخدم التشفير المتقدم لحماية المعلومات الحساسة المرسلة عبر الإنترنت.',
      en: 'We implement a variety of security measures to maintain the safety of your personal information when you enter or access your personal information. We use advanced encryption to protect sensitive information transmitted online.',
      he: 'אנו מיישמים מגוון אמצעי אבטחה כדי לשמור על בטיחות המידע האישי שלך כאשר אתה מזין או ניגש למידע האישי שלך. אנו משתמשים בהצפנה מתקדמת כדי להגן על מידע רגיש המועבר באופן מקוון.'
    },
    thirdPartyLinks: {
      ar: 'روابط الطرف الثالث',
      en: 'Third-Party Links',
      he: 'קישורים לצד שלישי'
    },
    thirdPartyLinksContent: {
      ar: 'قد يحتوي تطبيقنا على روابط لمواقع الويب الخارجية. ليس لدينا أي سيطرة على المحتوى وممارسات هذه المواقع ولا نتحمل أي مسؤولية أو التزام تجاه سياساتهم أو ممارساتهم.',
      en: 'Our app may contain links to external websites. We have no control over the content and practices of these sites and cannot accept responsibility or liability for their policies or practices.',
      he: 'האפליקציה שלנו עשויה להכיל קישורים לאתרי אינטרנט חיצוניים. אין לנו שליטה על התוכן והנהלים של אתרים אלה ואיננו יכולים לקבל אחריות או חבות למדיניות או לנהלים שלהם.'
    },
    childrenPrivacy: {
      ar: 'خصوصية الأطفال',
      en: 'Children\'s Privacy',
      he: 'פרטיות ילדים'
    },
    childrenPrivacyContent: {
      ar: 'لا يستهدف تطبيقنا أي شخص يقل عمره عن 18 عامًا. نحن لا نجمع عن قصد معلومات شخصية قابلة للتعريف من الأطفال دون سن 18 عامًا. إذا كنت أحد الوالدين أو الوصي وتعلم أن طفلك قد زودنا بمعلومات شخصية، يرجى الاتصال بنا.',
      en: 'Our app is not targeted to anyone under the age of 18. We do not knowingly collect personally identifiable information from children under 18. If you are a parent or guardian and you are aware that your child has provided us with personal information, please contact us.',
      he: 'האפליקציה שלנו אינה מיועדת לאף אחד מתחת לגיל 18. איננו אוספים ביודעין מידע אישי מזהה מילדים מתחת לגיל 18. אם אתה הורה או אפוטרופוס ואתה יודע שילדך סיפק לנו מידע אישי, אנא צור איתנו קשר.'
    },
    changes: {
      ar: 'التغييرات في سياسة الخصوصية هذه',
      en: 'Changes to This Privacy Policy',
      he: 'שינויים במדיניות פרטיות זו'
    },
    changesContent: {
      ar: 'قد نقوم بتحديث سياسة الخصوصية الخاصة بنا من وقت لآخر. سنخطرك بأي تغييرات عن طريق نشر سياسة الخصوصية الجديدة على هذه الصفحة ومن خلال إرسال بريد إلكتروني إليك.',
      en: 'We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and by sending an email to you.',
      he: 'אנו עשויים לעדכן את מדיניות הפרטיות שלנו מעת לעת. אנו נודיע לך על כל שינוי על ידי פרסום מדיניות הפרטיות החדשה בדף זה ועל ידי שליחת דוא"ל אליך.'
    },
    contact: {
      ar: 'اتصل بنا',
      en: 'Contact Us',
      he: 'צור קשר'
    },
    contactContent: {
      ar: 'إذا كانت لديك أي أسئلة حول سياسة الخصوصية هذه، يرجى الاتصال بنا عبر البريد الإلكتروني support@reserveapp.com أو من خلال قسم الاتصال في التطبيق.',
      en: 'If you have any questions about this Privacy Policy, please contact us via email at support@reserveapp.com or through the contact section in the app.',
      he: 'אם יש לך שאלות כלשהן לגבי מדיניות פרטיות זו, אנא צור איתנו קשר בדוא"ל בכתובת support@reserveapp.com או דרך מדור יצירת הקשר באפליקציה.'
    },
    termsTitle: {
      ar: 'شروط الاستخدام',
      en: 'Terms of Use',
      he: 'תנאי שימוש'
    },
    termsIntro: {
      ar: 'مرحبًا بك في تطبيق Reserve. باستخدام تطبيقنا، فإنك توافق على الالتزام بهذه الشروط. يرجى قراءتها بعناية.',
      en: 'Welcome to the Reserve App. By using our app, you agree to comply with these terms. Please read them carefully.',
      he: 'ברוכים הבאים לאפליקציית Reserve. על ידי שימוש באפליקציה שלנו, אתה מסכים לציית לתנאים אלה. אנא קרא אותם בעיון.'
    },
    accountTerms: {
      ar: 'شروط الحساب',
      en: 'Account Terms',
      he: 'תנאי חשבון'
    },
    accountTermsContent: {
      ar: 'أنت مسؤول عن الحفاظ على سرية حسابك وكلمة المرور وتقييد الوصول إلى جهازك. توافق على تحمل المسؤولية عن جميع الأنشطة التي تحدث تحت حسابك.',
      en: 'You are responsible for maintaining the confidentiality of your account and password and for restricting access to your device. You agree to accept responsibility for all activities that occur under your account.',
      he: 'אתה אחראי לשמירה על סודיות החשבון והסיסמה שלך ולהגבלת הגישה למכשיר שלך. אתה מסכים לקבל אחריות על כל הפעילויות המתרחשות תחת החשבון שלך.'
    },
    bookingTerms: {
      ar: 'شروط الحجز',
      en: 'Booking Terms',
      he: 'תנאי הזמנה'
    },
    bookingTermsContent: {
      ar: 'عندما تقوم بإجراء حجز من خلال تطبيقنا، فإنك تدخل في اتفاقية ملزمة قانونًا. أنت مسؤول عن دفع جميع الرسوم المرتبطة بالحجز. يجب عليك الالتزام بجميع القواعد والسياسات الخاصة بالمضيف أو مقدم الخدمة.',
      en: 'When you make a booking through our app, you enter into a legally binding agreement. You are responsible for paying all fees associated with the booking. You must comply with all rules and policies of the host or service provider.',
      he: 'כאשר אתה מבצע הזמנה דרך האפליקציה שלנו, אתה נכנס להסכם מחייב משפטית. אתה אחראי לתשלום כל העמלות הקשורות להזמנה. עליך לציית לכל הכללים והמדיניות של המארח או ספק השירות.'
    },
    paymentTerms: {
      ar: 'شروط الدفع',
      en: 'Payment Terms',
      he: 'תנאי תשלום'
    },
    paymentTermsContent: {
      ar: 'جميع المدفوعات تتم من خلال بوابات الدفع المعتمدة لدينا. قد يتم تطبيق رسوم الخدمة والضرائب. في حالة النزاعات، لدينا الحق في تعليق الحسابات المعنية حتى يتم حل المشكلة.',
      en: 'All payments are processed through our approved payment gateways. Service fees and taxes may apply. In case of disputes, we reserve the right to suspend accounts involved until the issue is resolved.',
      he: 'כל התשלומים מעובדים דרך שערי התשלום המאושרים שלנו. ייתכן שיחולו דמי שירות ומסים. במקרה של מחלוקות, אנו שומרים לעצמנו את הזכות להשעות חשבונות מעורבים עד לפתרון הבעיה.'
    },
    cancellationTerms: {
      ar: 'شروط الإلغاء',
      en: 'Cancellation Terms',
      he: 'תנאי ביטול'
    },
    cancellationTermsContent: {
      ar: 'تختلف سياسات الإلغاء حسب المضيف أو مقدم الخدمة. يرجى مراجعة سياسة الإلغاء المحددة قبل إجراء الحجز. قد يتم تطبيق رسوم الإلغاء وفقًا للسياسة المعمول بها.',
      en: 'Cancellation policies vary by host or service provider. Please review the specific cancellation policy before making a booking. Cancellation fees may apply according to the applicable policy.',
      he: 'מדיניות הביטולים משתנה לפי המארח או ספק השירות. אנא עיין במדיניות הביטול הספציפית לפני ביצוע ההזמנה. ייתכן שיחולו דמי ביטול בהתאם למדיניות החלה.'
    },
    userConductTerms: {
      ar: 'قواعد سلوك المستخدم',
      en: 'User Conduct',
      he: 'התנהגות משתמש'
    },
    userConductTermsContent: {
      ar: 'يجب عليك عدم استخدام تطبيقنا لأي غرض غير قانوني أو محظور. يجب عليك عدم إرسال أو نقل أي محتوى غير قانوني أو ضار أو تشهيري أو مسيء أو فاحش أو مهدد.',
      en: 'You must not use our app for any illegal or prohibited purpose. You must not transmit any content that is unlawful, harmful, defamatory, abusive, obscene, or threatening.',
      he: 'אסור לך להשתמש באפליקציה שלנו לכל מטרה לא חוקית או אסורה. אסור לך לשדר תוכן לא חוקי, מזיק, משמיץ, פוגעני, מגונה או מאיים.'
    },
    intellectualPropertyTerms: {
      ar: 'الملكية الفكرية',
      en: 'Intellectual Property',
      he: 'קניין רוחני'
    },
    intellectualPropertyTermsContent: {
      ar: 'جميع المحتويات والتصميمات والشعارات والنصوص والرسومات في تطبيقنا هي ملكية خاصة بنا أو المرخصين لنا وهي محمية بموجب قوانين حقوق النشر والعلامات التجارية.',
      en: 'All content, designs, logos, text, and graphics in our app are the property of us or our licensors and are protected under copyright and trademark laws.',
      he: 'כל התוכן, העיצובים, הלוגואים, הטקסט והגרפיקה באפליקציה שלנו הם רכוש שלנו או של מעניקי הרישיון שלנו ומוגנים תחת חוקי זכויות יוצרים וסימני מסחר.'
    },
    disclaimerTerms: {
      ar: 'إخلاء المسؤولية',
      en: 'Disclaimer',
      he: 'כתב ויתור'
    },
    disclaimerTermsContent: {
      ar: 'يتم توفير تطبيقنا "كما هو" دون أي ضمانات من أي نوع، صريحة أو ضمنية. نحن لا نضمن دقة أو موثوقية أو اكتمال أي محتوى في التطبيق.',
      en: 'Our app is provided "as is" without any warranties of any kind, express or implied. We do not guarantee the accuracy, reliability, or completeness of any content on the app.',
      he: 'האפליקציה שלנו מסופקת "כפי שהיא" ללא אחריות מכל סוג שהוא, מפורשת או משתמעת. אנו לא מבטיחים את הדיוק, האמינות או השלמות של כל תוכן באפליקציה.'
    },
    limitationTerms: {
      ar: 'حدود المسؤولية',
      en: 'Limitation of Liability',
      he: 'הגבלת אחריות'
    },
    limitationTermsContent: {
      ar: 'لن نكون مسؤولين عن أي أضرار مباشرة أو غير مباشرة أو عرضية أو خاصة أو تبعية ناتجة عن استخدامك لتطبيقنا أو عدم القدرة على استخدامه.',
      en: 'We will not be liable for any direct, indirect, incidental, special, or consequential damages resulting from your use of our app or inability to use it.',
      he: 'לא נהיה אחראים לנזקים ישירים, עקיפים, מקריים, מיוחדים או תוצאתיים הנובעים מהשימוש שלך באפליקציה שלנו או מחוסר היכולת להשתמש בה.'
    },
    governingLawTerms: {
      ar: 'القانون الحاكم',
      en: 'Governing Law',
      he: 'חוק שולט'
    },
    governingLawTermsContent: {
      ar: 'تخضع هذه الشروط وتفسر وفقًا لقوانين الدولة التي نعمل فيها، دون اعتبار لتعارض مبادئ القوانين.',
      en: 'These terms shall be governed by and construed in accordance with the laws of the country where we operate, without regard to its conflict of law principles.',
      he: 'תנאים אלה יהיו כפופים ויפורשו בהתאם לחוקי המדינה בה אנו פועלים, ללא התחשבות בעקרונות סתירת החוקים שלה.'
    },
    changesTerms: {
      ar: 'التغييرات في الشروط',
      en: 'Changes to Terms',
      he: 'שינויים בתנאים'
    },
    changesTermsContent: {
      ar: 'نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سيتم نشر التغييرات على هذه الصفحة. استمرارك في استخدام التطبيق بعد نشر التغييرات يشكل قبولك للشروط المعدلة.',
      en: 'We reserve the right to modify these terms at any time. Changes will be posted on this page. Your continued use of the app after changes are posted constitutes your acceptance of the modified terms.',
      he: 'אנו שומרים לעצמנו את הזכות לשנות תנאים אלה בכל עת. שינויים יפורסמו בדף זה. המשך השימוש שלך באפליקציה לאחר פרסום השינויים מהווה את הסכמתך לתנאים המתוקנים.'
    },
    contactTerms: {
      ar: 'اتصل بنا',
      en: 'Contact Us',
      he: 'צור קשר'
    },
    contactTermsContent: {
      ar: 'إذا كانت لديك أي أسئلة حول هذه الشروط، يرجى الاتصال بنا عبر البريد الإلكتروني support@reserveapp.com أو من خلال قسم الاتصال في التطبيق.',
      en: 'If you have any questions about these terms, please contact us via email at support@reserveapp.com or through the contact section in the app.',
      he: 'אם יש לך שאלות כלשהן לגבי תנאים אלה, אנא צור איתנו קשר בדוא"ל בכתובת support@reserveapp.com או דרך מדור יצירת הקשר באפליקציה.'
    }
  },
  
  // Privacy screen
  privacy: {
    privacySettings: {
      ar: 'إعدادات الخصوصية',
      en: 'Privacy Settings',
      he: 'הגדרות פרטיות'
    },
    locationTracking: {
      ar: 'تتبع الموقع',
      en: 'Location Tracking',
      he: 'מעקב מיקום'
    },
    locationTrackingDescription: {
      ar: 'السماح للتطبيق بالوصول إلى موقعك لتوفير خدمات مخصصة وتحسين تجربتك.',
      en: 'Allow the app to access your location to provide personalized services and improve your experience.',
      he: 'אפשר לאפליקציה לגשת למיקום שלך כדי לספק שירותים מותאמים אישית ולשפר את החוויה שלך.'
    },
    dataCollection: {
      ar: 'جمع البيانات',
      en: 'Data Collection',
      he: 'איסוף נתונים'
    },
    dataCollectionDescription: {
      ar: 'جمع البيانات حول كيفية استخدامك للتطبيق لتحسين الميزات وإصلاح المشكلات.',
      en: 'Collect data about how you use the app to improve features and fix issues.',
      he: 'אסוף נתונים על אופן השימוש שלך באפליקציה כדי לשפר תכונות ולתקן בעיות.'
    },
    personalization: {
      ar: 'التخصيص',
      en: 'Personalization',
      he: 'התאמה אישית'
    },
    personalizationDescription: {
      ar: 'تخصيص تجربتك بناءً على تفضيلاتك وسلوكك داخل التطبيق.',
      en: 'Customize your experience based on your preferences and in-app behavior.',
      he: 'התאם אישית את החוויה שלך בהתבסס על ההעדפות שלך וההתנהגות שלך באפליקציה.'
    },
    shareData: {
      ar: 'مشاركة البيانات',
      en: 'Share Data',
      he: 'שיתוף נתונים'
    },
    shareDataDescription: {
      ar: 'مشاركة بياناتك مع شركاء موثوقين لتحسين الخدمات وتوفير عروض مخصصة.',
      en: 'Share your data with trusted partners to improve services and provide personalized offers.',
      he: 'שתף את הנתונים שלך עם שותפים אמינים כדי לשפר שירותים ולספק הצעות מותאמות אישית.'
    },
    cookieConsent: {
      ar: 'موافقة ملفات تعريف الارتباط',
      en: 'Cookie Consent',
      he: 'הסכמת עוגיות'
    },
    cookieConsentDescription: {
      ar: 'السماح باستخدام ملفات تعريف الارتباط لتحسين تجربة المستخدم وتتبع استخدام التطبيق.',
      en: 'Allow the use of cookies to improve user experience and track app usage.',
      he: 'אפשר את השימוש בעוגיות כדי לשפר את חוויית המשתמש ולעקוב אחר השימוש באפליקציה.'
    },
    dataRights: {
      ar: 'حقوق البيانات',
      en: 'Data Rights',
      he: 'זכויות נתונים'
    },
    downloadData: {
      ar: 'تنزيل بياناتي',
      en: 'Download My Data',
      he: 'הורד את הנתונים שלי'
    },
    deleteData: {
      ar: 'حذف بياناتي',
      en: 'Delete My Data',
      he: 'מחק את הנתונים שלי'
    },
    dataRightsNote: {
      ar: 'يمكنك طلب نسخة من بياناتك أو طلب حذفها. قد تستغرق معالجة الطلبات ما يصل إلى 30 يومًا.',
      en: 'You can request a copy of your data or request its deletion. Processing requests may take up to 30 days.',
      he: 'אתה יכול לבקש עותק של הנתונים שלך או לבקש את מחיקתם. עיבוד בקשות עשוי להימשך עד 30 יום.'
    },
    dataRequestTitle: {
      ar: 'طلب البيانات',
      en: 'Data Request',
      he: 'בקשת נתונים'
    },
    dataRequestMessage: {
      ar: 'تم استلام طلبك. سنرسل لك رابطًا لتنزيل بياناتك في غضون 30 يومًا.',
      en: 'Your request has been received. We will send you a link to download your data within 30 days.',
      he: 'בקשתך התקבלה. נשלח לך קישור להורדת הנתונים שלך תוך 30 יום.'
    },
    dataDeletionTitle: {
      ar: 'حذف البيانات',
      en: 'Data Deletion',
      he: 'מחיקת נתונים'
    },
    dataDeletionConfirmation: {
      ar: 'هل أنت متأكد من رغبتك في طلب حذف جميع بياناتك؟ لا يمكن التراجع عن هذا الإجراء.',
      en: 'Are you sure you want to request deletion of all your data? This action cannot be undone.',
      he: 'האם אתה בטוח שברצונך לבקש מחיקה של כל הנתונים שלך? לא ניתן לבטל פעולה זו.'
    },
    requestDeletion: {
      ar: 'طلب الحذف',
      en: 'Request Deletion',
      he: 'בקש מחיקה'
    },
    dataDeletionRequestSent: {
      ar: 'تم استلام طلب حذف البيانات الخاص بك. سنعالج طلبك في غضون 30 يومًا.',
      en: 'Your data deletion request has been received. We will process your request within 30 days.',
      he: 'בקשת מחיקת הנתונים שלך התקבלה. נעבד את בקשתך תוך 30 יום.'
    }
  },

  // Calendar section
  calendar: {
    availableByDefault: {
      ar: 'متاح افتراضيًا',
      en: 'Available by default',
      he: 'זמין כברירת מחדל'
    },
    blockedByDefault: {
      ar: 'محجوب افتراضيًا',
      en: 'Blocked by default',
      he: 'חסום כברירת מחדל'
    },
    blockDates: {
      ar: 'حجب التواريخ',
      en: 'Block Dates',
      he: 'חסום תאריכים'
    },
    setAvailableDates: {
      ar: 'تعيين التواريخ المتاحة',
      en: 'Set Available Dates',
      he: 'הגדר תאריכים זמינים'
    },
    yourListings: {
      ar: 'القوائم الخاصة بك',
      en: 'Your Listings',
      he: 'הרישומים שלך'
    },
    noListingsFound: {
      ar: 'لم يتم العثور على قوائم',
      en: 'No listings found',
      he: 'לא נמצאו רישומים'
    },
    month: {
      ar: 'شهر',
      en: 'Month',
      he: 'חודש'
    },
    list: {
      ar: 'قائمة',
      en: 'List',
      he: 'רשימה'
    },
    upcomingEvents: {
      ar: 'الأحداث القادمة',
      en: 'Upcoming Events',
      he: 'אירועים קרובים'
    },
    allEvents: {
      ar: 'جميع الأحداث',
      en: 'All Events',
      he: 'כל האירועים'
    },
    noEventsFound: {
      ar: 'لم يتم العثور على أحداث',
      en: 'No events found',
      he: 'לא נמצאו אירועים'
    },
    selectDatesToBlock: {
      ar: 'حدد التواريخ لحجبها على التقويم',
      en: 'Select dates to block on the calendar',
      he: 'בחר תאריכים לחסום בלוח השנה'
    },
    selectDatesToMakeAvailable: {
      ar: 'حدد التواريخ لجعلها متاحة على التقويم',
      en: 'Select dates to make available on the calendar',
      he: 'בחר תאריכים להפוך לזמינים בלוח השנה'
    },
    datesSelected: {
      ar: '{count} تاريخ محدد',
      en: '{count} date{count > 1 ? "s" : ""} selected',
      he: '{count} תאריכים נבחרו'
    },
    noDatesSelected: {
      ar: 'لم يتم تحديد تواريخ',
      en: 'No dates selected',
      he: 'לא נבחרו תאריכים'
    },
    more: {
      ar: 'المزيد',
      en: 'more',
      he: 'עוד'
    },
    blockSpecificHours: {
      ar: 'حجب ساعات محددة',
      en: 'Block specific hours',
      he: 'חסום שעות מסוימות'
    },
    setSpecificHoursAvailable: {
      ar: 'تعيين ساعات محددة متاحة',
      en: 'Set specific hours available',
      he: 'הגדר שעות מסוימות כזמינות'
    },
    to: {
      ar: 'إلى',
      en: 'to',
      he: 'עד'
    },
    reasonOptional: {
      ar: 'السبب (اختياري)',
      en: 'Reason (optional)',
      he: 'סיבה (אופציונלי)'
    },
    reasonPlaceholder: {
      ar: 'مثال: استخدام شخصي، صيانة',
      en: 'e.g., Personal use, Maintenance',
      he: 'לדוגמה: שימוש אישי, תחזוקה'
    },
    setAsAvailable: {
      ar: 'تعيين كمتاح',
      en: 'Set as Available',
      he: 'הגדר כזמין'
    },
    availabilitySettings: {
      ar: 'إعدادات التوافر',
      en: 'Availability Settings',
      he: 'הגדרות זמינות'
    },
    chooseAvailabilityMode: {
      ar: 'اختر كيفية عمل توافر القائمة الخاصة بك:',
      en: 'Choose how your listing\'s availability works:',
      he: 'בחר כיצד פועלת הזמינות של הרישום שלך:'
    },
    availableByDefaultDescription: {
      ar: 'القائمة الخاصة بك متاحة في جميع التواريخ ما لم تقم بحجبها. الأفضل للقوائم المتاحة عادة.',
      en: 'Your listing is available on all dates unless you block them. Best for listings that are usually available.',
      he: 'הרישום שלך זמין בכל התאריכים אלא אם כן אתה חוסם אותם. הכי טוב לרישומים שבדרך כלל זמינים.'
    },
    blockedByDefaultDescription: {
      ar: 'القائمة الخاصة بك محجوبة في جميع التواريخ ما لم تقم بتعيينها كمتاحة. الأفضل للقوائم ذات التوافر المحدود.',
      en: 'Your listing is blocked on all dates unless you set them as available. Best for listings with limited availability.',
      he: 'הרישום שלך חסום בכל התאריכים אלא אם כן אתה מגדיר אותם כזמינים. הכי טוב לרישומים עם זמינות מוגבלת.'
    },
    guestNameNotAvailable: {
      ar: 'اسم الضيف غير متوفر',
      en: 'Guest name not available',
      he: 'שם האורח לא זמין'
    },
    guestsCount: {
      ar: '{count} ضيف',
      en: '{count} {count === 1 ? "guest" : "guests"}',
      he: '{count} אורחים'
    },
    guestCountNotAvailable: {
      ar: 'عدد الضيوف غير متوفر',
      en: 'Guest count not available',
      he: 'מספר אורחים לא זמין'
    }
  },
  
  // Listings section
  listings: {
    yourListings: {
      ar: 'القوائم الخاصة بك',
      en: 'Your Listings',
      he: 'הרישומים שלך'
    },
    searchListings: {
      ar: 'البحث في القوائم...',
      en: 'Search listings...',
      he: 'חיפוש רישומים...'
    },
    active: {
      ar: 'نشط',
      en: 'Active',
      he: 'פעיל'
    },
    inactive: {
      ar: 'غير نشط',
      en: 'Inactive',
      he: 'לא פעיל'
    },
    noLocation: {
      ar: 'لا يوجد موقع',
      en: 'No location',
      he: 'אין מיקום'
    },
    beds: {
      ar: '{count} سرير',
      en: '{count} {count === 1 ? "bed" : "beds"}',
      he: '{count} מיטות'
    },
    baths: {
      ar: '{count} حمام',
      en: '{count} {count === 1 ? "bath" : "baths"}',
      he: '{count} חדרי רחצה'
    },
    fits: {
      ar: 'يناسب {count}',
      en: 'Fits {count}',
      he: 'מתאים ל-{count}'
    },
    perNight: {
      ar: 'لليلة',
      en: 'per night',
      he: 'ללילה'
    },
    perHour: {
      ar: 'للساعة',
      en: 'per hour',
      he: 'לשעה'
    },
    rating: {
      ar: 'تقييم',
      en: 'rating',
      he: 'דירוג'
    },
    bookings: {
      ar: 'حجوزات',
      en: 'bookings',
      he: 'הזמנות'
    },
    view: {
      ar: 'عرض',
      en: 'View',
      he: 'צפה'
    },
    edit: {
      ar: 'تعديل',
      en: 'Edit',
      he: 'ערוך'
    },
    activate: {
      ar: 'تنشيط',
      en: 'Activate',
      he: 'הפעל'
    },
    deactivate: {
      ar: 'إلغاء التنشيط',
      en: 'Deactivate',
      he: 'השבת'
    },
    noListingsFound: {
      ar: 'لم يتم العثور على قوائم',
      en: 'No listings found',
      he: 'לא נמצאו רישומים'
    },
    tryAdjustingFilters: {
      ar: 'حاول ضبط المرشحات أو البحث في منطقة مختلفة',
      en: 'Try adjusting your filters or searching in a different area',
      he: 'נסה להתאים את המסננים או לחפש באזור אחר'
    },
    createFirstListing: {
      ar: 'أنشئ قائمتك الأولى للبدء',
      en: 'Create your first listing to get started',
      he: 'צור את הרישום הראשון שלך כדי להתחיל'
    },
    createListing: {
      ar: 'إنشاء قائمة',
      en: 'Create Listing',
      he: 'צור רישום'
    },
    sortAndFilter: {
      ar: 'فرز وتصفية',
      en: 'Sort & Filter',
      he: 'מיון וסינון'
    },
    sortBy: {
      ar: 'ترتيب حسب',
      en: 'Sort By',
      he: 'מיין לפי'
    },
    newestFirst: {
      ar: 'الأحدث أولاً',
      en: 'Newest First',
      he: 'החדש ביותר תחילה'
    },
    oldestFirst: {
      ar: 'الأقدم أولاً',
      en: 'Oldest First',
      he: 'הישן ביותר תחילה'
    },
    priceHighToLow: {
      ar: 'السعر: من الأعلى إلى الأقل',
      en: 'Price: High to Low',
      he: 'מחיר: מהגבוה לנמוך'
    },
    priceLowToHigh: {
      ar: 'السعر: من الأقل إلى الأعلى',
      en: 'Price: Low to High',
      he: 'מחיר: מהנמוך לגבוה'
    },
    highestRated: {
      ar: 'الأعلى تقييماً',
      en: 'Highest Rated',
      he: 'מדורג הכי גבוה'
    },
    listingStatus: {
      ar: 'حالة القائمة',
      en: 'Listing Status',
      he: 'סטטוס רישום'
    },
    activeListings: {
      ar: 'القوائم النشطة',
      en: 'Active Listings',
      he: 'רישומים פעילים'
    },
    inactiveListings: {
      ar: 'القوائم غير النشطة',
      en: 'Inactive Listings',
      he: 'רישומים לא פעילים'
    },
    propertyType: {
      ar: 'نوع العقار',
      en: 'Property Type',
      he: 'סוג הנכס'
    },
    apartments: {
      ar: 'شقق',
      en: 'Apartments',
      he: 'דירות'
    },
    houses: {
      ar: 'منازل',
      en: 'Houses',
      he: 'בתים'
    },
    privateRooms: {
      ar: 'غرف خاصة',
      en: 'Private Rooms',
      he: 'חדרים פרטיים'
    },
    apply: {
      ar: 'تطبيق',
      en: 'Apply',
      he: 'החל'
    },
    categoryResults: {
      ar: 'نتائج الفئة',
      en: 'Category results',
      he: 'תוצאות קטגוריה'
    }
  },
  
  // Menu section
  menu: {
    title: {
      ar: 'القائمة',
      en: 'Menu',
      he: 'תפריט'
    },
    hostStatus: {
      ar: 'مضيف',
      en: 'Host',
      he: 'מארח'
    },
    viewProfile: {
      ar: 'عرض الملف الشخصي',
      en: 'View Profile',
      he: 'צפה בפרופיל'
    },
    hostPerformance: {
      ar: 'أداء المضيف',
      en: 'Host Performance',
      he: 'ביצועי מארח'
    },
    overallRating: {
      ar: 'التقييم العام',
      en: 'Overall Rating',
      he: 'דירוג כללי'
    },
    responseRate: {
      ar: 'معدل الاستجابة',
      en: 'Response Rate',
      he: 'שיעור תגובה'
    },
    acceptanceRate: {
      ar: 'معدل القبول',
      en: 'Acceptance Rate',
      he: 'שיעור קבלה'
    },
    hostingSettings: {
      ar: 'إعدادات الاستضافة',
      en: 'Hosting Settings',
      he: 'הגדרות אירוח'
    },
    calendarSettings: {
      ar: 'إعدادات التقويم',
      en: 'Calendar Settings',
      he: 'הגדרות לוח שנה'
    },
    payoutSettings: {
      ar: 'إعدادات الدفع',
      en: 'Payout Settings',
      he: 'הגדרות תשלום'
    },
    pricingAndFees: {
      ar: 'التسعير والرسوم',
      en: 'Pricing & Fees',
      he: 'תמחור ועמלות'
    },
    instantBooking: {
      ar: 'الحجز الفوري',
      en: 'Instant Booking',
      he: 'הזמנה מיידית'
    },
    autoResponder: {
      ar: 'الرد التلقائي',
      en: 'Auto Responder',
      he: 'מענה אוטומטי'
    },
    accountSettings: {
      ar: 'إعدادات الحساب',
      en: 'Account Settings',
      he: 'הגדרות חשבון'
    },
    personalInformation: {
      ar: 'المعلومات الشخصية',
      en: 'Personal Information',
      he: 'מידע אישי'
    },
    paymentAndPayouts: {
      ar: 'الدفع والمدفوعات',
      en: 'Payment & Payouts',
      he: 'תשלום ותקבולים'
    },
    notifications: {
      ar: 'الإشعارات',
      en: 'Notifications',
      he: 'התראות'
    },
    language: {
      ar: 'اللغة',
      en: 'Language',
      he: 'שפה'
    },
    languageValue: {
      ar: 'العربية',
      en: 'English',
      he: 'עברית'
    },
    support: {
      ar: 'الدعم',
      en: 'Support',
      he: 'תמיכה'
    },
    helpCenter: {
      ar: 'مركز المساعدة',
      en: 'Help Center',
      he: 'מרכז עזרה'
    },
    contactSupport: {
      ar: 'الاتصال بالدعم',
      en: 'Contact Support',
      he: 'צור קשר עם תמיכה'
    },
    hostResources: {
      ar: 'موارد المضيف',
      en: 'Host Resources',
      he: 'משאבי מארח'
    },
    legal: {
      ar: 'قانوني',
      en: 'Legal',
      he: 'משפטי'
    },
    privacyPolicy: {
      ar: 'سياسة الخصوصية',
      en: 'Privacy Policy',
      he: 'מדיניות פרטיות'
    },
    termsOfService: {
      ar: 'شروط الخدمة',
      en: 'Terms of Service',
      he: 'תנאי השירות'
    },
    switchToGuestMode: {
      title: {
        ar: 'التبديل إلى وضع الضيف',
        en: 'Switch to Guest Mode',
        he: 'עבור למצב אורח'
      },
      message: {
        ar: 'هل أنت متأكد أنك تريد التبديل إلى وضع الضيف؟',
        en: 'Are you sure you want to switch to guest mode?',
        he: 'האם אתה בטוח שברצונך לעבור למצב אורח?'
      },
      switch: {
        ar: 'تبديل',
        en: 'Switch',
        he: 'החלף'
      },
      button: {
        ar: 'التبديل إلى وضع الضيف',
        en: 'Switch to Guest Mode',
        he: 'עבור למצב אורח'
      }
    },
    logout: {
      title: {
        ar: 'تسجيل الخروج',
        en: 'Log Out',
        he: 'התנתק'
      },
      message: {
        ar: 'هل أنت متأكد أنك تريد تسجيل الخروج؟',
        en: 'Are you sure you want to log out?',
        he: 'האם אתה בטוח שברצונך להתנתק?'
      },
      confirm: {
        ar: 'تسجيل الخروج',
        en: 'Log Out',
        he: 'התנתק'
      },
      button: {
        ar: 'تسجيل الخروج',
        en: 'Log Out',
        he: 'התנתק'
      }
    },
    version: {
      ar: 'الإصدار',
      en: 'Version',
      he: 'גרסה'
    }
  }
};

// Helper function to get text based on language code
export const getText = (key, languageCode = 'ar', params = {}) => {
  // Split the key by dots to navigate nested objects
  const keys = key.split('.');
  
  // Navigate through the translations object
  let result = translations;
  for (const k of keys) {
    if (result[k] === undefined) {
      console.warn(`Translation key not found: ${key}`);
      return key; // Return the key itself as fallback
    }
    result = result[k];
  }
  
  // Get the text in the requested language or fall back to Arabic
  let text = result[languageCode] || result.ar || key;
  
  // Replace parameters in the text if any
  if (params && Object.keys(params).length > 0) {
    Object.keys(params).forEach(param => {
      text = text.replace(`\${${param}}`, params[param]);
    });
  }
  
  return text;
};

export default translations; 
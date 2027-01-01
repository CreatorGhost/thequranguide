/** Duas from the Quran. Arabic is Indo-Pak text from quran.com. Shared by the website and the app. */

export interface Dua {
  arabic: string;
  translation: string;
  reference: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
  duas: Dua[];
}

export const DUA_CATEGORIES: Category[] = [
  {
    id: "guidance",
    name: "Guidance",
    icon: "M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2z",
    description: "Prayers for divine guidance and steadfastness on the right path",
    duas: [
      {
        arabic: "اِهۡدِنَا الصِّرَاطَ الۡمُسۡتَقِيۡمَ",
        translation: "Guide us to the straight path.",
        reference: "Al-Fatihah 1:6",
      },
      {
        arabic: "رَبَّنَا لَا تُزِغۡ قُلُوۡبَنَا بَعۡدَ اِذۡ هَدَيۡتَنَا وَهَبۡ لَنَا مِنۡ لَّدُنۡكَ رَحۡمَةً ۚ اِنَّكَ اَنۡتَ الۡوَهَّابُ",
        translation: "Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy. Indeed, You are the Bestower.",
        reference: "Aal-E-Imran 3:8",
      },
      {
        arabic: "رَبِّ اشۡرَحۡ لِىۡ صَدۡرِىْ ۙ وَيَسِّرۡ لِىۡۤ اَمۡرِىْ ۙ وَاحۡلُلۡ عُقۡدَةً مِّنۡ لِّسَانِیْ ۙ يَفۡقَهُوۡا قَوۡلِیْ",
        translation: "My Lord, expand for me my chest, ease my task for me, and untie the knot from my tongue that they may understand my speech.",
        reference: "Ta-Ha 20:25-28",
      },
      {
        arabic: "رَبَّنَاۤ اٰتِنَا مِنۡ لَّدُنۡكَ رَحۡمَةً وَّهَيِّئۡ لَـنَا مِنۡ اَمۡرِنَا رَشَدًا",
        translation: "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.",
        reference: "Al-Kahf 18:10",
      },
    ],
  },
  {
    id: "protection",
    name: "Protection",
    icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    description: "Seeking Allah's protection from harm, evil, and trials",
    duas: [
      {
        arabic: "رَبَّنَا لَا تُؤَاخِذۡنَاۤ اِنۡ نَّسِيۡنَاۤ اَوۡ اَخۡطَاۡنَا ۚ رَبَّنَا وَلَا تَحۡمِلۡ عَلَيۡنَاۤ اِصۡرًا كَمَا حَمَلۡتَهٗ عَلَى الَّذِيۡنَ مِنۡ قَبۡلِنَا",
        translation: "Our Lord, do not impose blame upon us if we have forgotten or erred. Our Lord, and lay not upon us a burden like that which You laid upon those before us.",
        reference: "Al-Baqarah 2:286",
      },
      {
        arabic: "رَبَّنَا وَلَا تُحَمِّلۡنَا مَا لَا طَاقَةَ لَنَا بِهٖ ۚ وَاعۡفُ عَنَّا وَاغۡفِرۡ لَنَا وَارۡحَمۡنَا اَنۡتَ مَوۡلٰٮنَا فَانۡصُرۡنَا عَلَى الۡقَوۡمِ الۡكٰفِرِيۡنَ",
        translation: "Our Lord, and burden us not with that which we have no ability to bear. Pardon us, forgive us, and have mercy upon us. You are our protector, so give us victory over the disbelieving people.",
        reference: "Al-Baqarah 2:286",
      },
      {
        arabic: "رَبَّنَا لَا تَجۡعَلۡنَا فِتۡنَةً لِّـلۡقَوۡمِ الظّٰلِمِيۡنَۙ وَنَجِّنَا بِرَحۡمَتِكَ مِنَ الۡقَوۡمِ الۡكٰفِرِيۡنَ",
        translation: "Our Lord, make us not a trial for the wrongdoing people, and save us by Your mercy from the disbelieving people.",
        reference: "Yunus 10:85-86",
      },
    ],
  },
  {
    id: "forgiveness",
    name: "Forgiveness",
    icon: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
    description: "Seeking Allah's forgiveness and mercy for our sins",
    duas: [
      {
        arabic: "رَبَّنَا ظَلَمۡنَاۤ اَنۡفُسَنَا وَاِنۡ لَّمۡ تَغۡفِرۡ لَـنَا وَتَرۡحَمۡنَا لَـنَكُوۡنَنَّ مِنَ الۡخٰسِرِيۡنَ",
        translation: "Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.",
        reference: "Al-A'raf 7:23",
      },
      {
        arabic: "رَبِّ اِنِّىۡ ظَلَمۡتُ نَفۡسِىۡ فَاغۡفِرۡ لِىۡ",
        translation: "My Lord, indeed I have wronged myself, so forgive me.",
        reference: "Al-Qasas 28:16",
      },
      {
        arabic: "رَبَّنَا اغۡفِرۡ لَنَا ذُنُوۡبَنَا وَاِسۡرَافَنَا فِىۡۤ اَمۡرِنَا وَ ثَبِّتۡ اَقۡدَامَنَا وَانۡصُرۡنَا عَلَى الۡقَوۡمِ الۡكٰفِرِيۡنَ",
        translation: "Our Lord, forgive us our sins and the excess committed in our affairs and plant firmly our feet and give us victory over the disbelieving people.",
        reference: "Aal-E-Imran 3:147",
      },
      {
        arabic: "رَبَّنَا اغۡفِرۡ لِىۡ وَلـِوَالِدَىَّ وَلِلۡمُؤۡمِنِيۡنَ يَوۡمَ يَقُوۡمُ الۡحِسَابُ",
        translation: "Our Lord, forgive me and my parents and the believers the Day the account is established.",
        reference: "Ibrahim 14:41",
      },
    ],
  },
  {
    id: "patience",
    name: "Patience",
    icon: "M12 8v4l3 3M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0z",
    description: "Prayers for patience, perseverance, and endurance through hardship",
    duas: [
      {
        arabic: "رَبَّنَآ اَفۡرِغۡ عَلَيۡنَا صَبۡرًا وَّثَبِّتۡ اَقۡدَامَنَا وَانۡصُرۡنَا عَلَى الۡقَوۡمِ الۡکٰفِرِيۡنَ",
        translation: "Our Lord, pour upon us patience and plant firmly our feet and give us victory over the disbelieving people.",
        reference: "Al-Baqarah 2:250",
      },
      {
        arabic: "رَبَّنَاۤ اَفۡرِغۡ عَلَيۡنَا صَبۡرًا وَّتَوَفَّنَا مُسۡلِمِيۡنَ",
        translation: "Our Lord, pour upon us patience and let us die as Muslims.",
        reference: "Al-A'raf 7:126",
      },
      {
        arabic: "حَسۡبُنَا اللّٰهُ وَنِعۡمَ الۡوَكِيۡلُ",
        translation: "Sufficient for us is Allah, and He is the best Disposer of affairs.",
        reference: "Aal-E-Imran 3:173",
      },
    ],
  },
  {
    id: "gratitude",
    name: "Gratitude",
    icon: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M9 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
    description: "Expressing gratitude and thankfulness to Allah for His blessings",
    duas: [
      {
        arabic: "رَبِّ اَوۡزِعۡنِىۡۤ اَنۡ اَشۡكُرَ نِعۡمَتَكَ الَّتِىۡۤ اَنۡعَمۡتَ عَلَىَّ وَعَلٰى وَالِدَىَّ وَاَنۡ اَعۡمَلَ صَالِحًـا تَرۡضٰٮهُ وَاَدۡخِلۡنِىۡ بِرَحۡمَتِكَ فِىۡ عِبَادِكَ الصّٰلِحِيۡنَ",
        translation: "My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents and to do righteousness of which You approve. And admit me by Your mercy into the ranks of Your righteous servants.",
        reference: "An-Naml 27:19",
      },
      {
        arabic: "الۡحَمۡدُ لِلّٰهِ الَّذِىۡ هَدٰٮنَا لِهٰذَا وَمَا كُنَّا لِنَهۡتَدِىَ لَوۡلَاۤ اَنۡ هَدٰٮنَا اللّٰهُ",
        translation: "Praise to Allah, who has guided us to this; and we would never have been guided if Allah had not guided us.",
        reference: "Al-A'raf 7:43",
      },
      {
        arabic: "رَبِّ اَوۡزِعۡنِىۡۤ اَنۡ اَشۡكُرَ نِعۡمَتَكَ الَّتِىۡۤ اَنۡعَمۡتَ عَلَىَّ وَعَلٰى وَالِدَىَّ وَاَنۡ اَعۡمَلَ صَالِحًا تَرۡضٰٮهُ وَاَصۡلِحۡ لِىۡ فِىۡ ذُرِّيَّتِىۡ ؕۚ اِنِّىۡ تُبۡتُ اِلَيۡكَ وَاِنِّىۡ مِنَ الۡمُسۡلِمِيۡنَ",
        translation: "My Lord, enable me to be grateful for Your favor which You bestowed upon me and upon my parents and to work righteousness of which You will approve and make righteous for me my offspring. Indeed, I have repented to You, and indeed, I am of the Muslims.",
        reference: "Al-Ahqaf 46:15",
      },
    ],
  },
  {
    id: "health",
    name: "Health",
    icon: "M22 12h-4l-3 9L9 3l-3 9H2",
    description: "Prayers for healing, health, and relief from affliction",
    duas: [
      {
        arabic: "اَنِّىۡ مَسَّنِىَ الضُّرُّ وَاَنۡتَ اَرۡحَمُ الرّٰحِمِيۡنَ",
        translation: "Indeed, adversity has touched me, and You are the Most Merciful of the merciful.",
        reference: "Al-Anbiya 21:83",
      },
      {
        arabic: "لَّاۤ اِلٰهَ اِلَّاۤ اَنۡتَ سُبۡحٰنَكَ ۖ  اِنِّىۡ كُنۡتُ مِنَ الظّٰلِمِيۡنَ",
        translation: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
        reference: "Al-Anbiya 21:87",
      },
      {
        arabic: "وَاِذَا مَرِضۡتُ فَهُوَ يَشۡفِيۡنِ",
        translation: "And when I am ill, it is He who cures me.",
        reference: "Ash-Shu'ara 26:80",
      },
    ],
  },
  {
    id: "family",
    name: "Family",
    icon: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9zM9 22V12h6v10",
    description: "Prayers for family, children, and righteous offspring",
    duas: [
      {
        arabic: "رَبَّنَا هَبۡ لَـنَا مِنۡ اَزۡوَاجِنَا وَذُرِّيّٰتِنَا قُرَّةَ اَعۡيُنٍ وَّاجۡعَلۡنَا لِلۡمُتَّقِيۡنَ اِمَامًا",
        translation: "Our Lord, grant us from among our wives and offspring comfort to our eyes and make us an example for the righteous.",
        reference: "Al-Furqan 25:74",
      },
      {
        arabic: "رَبِّ هَبۡ لِىۡ مِنۡ لَّدُنۡكَ ذُرِّيَّةً طَيِّبَةً ۚ اِنَّكَ سَمِيۡعُ الدُّعَآءِ",
        translation: "My Lord, grant me from Yourself a good offspring. Indeed, You are the Hearer of supplication.",
        reference: "Aal-E-Imran 3:38",
      },
      {
        arabic: "رَبِّ اجۡعَلۡنِىۡ مُقِيۡمَ الصَّلٰوةِ وَمِنۡ ذُرِّيَّتِىۡ ۖ  رَبَّنَا وَتَقَبَّلۡ دُعَآءِ",
        translation: "My Lord, make me an establisher of prayer, and from my descendants. Our Lord, and accept my supplication.",
        reference: "Ibrahim 14:40",
      },
    ],
  },
  {
    id: "success",
    name: "Success",
    icon: "M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4L12 14.01l-3-3",
    description: "Prayers for success in this life and the Hereafter",
    duas: [
      {
        arabic: "رَبَّنَآ اٰتِنَا فِى الدُّنۡيَا حَسَنَةً وَّفِى الۡاٰخِرَةِ حَسَنَةً وَّ قِنَا عَذَابَ النَّارِ",
        translation: "Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.",
        reference: "Al-Baqarah 2:201",
      },
      {
        arabic: "رَّبِّ زِدۡنِىۡ عِلۡمًا",
        translation: "My Lord, increase me in knowledge.",
        reference: "Ta-Ha 20:114",
      },
      {
        arabic: "رَبَّنَاۤ اَ تۡمِمۡ لَـنَا نُوۡرَنَا وَاغۡفِرۡ لَـنَا ۚ اِنَّكَ عَلٰى كُلِّ شَىۡءٍ قَدِيۡرٌ",
        translation: "Our Lord, perfect for us our light and forgive us. Indeed, You are over all things competent.",
        reference: "At-Tahrim 66:8",
      },
      {
        arabic: "رَبَّنَا تَقَبَّلۡ مِنَّا ؕ اِنَّكَ اَنۡتَ السَّمِيۡعُ الۡعَلِيۡمُ",
        translation: "Our Lord, accept this from us. Indeed You are the Hearing, the Knowing.",
        reference: "Al-Baqarah 2:127",
      },
    ],
  },
];

import type { Article } from "../article";

/**
 * Påhittade exempelartiklar för prototypen. Händelserna, siffrorna och personerna finns inte på riktigt.
 *
 * Koranverserna och haditherna är riktiga men fritt översatta. En kunnig person i föreningen ska granska dem, och
 * artikeln om kvinnans ställning, innan något liknande publiceras.
 */
export const ARTICLES: readonly Article[] = [
  {
    id: "insamling-bonesalen",
    language: "sv",
    category: "fundraising",
    title: "Tillsammans rustar vi upp bönesalen",
    lead: "Mattorna är slitna, ventilationen är gammal och på fredagar räcker platserna inte till. Nu startar vi en insamling för att ge bönesalen nytt liv.",
    author: "Cemal Provsson",
    date: "2026-12-20",
    motif: "arches",
    body: [
      {
        type: "text",
        text: "Varje fredag fylls bönesalen till sista plats. Några ber i korridoren, andra väntar utanför. Det är ett fint problem att ha, men det är också ett tecken på att lokalen behöver växa med oss.",
      },
      {
        type: "text",
        text: "Styrelsen har gått igenom lokalen tillsammans med en hantverkare. Slutsatsen är att det går att få plats med fler, och få bättre luft, utan att flytta.",
      },
      { type: "heading", text: "Det här ska pengarna gå till" },
      {
        type: "list",
        items: [
          "Nya mattor i hela bönesalen, med tydliga rader.",
          "Ventilation som klarar en full sal.",
          "En ramp vid entrén, så att alla kommer in på samma villkor.",
          "Bättre ljud i kvinnornas del av salen.",
        ],
      },
      { type: "image", motif: "mosque", caption: "En moské i kvällsljus. Illustration." },
      { type: "heading", text: "Varje bidrag räknas" },
      {
        type: "text",
        text: "Målet är 250 000 kronor. Vi börjar med ventilationen så snart hälften är insamlat och tar resten i tur och ordning. Varje månad berättar vi här på sidan hur mycket som har kommit in och vad det har använts till.",
      },
      {
        type: "quote",
        text: "Den som bygger en moské för Guds skull, för honom bygger Gud något liknande i paradiset.",
        source: "Hadith, återgiven av al-Bukhari och Muslim",
      },
      { type: "heading", text: "Så kan du hjälpa till" },
      {
        type: "text",
        text: "Du kan ge en gåva med Swish eller Bankgiro. Den som hellre hjälper till med händerna är minst lika välkommen: under två helger i vår behöver vi folk som kan bära, måla och laga mat.",
      },
    ],
  },
  {
    id: "diplom-till-24-elever",
    language: "sv",
    category: "education",
    title: "24 barn och unga fick sina diplom",
    lead: "Efter ett år av övning har Koranskolans elever läst klart sin första lärobok i arabiska. I söndags firade vi dem med diplom, tårta och många stolta föräldrar.",
    author: "Leila Provkvist",
    date: "2026-12-16",
    motif: "diploma",
    body: [
      {
        type: "text",
        text: "Det var tyst i stora salen när den första eleven gick fram och läste högt. Sedan kom applåderna. En efter en fick 24 barn och unga visa vad de har lärt sig, från de första bokstäverna till hela meningar.",
      },
      { type: "heading", text: "Ett år, en bok" },
      {
        type: "text",
        text: "Eleverna har träffats varje söndag. De yngsta började med att känna igen bokstäverna, och de äldre har tränat på uttal och flyt. Alla har läst samma bok, men i sin egen takt.",
      },
      {
        type: "quote",
        text: "I början tyckte jag att alla bokstäver såg likadana ut. Nu läser jag för min lillasyster.",
        source: "Elev, 10 år",
      },
      { type: "image", motif: "book", caption: "Läroboken som eleverna har arbetat med under året. Illustration." },
      { type: "heading", text: "Mer än läsning" },
      {
        type: "text",
        text: "Lärarna berättar att det händer något mer än att barnen lär sig läsa. De hjälper varandra, vågar prata inför en grupp och får vänner i andra skolor och åldrar.",
      },
      {
        type: "list",
        items: [
          "24 elever fick diplom.",
          "Den yngsta är 7 år och den äldsta 15.",
          "Sex äldre elever har hjälpt till som läxledare.",
        ],
      },
      { type: "heading", text: "Nästa grupp börjar i januari" },
      {
        type: "text",
        text: "Nya elever är välkomna efter årsskiftet. Inga förkunskaper behövs. Kontakta oss om du vill anmäla ditt barn eller själv vill hjälpa till som ledare.",
      },
    ],
  },
  {
    id: "kunskap",
    language: "ar",
    category: "faith",
    title: "أهمية طلب العلم",
    lead: "بدأ الوحي بكلمة «اقرأ». فماذا يعني طلب العلم في حياتنا اليومية، للصغار والكبار؟",
    author: "Samir Testdahl",
    date: "2026-12-11",
    motif: "lanterns",
    body: [
      {
        type: "text",
        text: "العلم في الإسلام ليس حكراً على العلماء. إنه طريق مفتوح لكل إنسان، يبدأ بسؤال صغير ويستمر مدى الحياة.",
      },
      {
        type: "quote",
        text: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ",
        source: "سورة العلق، الآية 1",
      },
      { type: "heading", text: "العلم واجب على الجميع" },
      {
        type: "text",
        text: "ورد في الحديث أن طلب العلم فريضة على كل مسلم، ويشمل ذلك الرجال والنساء. ويدخل فيه علم الدين وكل علم نافع يخدم الناس.",
      },
      {
        type: "quote",
        text: "طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ",
        source: "رواه ابن ماجه",
      },
      { type: "image", motif: "book", caption: "كتاب مفتوح. رسم توضيحي." },
      { type: "heading", text: "كيف نبدأ؟" },
      {
        type: "list",
        items: [
          "خصّص عشر دقائق للقراءة كل يوم.",
          "اقرأ مع أطفالك وتحدّث معهم عمّا قرأتم.",
          "انضم إلى حلقة دراسية في المسجد.",
        ],
      },
      { type: "text", text: "القليل الدائم خير من الكثير المنقطع. وباب المسجد مفتوح لكل من يريد أن يتعلّم." },
    ],
  },
  {
    id: "vi-svarar-pa-kritiken",
    language: "sv",
    category: "answers",
    title: "Ni har frågat och vi svarar",
    lead: "Under hösten har grannar och besökare hört av sig med kritik. Den tar vi på allvar. Här berättar vi vad som har varit fel, vad vi har ändrat och vad vi fortfarande arbetar med.",
    author: "Styrelsen (exempel)",
    date: "2026-12-04",
    motif: "dialogue",
    body: [
      {
        type: "text",
        text: "En moské är en del av sin stadsdel. När något vi gör påverkar andra vill vi veta det, och vi vill svara öppet. Tre frågor har kommit upp flera gånger.",
      },
      { type: "heading", text: "”Det går inte att parkera på fredagar”" },
      {
        type: "text",
        text: "Det stämmer, och vi borde ha löst det tidigare. Under fredagsbönen har bilar stått framför infarter och på gångbanan. Nu står två parkeringsvärdar ute varje fredag, och vi uppmanar alla som kan att gå, cykla eller samåka.",
      },
      { type: "heading", text: "”Det är högljutt sent på kvällen”" },
      {
        type: "text",
        text: "Under ramadan slutar kvällsbönen sent, och samtalen fortsätter ofta utanför dörren. Vi ber nu alla att gå in eller hem direkt efter bönen, och vi håller dörrar och fönster stängda efter klockan 21.",
      },
      { type: "image", motif: "lanterns", caption: "Under ramadan är moskén öppen även på kvällen. Illustration." },
      { type: "heading", text: "”Vi vet inte vad ni gör där inne”" },
      {
        type: "text",
        text: "Det är vårt ansvar att berätta. Därför finns hela veckoschemat på hemsidan, och vi planerar öppet hus två gånger om året. Du behöver inte vara muslim för att komma på besök.",
      },
      {
        type: "quote",
        text: "Vi blir en bättre granne av att lyssna. Fortsätt höra av er.",
        source: "Styrelsen",
      },
      { type: "heading", text: "Det här gör vi nu" },
      {
        type: "list",
        items: [
          "Parkeringsvärdar vid varje fredagsbön.",
          "En kontaktperson för grannar, med telefonnummer på hemsidan.",
          "Uppföljning med de närmaste grannarna i mars.",
        ],
      },
    ],
  },
  {
    id: "kvinnans-stallning",
    language: "sv",
    category: "faith",
    title: "Kvinnans ställning i islam",
    lead: "Få ämnen väcker så många frågor. Vad säger källorna, vilka kvinnor har format historien och vad är egentligen tradition snarare än religion?",
    author: "Dina Testdotter",
    date: "2026-11-27",
    motif: "book",
    body: [
      {
        type: "text",
        text: "När man talar om kvinnor i islam blandas ofta tre saker ihop: vad Koranen och haditherna säger, hur lärda har tolkat dem och hur människor lever i olika länder. Den här texten är en kort början, inte ett slutgiltigt svar.",
      },
      { type: "heading", text: "Lika värde inför Gud" },
      {
        type: "text",
        text: "Koranen vänder sig till både män och kvinnor. Människans värde avgörs av hennes tro och handlingar, inte av hennes kön.",
      },
      {
        type: "quote",
        text: "Den som handlar rätt, man eller kvinna, och är troende, ska Vi ge ett gott liv.",
        source: "Koranen 16:97, fritt översatt",
      },
      { type: "heading", text: "Rätt till egendom och kunskap" },
      {
        type: "text",
        text: "Koranen ger kvinnor rätt att ärva (4:7), och en kvinnas egendom är hennes egen även när hon är gift. Att söka kunskap beskrivs som en plikt för varje muslim, både kvinnor och män.",
      },
      { type: "image", motif: "lanterns", caption: "Lyktor, en vanlig bild för kunskap. Illustration." },
      { type: "heading", text: "Kvinnor som formade historien" },
      {
        type: "list",
        items: [
          "Khadija var en framgångsrik handelskvinna, gift med Profeten Muhammed och den första som trodde på hans budskap.",
          "Aisha var en av de främsta lärda i den första generationen, och många hadither är återgivna av henne.",
          "Fatima al-Fihri grundade enligt traditionen moskén al-Qarawiyyin i Fès på 800-talet, som blev ett berömt lärosäte.",
        ],
      },
      { type: "heading", text: "Tradition eller religion?" },
      {
        type: "text",
        text: "Kvinnor har i olika tider och länder nekats utbildning, arv eller rätten att välja vem de gifter sig med. Det försvaras ibland med religion, men många lärda menar att det strider mot den. I andra frågor, som arvets fördelning och rollerna i familjen, skiljer sig tolkningarna åt mellan muslimer.",
      },
      {
        type: "quote",
        text: "Den bäste av er är den som är bäst mot sin familj.",
        source: "Hadith, återgiven av at-Tirmidhi",
      },
      { type: "heading", text: "Fortsätt samtalet" },
      {
        type: "text",
        text: "Studiecirkeln på torsdagar tar gärna upp frågor som den här. Kom med dina egna, även de svåra.",
      },
    ],
  },
];

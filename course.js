/* Lesinhoud. Per woord: nl, emoji, es, fr, it, ar, ar (uitspraak), ja, ja (uitspraak).
   Per zin: nl, es, fr, it, ar, ar (uitspraak), ja, ja (uitspraak).
   Japanse en Arabische zinnen zijn met spaties in stukjes geknipt; de uitspraak heeft precies evenveel stukjes. */
(function () {
  'use strict';
  var LANGS = {
    es: { name: 'Spaans', flag: '🇪🇸', tts: 'es-ES', hello: '¡Hola!' },
    fr: { name: 'Frans', flag: '🇫🇷', tts: 'fr-FR', hello: 'Salut !' },
    it: { name: 'Italiaans', flag: '🇮🇹', tts: 'it-IT', hello: 'Ciao!' },
    ar: { name: 'Arabisch', flag: '🇸🇦', tts: 'ar-SA', hello: 'مرحبا', rtl: true, roman: true },
    ja: { name: 'Japans', flag: '🇯🇵', tts: 'ja-JP', hello: 'こんにちは', roman: true, nospace: true }
  };
  var ORDER = ['es', 'fr', 'it', 'ar', 'ja'];
  var COL = { es: [2], fr: [3], it: [4], ar: [5, 6], ja: [7, 8] };
  var SCOL = { es: [1], fr: [2], it: [3], ar: [4, 5], ja: [6, 7] };

  var RAW = [
    { t: 'Begroeten', e: '👋', w: [
      ['hallo', '👋', 'hola', 'salut', 'ciao', 'مرحبا', 'marhaban', 'こんにちは', 'konnichiwa'],
      ['doei', '🚶', 'adiós', 'au revoir', 'arrivederci', 'مع السلامة', "ma'a salama", 'さようなら', 'sayounara'],
      ['goedemorgen', '🌅', 'buenos días', 'bonjour', 'buongiorno', 'صباح الخير', 'sabah al-khayr', 'おはよう', 'ohayou'],
      ['goedenacht', '🌙', 'buenas noches', 'bonne nuit', 'buonanotte', 'تصبح على خير', "tusbih 'ala khayr", 'おやすみ', 'oyasumi'],
      ['dank je', '🙏', 'gracias', 'merci', 'grazie', 'شكرا', 'shukran', 'ありがとう', 'arigatou'],
      ['alsjeblieft', '🥺', 'por favor', "s'il te plaît", 'per favore', 'من فضلك', 'min fadlak', 'おねがいします', 'onegaishimasu'],
      ['ja', '👍', 'sí', 'oui', 'sì', 'نعم', "na'am", 'はい', 'hai'],
      ['nee', '👎', 'no', 'non', 'no', 'لا', 'la', 'いいえ', 'iie'],
      ['sorry', '😅', 'perdón', 'pardon', 'scusa', 'آسف', 'asif', 'ごめんなさい', 'gomennasai'],
      ['graag gedaan', '😊', 'de nada', 'de rien', 'prego', 'عفوا', "'afwan", 'どういたしまして', 'douitashimashite']
    ], s: [
      ['Ja, alsjeblieft.', 'Sí, por favor.', "Oui, s'il te plaît.", 'Sì, per favore.', 'نعم، من فضلك.', "na'am, min fadlak.", 'はい、 おねがいします。', 'hai, onegaishimasu.'],
      ['Nee, dank je.', 'No, gracias.', 'Non, merci.', 'No, grazie.', 'لا، شكرا.', 'la, shukran.', 'いいえ、 けっこう です。', 'iie, kekkou desu.'],
      ['Dank je, doei!', 'Gracias, ¡adiós!', 'Merci, au revoir !', 'Grazie, arrivederci!', 'شكرا، مع السلامة!', "shukran, ma'a salama!", 'ありがとう、 さようなら!', 'arigatou, sayounara!'],
      ['Graag gedaan, doei.', 'De nada, adiós.', 'De rien, au revoir.', 'Prego, arrivederci.', 'عفوا، مع السلامة.', "'afwan, ma'a salama.", 'どういたしまして、 さようなら。', 'douitashimashite, sayounara.']
    ] },
    { t: 'Over jezelf', e: '🙋', w: [
      ['ik', '🙋', 'yo', 'je', 'io', 'أنا', 'ana', 'わたし', 'watashi'],
      ['jij', '👉', 'tú', 'tu', 'tu', 'أنت', 'anta', 'あなた', 'anata'],
      ['hij', '👨', 'él', 'il', 'lui', 'هو', 'huwa', 'かれ', 'kare'],
      ['zij', '👩', 'ella', 'elle', 'lei', 'هي', 'hiya', 'かのじょ', 'kanojo'],
      ['de naam', '🏷️', 'el nombre', 'le nom', 'il nome', 'اسم', 'ism', 'なまえ', 'namae'],
      ['goed', '👌', 'bien', 'bien', 'bene', 'جيد', 'jayyid', 'いい', 'ii'],
      ['de vriend', '🤝', 'el amigo', "l'ami", "l'amico", 'صديق', 'sadiq', 'ともだち', 'tomodachi'],
      ['Nederland', '🇳🇱', 'Holanda', 'les Pays-Bas', 'i Paesi Bassi', 'هولندا', 'hulanda', 'オランダ', 'oranda'],
      ['de leraar', '🧑‍🏫', 'el profesor', 'le professeur', "l'insegnante", 'معلم', "mu'allim", 'せんせい', 'sensei'],
      ['hoe gaat het?', '❓', '¿cómo estás?', 'ça va ?', 'come stai?', 'كيف حالك؟', 'kayfa haluk', 'おげんきですか', 'ogenki desu ka']
    ], s: [
      ['Ik heet Ana.', 'Me llamo Ana.', "Je m'appelle Ana.", 'Mi chiamo Ana.', 'اسمي آنا.', 'ismi ana.', 'わたし は アナ です。', 'watashi wa ana desu.'],
      ['Hoe gaat het?', '¿Cómo estás?', 'Comment ça va ?', 'Come stai?', 'كيف حالك؟', 'kayfa haluk?', 'おげんき です か?', 'ogenki desu ka?'],
      ['Hij is mijn vriend.', 'Él es mi amigo.', 'Il est mon ami.', 'Lui è il mio amico.', 'هو صديقي.', 'huwa sadiqi.', 'かれ は ともだち です。', 'kare wa tomodachi desu.'],
      ['Ik kom uit Nederland.', 'Soy de Holanda.', 'Je viens des Pays-Bas.', 'Vengo dai Paesi Bassi.', 'أنا من هولندا.', 'ana min hulanda.', 'オランダ から きました。', 'oranda kara kimashita.'],
      ['Goed, en met jou?', 'Bien, ¿y tú?', 'Bien, et toi ?', 'Bene, e tu?', 'بخير، وأنت؟', 'bikhayr, wa-anta?', 'げんき です、 あなた は?', 'genki desu, anata wa?']
    ] },
    { t: 'Eten en drinken', e: '🍞', w: [
      ['het water', '💧', 'el agua', "l'eau", "l'acqua", 'ماء', "ma'", 'みず', 'mizu'],
      ['de koffie', '☕', 'el café', 'le café', 'il caffè', 'قهوة', 'qahwa', 'コーヒー', 'koohii'],
      ['de thee', '🍵', 'el té', 'le thé', 'il tè', 'شاي', 'shay', 'おちゃ', 'ocha'],
      ['het brood', '🍞', 'el pan', 'le pain', 'il pane', 'خبز', 'khubz', 'パン', 'pan'],
      ['de kaas', '🧀', 'el queso', 'le fromage', 'il formaggio', 'جبن', 'jubn', 'チーズ', 'chiizu'],
      ['de appel', '🍎', 'la manzana', 'la pomme', 'la mela', 'تفاحة', 'tuffaha', 'りんご', 'ringo'],
      ['de melk', '🥛', 'la leche', 'le lait', 'il latte', 'حليب', 'halib', 'ぎゅうにゅう', 'gyuunyuu'],
      ['de rijst', '🍚', 'el arroz', 'le riz', 'il riso', 'أرز', 'aruzz', 'ごはん', 'gohan'],
      ['de vis', '🐟', 'el pescado', 'le poisson', 'il pesce', 'سمك', 'samak', 'さかな', 'sakana'],
      ['de rekening', '🧾', 'la cuenta', "l'addition", 'il conto', 'الحساب', 'al-hisab', 'おかいけい', 'okaikei']
    ], s: [
      ['Ik wil graag een koffie.', 'Quiero un café.', 'Je voudrais un café.', 'Vorrei un caffè.', 'أريد قهوة.', 'urid qahwa.', 'コーヒー を ください。', 'koohii o kudasai.'],
      ['Water, alsjeblieft.', 'Agua, por favor.', "De l'eau, s'il vous plaît.", 'Acqua, per favore.', 'ماء من فضلك.', "ma' min fadlak.", 'みず を ください。', 'mizu o kudasai.'],
      ['Ik wil graag brood en kaas.', 'Quiero pan y queso.', 'Je voudrais du pain et du fromage.', 'Vorrei pane e formaggio.', 'أريد خبزا وجبنا.', 'urid khubzan wa-jubnan.', 'パン と チーズ を ください。', 'pan to chiizu o kudasai.'],
      ['De rekening, alsjeblieft.', 'La cuenta, por favor.', "L'addition, s'il vous plaît.", 'Il conto, per favore.', 'الحساب من فضلك.', 'al-hisab min fadlak.', 'おかいけい を おねがいします。', 'okaikei o onegaishimasu.'],
      ['Ik drink thee.', 'Bebo té.', 'Je bois du thé.', 'Bevo il tè.', 'أشرب الشاي.', 'ashrab ash-shay.', 'わたし は おちゃ を のみます。', 'watashi wa ocha o nomimasu.']
    ] },
    { t: 'Getallen', e: '🔢', w: [
      ['één', '1️⃣', 'uno', 'un', 'uno', 'واحد', 'wahid', 'いち', 'ichi'],
      ['twee', '2️⃣', 'dos', 'deux', 'due', 'اثنان', 'ithnan', 'に', 'ni'],
      ['drie', '3️⃣', 'tres', 'trois', 'tre', 'ثلاثة', 'thalatha', 'さん', 'san'],
      ['vier', '4️⃣', 'cuatro', 'quatre', 'quattro', 'أربعة', "arba'a", 'よん', 'yon'],
      ['vijf', '5️⃣', 'cinco', 'cinq', 'cinque', 'خمسة', 'khamsa', 'ご', 'go'],
      ['zes', '6️⃣', 'seis', 'six', 'sei', 'ستة', 'sitta', 'ろく', 'roku'],
      ['zeven', '7️⃣', 'siete', 'sept', 'sette', 'سبعة', "sab'a", 'なな', 'nana'],
      ['acht', '8️⃣', 'ocho', 'huit', 'otto', 'ثمانية', 'thamaniya', 'はち', 'hachi'],
      ['negen', '9️⃣', 'nueve', 'neuf', 'nove', 'تسعة', "tis'a", 'きゅう', 'kyuu'],
      ['tien', '🔟', 'diez', 'dix', 'dieci', 'عشرة', "'ashara", 'じゅう', 'juu']
    ], s: [
      ['Twee koffie, alsjeblieft.', 'Dos cafés, por favor.', "Deux cafés, s'il vous plaît.", 'Due caffè, per favore.', 'قهوتان من فضلك.', 'qahwatan min fadlak.', 'コーヒー を ふたつ ください。', 'koohii o futatsu kudasai.'],
      ['Eén, twee, drie!', '¡Uno, dos, tres!', 'Un, deux, trois !', 'Uno, due, tre!', 'واحد، اثنان، ثلاثة!', 'wahid, ithnan, thalatha!', 'いち、 に、 さん!', 'ichi, ni, san!'],
      ['Ik wil graag drie appels.', 'Quiero tres manzanas.', 'Je voudrais trois pommes.', 'Vorrei tre mele.', 'أريد ثلاث تفاحات.', 'urid thalath tuffahat.', 'りんご を みっつ ください。', 'ringo o mittsu kudasai.'],
      ['Het kost vijf euro.', 'Cuesta cinco euros.', 'Ça coûte cinq euros.', 'Costa cinque euro.', 'السعر خمسة يورو.', "as-si'r khamsa yuro.", 'ご ユーロ です。', 'go yuuro desu.']
    ] },
    { t: 'Familie en dieren', e: '🏡', w: [
      ['de moeder', '👩', 'la madre', 'la mère', 'la madre', 'أم', 'umm', 'おかあさん', 'okaasan'],
      ['de vader', '👨', 'el padre', 'le père', 'il padre', 'أب', 'ab', 'おとうさん', 'otousan'],
      ['de broer', '👦', 'el hermano', 'le frère', 'il fratello', 'أخ', 'akh', 'おにいさん', 'oniisan'],
      ['de zus', '👧', 'la hermana', 'la sœur', 'la sorella', 'أخت', 'ukht', 'おねえさん', 'oneesan'],
      ['het kind', '🧒', 'el niño', "l'enfant", 'il bambino', 'طفل', 'tifl', 'こども', 'kodomo'],
      ['de familie', '👨‍👩‍👧', 'la familia', 'la famille', 'la famiglia', 'عائلة', "'a'ila", 'かぞく', 'kazoku'],
      ['de hond', '🐶', 'el perro', 'le chien', 'il cane', 'كلب', 'kalb', 'いぬ', 'inu'],
      ['de kat', '🐱', 'el gato', 'le chat', 'il gatto', 'قطة', 'qitta', 'ねこ', 'neko'],
      ['de vogel', '🐦', 'el pájaro', "l'oiseau", "l'uccello", 'طائر', "ta'ir", 'とり', 'tori'],
      ['het paard', '🐴', 'el caballo', 'le cheval', 'il cavallo', 'حصان', 'hisan', 'うま', 'uma']
    ], s: [
      ['Ik heb een kat.', 'Tengo un gato.', "J'ai un chat.", 'Ho un gatto.', 'عندي قطة.', "'indi qitta.", 'ねこ が います。', 'neko ga imasu.'],
      ['Dit is mijn moeder.', 'Esta es mi madre.', "C'est ma mère.", 'Questa è mia madre.', 'هذه أمي.', 'hadhihi ummi.', 'こちら は おかあさん です。', 'kochira wa okaasan desu.'],
      ['Mijn broer houdt van honden.', 'A mi hermano le gustan los perros.', 'Mon frère aime les chiens.', 'A mio fratello piacciono i cani.', 'أخي يحب الكلاب.', 'akhi yuhibb al-kilab.', 'おにいさん は いぬ が すき です。', 'oniisan wa inu ga suki desu.'],
      ['Wij zijn een familie.', 'Somos una familia.', 'Nous sommes une famille.', 'Siamo una famiglia.', 'نحن عائلة.', "nahnu 'a'ila.", 'わたしたち は かぞく です。', 'watashitachi wa kazoku desu.']
    ] },
    { t: 'Op reis', e: '🧳', w: [
      ['de straat', '🛣️', 'la calle', 'la rue', 'la strada', 'شارع', "shari'", 'みち', 'michi'],
      ['het strand', '🏖️', 'la playa', 'la plage', 'la spiaggia', 'شاطئ', "shati'", 'ビーチ', 'biichi'],
      ['het hotel', '🏨', 'el hotel', "l'hôtel", "l'hotel", 'فندق', 'funduq', 'ホテル', 'hoteru'],
      ['het station', '🚉', 'la estación', 'la gare', 'la stazione', 'محطة', 'mahatta', 'えき', 'eki'],
      ['de winkel', '🏪', 'la tienda', 'le magasin', 'il negozio', 'متجر', 'matjar', 'みせ', 'mise'],
      ['het restaurant', '🍽️', 'el restaurante', 'le restaurant', 'il ristorante', 'مطعم', "mat'am", 'レストラン', 'resutoran'],
      ['waar?', '📍', '¿dónde?', 'où ?', 'dove?', 'أين؟', 'ayna', 'どこ', 'doko'],
      ['hier', '👇', 'aquí', 'ici', 'qui', 'هنا', 'huna', 'ここ', 'koko'],
      ['daar', '👉', 'allí', 'là-bas', 'lì', 'هناك', 'hunak', 'あそこ', 'asoko'],
      ['dichtbij', '🤏', 'cerca', 'près', 'vicino', 'قريب', 'qarib', 'ちかい', 'chikai']
    ], s: [
      ['Waar is het hotel?', '¿Dónde está el hotel?', "Où est l'hôtel ?", "Dov'è l'hotel?", 'أين الفندق؟', 'ayna al-funduq?', 'ホテル は どこ です か?', 'hoteru wa doko desu ka?'],
      ['Het station is dichtbij.', 'La estación está cerca.', "La gare est près d'ici.", 'La stazione è vicina.', 'المحطة قريبة.', 'al-mahatta qariba.', 'えき は ちかい です。', 'eki wa chikai desu.'],
      ['Het restaurant is daar.', 'El restaurante está allí.', 'Le restaurant est là-bas.', 'Il ristorante è lì.', 'المطعم هناك.', "al-mat'am hunak.", 'レストラン は あそこ です。', 'resutoran wa asoko desu.'],
      ['Ik ga naar het strand.', 'Voy a la playa.', 'Je vais à la plage.', 'Vado in spiaggia.', 'أذهب إلى الشاطئ.', "adhhab ila ash-shati'.", 'ビーチ に いきます。', 'biichi ni ikimasu.']
    ] },
    { t: 'Kleuren en dingen', e: '🎨', w: [
      ['rood', '🔴', 'rojo', 'rouge', 'rosso', 'أحمر', 'ahmar', 'あかい', 'akai'],
      ['blauw', '🔵', 'azul', 'bleu', 'blu', 'أزرق', 'azraq', 'あおい', 'aoi'],
      ['groen', '🟢', 'verde', 'vert', 'verde', 'أخضر', 'akhdar', 'みどり', 'midori'],
      ['geel', '🟡', 'amarillo', 'jaune', 'giallo', 'أصفر', 'asfar', 'きいろ', 'kiiro'],
      ['zwart', '⚫', 'negro', 'noir', 'nero', 'أسود', 'aswad', 'くろい', 'kuroi'],
      ['wit', '⚪', 'blanco', 'blanc', 'bianco', 'أبيض', 'abyad', 'しろい', 'shiroi'],
      ['het huis', '🏠', 'la casa', 'la maison', 'la casa', 'بيت', 'bayt', 'いえ', 'ie'],
      ['de auto', '🚗', 'el coche', 'la voiture', 'la macchina', 'سيارة', 'sayyara', 'くるま', 'kuruma'],
      ['groot', '🐘', 'grande', 'grand', 'grande', 'كبير', 'kabir', 'おおきい', 'ookii'],
      ['klein', '🐭', 'pequeño', 'petit', 'piccolo', 'صغير', 'saghir', 'ちいさい', 'chiisai']
    ], s: [
      ['De auto is rood.', 'El coche es rojo.', 'La voiture est rouge.', 'La macchina è rossa.', 'السيارة حمراء.', "as-sayyara hamra'.", 'くるま は あかい です。', 'kuruma wa akai desu.'],
      ['Het huis is groot.', 'La casa es grande.', 'La maison est grande.', 'La casa è grande.', 'البيت كبير.', 'al-bayt kabir.', 'いえ は おおきい です。', 'ie wa ookii desu.'],
      ['Mijn kat is zwart.', 'Mi gato es negro.', 'Mon chat est noir.', 'Il mio gatto è nero.', 'قطتي سوداء.', "qittati sawda'.", 'わたし の ねこ は くろい です。', 'watashi no neko wa kuroi desu.'],
      ['De hond is klein.', 'El perro es pequeño.', 'Le chien est petit.', 'Il cane è piccolo.', 'الكلب صغير.', 'al-kalb saghir.', 'いぬ は ちいさい です。', 'inu wa chiisai desu.']
    ] },
    { t: 'Dagen en tijd', e: '📅', w: [
      ['vandaag', '📆', 'hoy', "aujourd'hui", 'oggi', 'اليوم', 'al-yawm', 'きょう', 'kyou'],
      ['morgen', '⏭️', 'mañana', 'demain', 'domani', 'غدا', 'ghadan', 'あした', 'ashita'],
      ['gisteren', '⏮️', 'ayer', 'hier', 'ieri', 'أمس', 'ams', 'きのう', 'kinou'],
      ['nu', '⏰', 'ahora', 'maintenant', 'adesso', 'الآن', 'al-an', 'いま', 'ima'],
      ['maandag', '😴', 'el lunes', 'lundi', 'lunedì', 'الاثنين', 'al-ithnayn', 'げつようび', 'getsuyoubi'],
      ['vrijdag', '🥳', 'el viernes', 'vendredi', 'venerdì', 'الجمعة', "al-jum'a", 'きんようび', 'kinyoubi'],
      ['zaterdag', '🛍️', 'el sábado', 'samedi', 'sabato', 'السبت', 'as-sabt', 'どようび', 'doyoubi'],
      ['zondag', '☀️', 'el domingo', 'dimanche', 'domenica', 'الأحد', 'al-ahad', 'にちようび', 'nichiyoubi'],
      ['de week', '🗓️', 'la semana', 'la semaine', 'la settimana', 'أسبوع', "usbu'", 'しゅう', 'shuu'],
      ['de dag', '🌞', 'el día', 'le jour', 'il giorno', 'يوم', 'yawm', 'ひ', 'hi']
    ], s: [
      ['Vandaag is het maandag.', 'Hoy es lunes.', "Aujourd'hui, c'est lundi.", 'Oggi è lunedì.', 'اليوم هو الاثنين.', 'al-yawm huwa al-ithnayn.', 'きょう は げつようび です。', 'kyou wa getsuyoubi desu.'],
      ['Tot morgen!', '¡Hasta mañana!', 'À demain !', 'A domani!', 'إلى اللقاء غدا!', "ila al-liqa' ghadan!", 'また あした!', 'mata ashita!'],
      ['Nu wil ik graag koffie.', 'Ahora quiero un café.', 'Maintenant, je voudrais un café.', 'Adesso vorrei un caffè.', 'الآن أريد قهوة.', 'al-an urid qahwa.', 'いま コーヒー が ほしい です。', 'ima koohii ga hoshii desu.'],
      ['Zaterdag ga ik naar het strand.', 'El sábado voy a la playa.', 'Samedi, je vais à la plage.', 'Sabato vado in spiaggia.', 'يوم السبت أذهب إلى الشاطئ.', "yawm as-sabt adhhab ila ash-shati'.", 'どようび に ビーチ に いきます。', 'doyoubi ni biichi ni ikimasu.']
    ] }
  ];

  // Geef de cursus voor één taal: { units: [{ title, emoji, words: [{nl, e, t, r}], sentences: [{nl, t, r}] }] }
  function forLang(code) {
    var c = COL[code], sc = SCOL[code];
    return RAW.map(function (u, ui) {
      return {
        title: u.t, emoji: u.e,
        words: u.w.map(function (w, wi) {
          return { id: ui + '.' + wi, nl: w[0], e: w[1], t: w[c[0]], r: c[1] ? w[c[1]] : '' };
        }),
        sentences: u.s.map(function (s, si) {
          return { id: ui + 's' + si, nl: s[0], t: s[sc[0]], r: sc[1] ? s[sc[1]] : '' };
        })
      };
    });
  }

  window.COURSE = { LANGS: LANGS, ORDER: ORDER, forLang: forLang, unitCount: RAW.length };
})();

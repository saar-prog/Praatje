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
    ,
    { t: 'Het weer', e: '🌦️', w: [
      ['de zon', '☀️', 'el sol', 'le soleil', 'il sole', 'شمس', 'shams', 'たいよう', 'taiyou'],
      ['de regen', '🌧️', 'la lluvia', 'la pluie', 'la pioggia', 'مطر', 'matar', 'あめ', 'ame'],
      ['de sneeuw', '❄️', 'la nieve', 'la neige', 'la neve', 'ثلج', 'thalj', 'ゆき', 'yuki'],
      ['de wind', '💨', 'el viento', 'le vent', 'il vento', 'ريح', 'rih', 'かぜ', 'kaze'],
      ['de wolk', '☁️', 'la nube', 'le nuage', 'la nuvola', 'سحابة', 'sahaba', 'くも', 'kumo'],
      ['koud', '🥶', 'frío', 'froid', 'freddo', 'بارد', 'barid', 'さむい', 'samui'],
      ['de lucht', '🌌', 'el cielo', 'le ciel', 'il cielo', 'سماء', "sama'", 'そら', 'sora'],
      ['het weer', '🌡️', 'el tiempo', 'le temps', 'il tempo', 'الطقس', 'at-taqs', 'てんき', 'tenki'],
      ['de paraplu', '☂️', 'el paraguas', 'le parapluie', "l'ombrello", 'مظلة', 'mizalla', 'かさ', 'kasa'],
      ['de zomer', '🏝️', 'el verano', "l'été", "l'estate", 'صيف', 'sayf', 'なつ', 'natsu']
    ], s: [
      ['Het regent.', 'Llueve.', 'Il pleut.', 'Piove.', 'إنها تمطر.', 'innaha tumtir.', 'あめ が ふって います。', 'ame ga futte imasu.'],
      ['Het is koud vandaag.', 'Hoy hace frío.', "Il fait froid aujourd'hui.", 'Oggi fa freddo.', 'الجو بارد اليوم.', 'al-jaww barid al-yawm.', 'きょう は さむい です。', 'kyou wa samui desu.'],
      ['De zon schijnt.', 'Hace sol.', 'Il y a du soleil.', "C'è il sole.", 'الشمس مشرقة.', 'ash-shams mushriqa.', 'はれ です。', 'hare desu.'],
      ['Neem een paraplu mee.', 'Lleva un paraguas.', 'Prends un parapluie.', 'Prendi un ombrello.', 'خذ مظلة.', 'khudh mizalla.', 'かさ を もって いって。', 'kasa o motte itte.']
    ] },
    { t: 'Kleding', e: '👕', w: [
      ['het shirt', '👕', 'la camiseta', 'le t-shirt', 'la maglietta', 'قميص', 'qamis', 'シャツ', 'shatsu'],
      ['de broek', '👖', 'los pantalones', 'le pantalon', 'i pantaloni', 'بنطلون', 'bantalun', 'ズボン', 'zubon'],
      ['de jurk', '👗', 'el vestido', 'la robe', 'il vestito', 'فستان', 'fustan', 'ワンピース', 'wanpiisu'],
      ['de schoen', '👟', 'el zapato', 'la chaussure', 'la scarpa', 'حذاء', "hidha'", 'くつ', 'kutsu'],
      ['de jas', '🧥', 'el abrigo', 'le manteau', 'il cappotto', 'معطف', "mi'taf", 'コート', 'kooto'],
      ['de hoed', '👒', 'el sombrero', 'le chapeau', 'il cappello', 'قبعة', "qubba'a", 'ぼうし', 'boushi'],
      ['de tas', '👜', 'el bolso', 'le sac', 'la borsa', 'حقيبة', 'haqiba', 'かばん', 'kaban'],
      ['de sok', '🧦', 'el calcetín', 'la chaussette', 'il calzino', 'جورب', 'jawrab', 'くつした', 'kutsushita'],
      ['duur', '💸', 'caro', 'cher', 'caro', 'غالي', 'ghali', 'たかい', 'takai'],
      ['goedkoop', '🏷️', 'barato', 'bon marché', 'economico', 'رخيص', 'rakhis', 'やすい', 'yasui']
    ], s: [
      ['Ik zoek een jas.', 'Busco un abrigo.', 'Je cherche un manteau.', 'Cerco un cappotto.', 'أبحث عن معطف.', "abhath 'an mi'taf.", 'コート を さがして います。', 'kooto o sagashite imasu.'],
      ['Hoeveel kost deze tas?', '¿Cuánto cuesta este bolso?', 'Combien coûte ce sac ?', 'Quanto costa questa borsa?', 'بكم هذه الحقيبة؟', 'bikam hadhihi al-haqiba?', 'この かばん は いくら です か?', 'kono kaban wa ikura desu ka?'],
      ['De schoenen zijn te duur.', 'Los zapatos son demasiado caros.', 'Les chaussures sont trop chères.', 'Le scarpe sono troppo care.', 'الحذاء غالي جدا.', "al-hidha' ghali jiddan.", 'この くつ は たかすぎます。', 'kono kutsu wa takasugimasu.'],
      ['Ik draag een rode jurk.', 'Llevo un vestido rojo.', 'Je porte une robe rouge.', 'Indosso un vestito rosso.', 'ألبس فستانا أحمر.', 'albas fustanan ahmar.', 'あかい ワンピース を きて います。', 'akai wanpiisu o kite imasu.']
    ] },
    { t: 'Het lichaam', e: '🙆', w: [
      ['het hoofd', '🙆', 'la cabeza', 'la tête', 'la testa', 'رأس', "ra's", 'あたま', 'atama'],
      ['de hand', '✋', 'la mano', 'la main', 'la mano', 'يد', 'yad', 'て', 'te'],
      ['de voet', '🦶', 'el pie', 'le pied', 'il piede', 'قدم', 'qadam', 'あし', 'ashi'],
      ['het oog', '👁️', 'el ojo', "l'œil", "l'occhio", 'عين', "'ayn", 'め', 'me'],
      ['de mond', '👄', 'la boca', 'la bouche', 'la bocca', 'فم', 'fam', 'くち', 'kuchi'],
      ['het oor', '👂', 'la oreja', "l'oreille", "l'orecchio", 'أذن', 'udhun', 'みみ', 'mimi'],
      ['de neus', '👃', 'la nariz', 'le nez', 'il naso', 'أنف', 'anf', 'はな', 'hana'],
      ['de buik', '🫃', 'la barriga', 'le ventre', 'la pancia', 'بطن', 'batn', 'おなか', 'onaka'],
      ['ziek', '🤒', 'enfermo', 'malade', 'malato', 'مريض', 'marid', 'びょうき', 'byouki'],
      ['de dokter', '🧑‍⚕️', 'el médico', 'le médecin', 'il medico', 'طبيب', 'tabib', 'いしゃ', 'isha']
    ], s: [
      ['Ik heb hoofdpijn.', 'Me duele la cabeza.', "J'ai mal à la tête.", 'Ho mal di testa.', 'عندي صداع.', "'indi suda'.", 'あたま が いたい です。', 'atama ga itai desu.'],
      ['Ik ben ziek.', 'Estoy enfermo.', 'Je suis malade.', 'Sono malato.', 'أنا مريض.', 'ana marid.', 'わたし は びょうき です。', 'watashi wa byouki desu.'],
      ['Ik moet naar de dokter.', 'Tengo que ir al médico.', 'Je dois aller chez le médecin.', 'Devo andare dal medico.', 'يجب أن أذهب إلى الطبيب.', 'yajib an adhhab ila at-tabib.', 'いしゃ に いかなければ なりません。', 'isha ni ikanakereba narimasen.'],
      ['Mijn buik doet pijn.', 'Me duele la barriga.', "J'ai mal au ventre.", 'Mi fa male la pancia.', 'بطني يؤلمني.', "batni yu'limuni.", 'おなか が いたい です。', 'onaka ga itai desu.']
    ] },
    { t: 'Gevoelens', e: '😊', w: [
      ['blij', '😊', 'feliz', 'heureux', 'felice', 'سعيد', "sa'id", 'うれしい', 'ureshii'],
      ['verdrietig', '😢', 'triste', 'triste', 'triste', 'حزين', 'hazin', 'かなしい', 'kanashii'],
      ['moe', '😴', 'cansado', 'fatigué', 'stanco', 'متعب', "mut'ab", 'つかれた', 'tsukareta'],
      ['boos', '😠', 'enfadado', 'fâché', 'arrabbiato', 'غاضب', 'ghadib', 'おこっている', 'okotte iru'],
      ['bang', '😨', 'asustado', 'effrayé', 'spaventato', 'خائف', "kha'if", 'こわい', 'kowai'],
      ['de honger', '🍽️', 'el hambre', 'la faim', 'la fame', 'جوع', "ju'", 'くうふく', 'kuufuku'],
      ['de dorst', '🥤', 'la sed', 'la soif', 'la sete', 'عطش', "'atash", 'のどのかわき', 'nodo no kawaki'],
      ['verliefd', '😍', 'enamorado', 'amoureux', 'innamorato', 'عاشق', "'ashiq", 'こいしている', 'koi shite iru'],
      ['rustig', '😌', 'tranquilo', 'calme', 'tranquillo', 'هادئ', "hadi'", 'おちついた', 'ochitsuita'],
      ['de liefde', '❤️', 'el amor', "l'amour", "l'amore", 'حب', 'hubb', 'あい', 'ai']
    ], s: [
      ['Ik ben moe.', 'Estoy cansado.', 'Je suis fatigué.', 'Sono stanco.', 'أنا متعب.', "ana mut'ab.", 'つかれました。', 'tsukaremashita.'],
      ['Ik heb honger.', 'Tengo hambre.', "J'ai faim.", 'Ho fame.', 'أنا جائع.', "ana ja'i'.", 'おなか が すきました。', 'onaka ga sukimashita.'],
      ['Zij is heel blij.', 'Ella está muy feliz.', 'Elle est très heureuse.', 'Lei è molto felice.', 'هي سعيدة جدا.', "hiya sa'ida jiddan.", 'かのじょ は とても うれしい です。', 'kanojo wa totemo ureshii desu.'],
      ['Waarom ben je verdrietig?', '¿Por qué estás triste?', 'Pourquoi es-tu triste ?', 'Perché sei triste?', 'لماذا أنت حزين؟', 'limadha anta hazin?', 'どうして かなしい の?', 'doushite kanashii no?']
    ] },
    { t: "Hobby's", e: '🎸', w: [
      ['lezen', '📖', 'leer', 'lire', 'leggere', 'القراءة', "al-qira'a", 'どくしょ', 'dokusho'],
      ['zwemmen', '🏊', 'nadar', 'nager', 'nuotare', 'السباحة', 'as-sibaha', 'すいえい', 'suiei'],
      ['koken', '🍳', 'cocinar', 'cuisiner', 'cucinare', 'الطبخ', 'at-tabkh', 'りょうり', 'ryouri'],
      ['dansen', '💃', 'bailar', 'danser', 'ballare', 'الرقص', 'ar-raqs', 'ダンス', 'dansu'],
      ['zingen', '🎤', 'cantar', 'chanter', 'cantare', 'الغناء', "al-ghina'", 'うた', 'uta'],
      ['de muziek', '🎵', 'la música', 'la musique', 'la musica', 'الموسيقى', 'al-musiqa', 'おんがく', 'ongaku'],
      ['de film', '🎬', 'la película', 'le film', 'il film', 'فيلم', 'film', 'えいが', 'eiga'],
      ['het boek', '📚', 'el libro', 'le livre', 'il libro', 'كتاب', 'kitab', 'ほん', 'hon'],
      ['voetbal', '⚽', 'el fútbol', 'le foot', 'il calcio', 'كرة القدم', 'kurat al-qadam', 'サッカー', 'sakkaa'],
      ['het spel', '🎲', 'el juego', 'le jeu', 'il gioco', 'لعبة', "lu'ba", 'ゲーム', 'geemu']
    ], s: [
      ['Ik lees graag.', 'Me gusta leer.', "J'aime lire.", 'Mi piace leggere.', 'أحب القراءة.', "uhibb al-qira'a.", 'どくしょ が すき です。', 'dokusho ga suki desu.'],
      ['Hou je van muziek?', '¿Te gusta la música?', 'Tu aimes la musique ?', 'Ti piace la musica?', 'هل تحب الموسيقى؟', 'hal tuhibb al-musiqa?', 'おんがく が すき です か?', 'ongaku ga suki desu ka?'],
      ['We kijken een film.', 'Vemos una película.', 'Nous regardons un film.', 'Guardiamo un film.', 'نشاهد فيلما.', 'nushahid filman.', 'えいが を みます。', 'eiga o mimasu.'],
      ['Hij speelt voetbal.', 'Él juega al fútbol.', 'Il joue au foot.', 'Lui gioca a calcio.', 'هو يلعب كرة القدم.', "huwa yal'ab kurat al-qadam.", 'かれ は サッカー を します。', 'kare wa sakkaa o shimasu.']
    ] },
    { t: 'Werk', e: '💼', w: [
      ['het werk', '💼', 'el trabajo', 'le travail', 'il lavoro', 'العمل', "al-'amal", 'しごと', 'shigoto'],
      ['het kantoor', '🏢', 'la oficina', 'le bureau', "l'ufficio", 'مكتب', 'maktab', 'かいしゃ', 'kaisha'],
      ['de computer', '💻', 'el ordenador', "l'ordinateur", 'il computer', 'حاسوب', 'hasub', 'パソコン', 'pasokon'],
      ['de vergadering', '🗣️', 'la reunión', 'la réunion', 'la riunione', 'اجتماع', "ijtima'", 'かいぎ', 'kaigi'],
      ['de collega', '🧑‍💼', 'el compañero', 'le collègue', 'il collega', 'زميل', 'zamil', 'どうりょう', 'douryou'],
      ['de baas', '👔', 'el jefe', 'le patron', 'il capo', 'مدير', 'mudir', 'じょうし', 'joushi'],
      ['het geld', '💶', 'el dinero', "l'argent", 'i soldi', 'مال', 'mal', 'おかね', 'okane'],
      ['de telefoon', '📱', 'el teléfono', 'le téléphone', 'il telefono', 'هاتف', 'hatif', 'でんわ', 'denwa'],
      ['de e-mail', '📧', 'el correo', "l'e-mail", "l'email", 'بريد إلكتروني', 'barid iliktruni', 'メール', 'meeru'],
      ['druk', '🏃', 'ocupado', 'occupé', 'occupato', 'مشغول', 'mashghul', 'いそがしい', 'isogashii']
    ], s: [
      ['Ik werk op een kantoor.', 'Trabajo en una oficina.', 'Je travaille dans un bureau.', 'Lavoro in un ufficio.', 'أعمل في مكتب.', "a'mal fi maktab.", 'かいしゃ で はたらいて います。', 'kaisha de hataraite imasu.'],
      ['Ik heb vandaag een vergadering.', 'Hoy tengo una reunión.', "J'ai une réunion aujourd'hui.", 'Oggi ho una riunione.', 'عندي اجتماع اليوم.', "'indi ijtima' al-yawm.", 'きょう は かいぎ が あります。', 'kyou wa kaigi ga arimasu.'],
      ['Ik ben erg druk.', 'Estoy muy ocupado.', 'Je suis très occupé.', 'Sono molto occupato.', 'أنا مشغول جدا.', 'ana mashghul jiddan.', 'とても いそがしい です。', 'totemo isogashii desu.'],
      ['Mijn collega is aardig.', 'Mi compañero es simpático.', 'Mon collègue est sympa.', 'Il mio collega è simpatico.', 'زميلي لطيف.', 'zamili latif.', 'どうりょう は やさしい です。', 'douryou wa yasashii desu.']
    ] },
    { t: 'In huis', e: '🛋️', w: [
      ['de keuken', '🍳', 'la cocina', 'la cuisine', 'la cucina', 'مطبخ', 'matbakh', 'だいどころ', 'daidokoro'],
      ['de badkamer', '🛁', 'el baño', 'la salle de bain', 'il bagno', 'حمام', 'hammam', 'おふろ', 'ofuro'],
      ['de slaapkamer', '🌙', 'el dormitorio', 'la chambre', 'la camera da letto', 'غرفة النوم', 'ghurfat an-nawm', 'しんしつ', 'shinshitsu'],
      ['de deur', '🚪', 'la puerta', 'la porte', 'la porta', 'باب', 'bab', 'ドア', 'doa'],
      ['het raam', '🪟', 'la ventana', 'la fenêtre', 'la finestra', 'نافذة', 'nafidha', 'まど', 'mado'],
      ['de tafel', '🍽️', 'la mesa', 'la table', 'il tavolo', 'طاولة', 'tawila', 'テーブル', 'teeburu'],
      ['de stoel', '🪑', 'la silla', 'la chaise', 'la sedia', 'كرسي', 'kursi', 'いす', 'isu'],
      ['het bed', '🛏️', 'la cama', 'le lit', 'il letto', 'سرير', 'sarir', 'ベッド', 'beddo'],
      ['de sleutel', '🔑', 'la llave', 'la clé', 'la chiave', 'مفتاح', 'miftah', 'かぎ', 'kagi'],
      ['de tuin', '🌷', 'el jardín', 'le jardin', 'il giardino', 'حديقة', 'hadiqa', 'にわ', 'niwa']
    ], s: [
      ['De sleutel ligt op tafel.', 'La llave está en la mesa.', 'La clé est sur la table.', 'La chiave è sul tavolo.', 'المفتاح على الطاولة.', "al-miftah 'ala at-tawila.", 'かぎ は テーブル の うえ です。', 'kagi wa teeburu no ue desu.'],
      ['Doe het raam open.', 'Abre la ventana.', 'Ouvre la fenêtre.', 'Apri la finestra.', 'افتح النافذة.', 'iftah an-nafidha.', 'まど を あけて ください。', 'mado o akete kudasai.'],
      ['Waar is de badkamer?', '¿Dónde está el baño?', 'Où est la salle de bain ?', "Dov'è il bagno?", 'أين الحمام؟', 'ayna al-hammam?', 'おふろ は どこ です か?', 'ofuro wa doko desu ka?'],
      ['Het huis heeft een tuin.', 'La casa tiene un jardín.', 'La maison a un jardin.', 'La casa ha un giardino.', 'للبيت حديقة.', 'lil-bayt hadiqa.', 'いえ に にわ が あります。', 'ie ni niwa ga arimasu.']
    ] },
    { t: 'Boodschappen', e: '🛒', w: [
      ['de supermarkt', '🛒', 'el supermercado', 'le supermarché', 'il supermercato', 'سوبرماركت', 'subirmarkit', 'スーパー', 'suupaa'],
      ['de markt', '🧺', 'el mercado', 'le marché', 'il mercato', 'سوق', 'suq', 'いちば', 'ichiba'],
      ['het ei', '🥚', 'el huevo', "l'œuf", "l'uovo", 'بيضة', 'bayda', 'たまご', 'tamago'],
      ['de banaan', '🍌', 'el plátano', 'la banane', 'la banana', 'موزة', 'mawza', 'バナナ', 'banana'],
      ['de tomaat', '🍅', 'el tomate', 'la tomate', 'il pomodoro', 'طماطم', 'tamatim', 'トマト', 'tomato'],
      ['het vlees', '🥩', 'la carne', 'la viande', 'la carne', 'لحم', 'lahm', 'にく', 'niku'],
      ['de groente', '🥦', 'la verdura', 'les légumes', 'la verdura', 'خضار', 'khudar', 'やさい', 'yasai'],
      ['het fruit', '🍇', 'la fruta', 'les fruits', 'la frutta', 'فواكه', 'fawakih', 'くだもの', 'kudamono'],
      ['de kilo', '⚖️', 'el kilo', 'le kilo', 'il chilo', 'كيلو', 'kilu', 'キロ', 'kiro'],
      ['betalen', '💳', 'pagar', 'payer', 'pagare', 'الدفع', "ad-daf'", 'はらう', 'harau']
    ], s: [
      ['Een kilo tomaten, alsjeblieft.', 'Un kilo de tomates, por favor.', "Un kilo de tomates, s'il vous plaît.", 'Un chilo di pomodori, per favore.', 'كيلو طماطم من فضلك.', 'kilu tamatim min fadlak.', 'トマト を いちキロ ください。', 'tomato o ichikiro kudasai.'],
      ['Ik ga naar de markt.', 'Voy al mercado.', 'Je vais au marché.', 'Vado al mercato.', 'أذهب إلى السوق.', 'adhhab ila as-suq.', 'いちば に いきます。', 'ichiba ni ikimasu.'],
      ['Kan ik met de kaart betalen?', '¿Puedo pagar con tarjeta?', 'Je peux payer par carte ?', 'Posso pagare con la carta?', 'هل يمكنني الدفع بالبطاقة؟', "hal yumkinuni ad-daf' bil-bitaqa?", 'カード で はらえます か?', 'kaado de haraemasu ka?'],
      ['Ik koop fruit en groente.', 'Compro fruta y verdura.', "J'achète des fruits et des légumes.", 'Compro frutta e verdura.', 'أشتري فواكه وخضارا.', 'ashtari fawakih wa-khudaran.', 'くだもの と やさい を かいます。', 'kudamono to yasai o kaimasu.']
    ] },
    { t: 'Klokkijken', e: '🕐', w: [
      ['het uur', '🕐', 'la hora', "l'heure", "l'ora", 'ساعة', "sa'a", 'じかん', 'jikan'],
      ['de minuut', '⏱️', 'el minuto', 'la minute', 'il minuto', 'دقيقة', 'daqiqa', 'ふん', 'fun'],
      ['half', '🌓', 'y media', 'et demie', 'e mezza', 'ونصف', 'wa-nisf', 'はん', 'han'],
      ["'s ochtends", '🌄', 'por la mañana', 'le matin', 'di mattina', 'صباحا', 'sabahan', 'あさ', 'asa'],
      ["'s avonds", '🌆', 'por la noche', 'le soir', 'di sera', 'مساء', "masa'an", 'よる', 'yoru'],
      ['vroeg', '🐓', 'temprano', 'tôt', 'presto', 'مبكرا', 'mubakkiran', 'はやい', 'hayai'],
      ['laat', '🦉', 'tarde', 'tard', 'tardi', 'متأخرا', "muta'akhkhiran", 'おそい', 'osoi'],
      ['het ontbijt', '🥐', 'el desayuno', 'le petit-déjeuner', 'la colazione', 'الفطور', 'al-futur', 'あさごはん', 'asagohan'],
      ['de lunch', '🥪', 'el almuerzo', 'le déjeuner', 'il pranzo', 'الغداء', "al-ghada'", 'ひるごはん', 'hirugohan'],
      ['het avondeten', '🍝', 'la cena', 'le dîner', 'la cena', 'العشاء', "al-'asha'", 'ばんごはん', 'bangohan']
    ], s: [
      ['Hoe laat is het?', '¿Qué hora es?', 'Quelle heure est-il ?', 'Che ore sono?', 'كم الساعة؟', "kam as-sa'a?", 'いま なんじ です か?', 'ima nanji desu ka?'],
      ['Het is drie uur.', 'Son las tres.', 'Il est trois heures.', 'Sono le tre.', 'الساعة الثالثة.', "as-sa'a ath-thalitha.", 'さんじ です。', 'sanji desu.'],
      ['Ik sta vroeg op.', 'Me levanto temprano.', 'Je me lève tôt.', 'Mi alzo presto.', 'أستيقظ مبكرا.', 'astayqiz mubakkiran.', 'はやく おきます。', 'hayaku okimasu.'],
      ['We eten om zeven uur.', 'Cenamos a las siete.', 'On dîne à sept heures.', 'Ceniamo alle sette.', 'نتعشى في الساعة السابعة.', "nata'ashsha fi as-sa'a as-sabi'a.", 'しちじ に ばんごはん を たべます。', 'shichiji ni bangohan o tabemasu.']
    ] },
    { t: 'Vervoer', e: '🚆', w: [
      ['de trein', '🚆', 'el tren', 'le train', 'il treno', 'قطار', 'qitar', 'でんしゃ', 'densha'],
      ['de bus', '🚌', 'el autobús', 'le bus', "l'autobus", 'حافلة', 'hafila', 'バス', 'basu'],
      ['de fiets', '🚲', 'la bicicleta', 'le vélo', 'la bicicletta', 'دراجة', 'darraja', 'じてんしゃ', 'jitensha'],
      ['het vliegtuig', '✈️', 'el avión', "l'avion", "l'aereo", 'طائرة', "ta'ira", 'ひこうき', 'hikouki'],
      ['de taxi', '🚕', 'el taxi', 'le taxi', 'il taxi', 'سيارة أجرة', 'sayyarat ujra', 'タクシー', 'takushii'],
      ['het kaartje', '🎫', 'el billete', 'le billet', 'il biglietto', 'تذكرة', 'tadhkira', 'きっぷ', 'kippu'],
      ['links', '⬅️', 'a la izquierda', 'à gauche', 'a sinistra', 'يسار', 'yasar', 'ひだり', 'hidari'],
      ['rechts', '➡️', 'a la derecha', 'à droite', 'a destra', 'يمين', 'yamin', 'みぎ', 'migi'],
      ['rechtdoor', '⬆️', 'todo recto', 'tout droit', 'dritto', 'على طول', "'ala tul", 'まっすぐ', 'massugu'],
      ['het vliegveld', '🛫', 'el aeropuerto', "l'aéroport", "l'aeroporto", 'مطار', 'matar', 'くうこう', 'kuukou']
    ], s: [
      ['Ik neem de trein.', 'Tomo el tren.', 'Je prends le train.', 'Prendo il treno.', 'آخذ القطار.', 'akhudh al-qitar.', 'でんしゃ に のります。', 'densha ni norimasu.'],
      ['Ga hier naar links.', 'Aquí gire a la izquierda.', 'Ici, tournez à gauche.', 'Qui giri a sinistra.', 'اتجه يسارا هنا.', 'ittajih yasaran huna.', 'ここ で ひだり に まがって ください。', 'koko de hidari ni magatte kudasai.'],
      ['Waar is de bushalte?', '¿Dónde está la parada de autobús?', "Où est l'arrêt de bus ?", "Dov'è la fermata dell'autobus?", 'أين موقف الحافلة؟', 'ayna mawqif al-hafila?', 'バスてい は どこ です か?', 'basutei wa doko desu ka?'],
      ['Ik ga met de fiets.', 'Voy en bicicleta.', "J'y vais à vélo.", 'Vado in bicicletta.', 'أذهب بالدراجة.', 'adhhab bid-darraja.', 'じてんしゃ で いきます。', 'jitensha de ikimasu.']
    ] },
    { t: 'Uit eten', e: '🍽️', w: [
      ['het menu', '📜', 'la carta', 'la carte', 'il menù', 'قائمة الطعام', "qa'imat at-ta'am", 'メニュー', 'menyuu'],
      ['de ober', '🤵', 'el camarero', 'le serveur', 'il cameriere', 'نادل', 'nadil', 'てんいん', "ten'in"],
      ['het voorgerecht', '🥗', 'el entrante', "l'entrée", "l'antipasto", 'مقبلات', 'muqabbilat', 'ぜんさい', 'zensai'],
      ['het hoofdgerecht', '🍛', 'el plato principal', 'le plat principal', 'il secondo', 'الطبق الرئيسي', "at-tabaq ar-ra'isi", 'メイン', 'mein'],
      ['het toetje', '🍰', 'el postre', 'le dessert', 'il dolce', 'حلوى', 'halwa', 'デザート', 'dezaato'],
      ['lekker', '😋', 'rico', 'délicieux', 'buono', 'لذيذ', 'ladhidh', 'おいしい', 'oishii'],
      ['vegetarisch', '🥕', 'vegetariano', 'végétarien', 'vegetariano', 'نباتي', 'nabati', 'ベジタリアン', 'bejitarian'],
      ['de fles', '🍾', 'la botella', 'la bouteille', 'la bottiglia', 'زجاجة', 'zujaja', 'ボトル', 'botoru'],
      ['het glas', '🥃', 'el vaso', 'le verre', 'il bicchiere', 'كأس', "ka's", 'グラス', 'gurasu'],
      ['de fooi', '💰', 'la propina', 'le pourboire', 'la mancia', 'بقشيش', 'baqshish', 'チップ', 'chippu']
    ], s: [
      ['Een tafel voor twee, alsjeblieft.', 'Una mesa para dos, por favor.', "Une table pour deux, s'il vous plaît.", 'Un tavolo per due, per favore.', 'طاولة لشخصين من فضلك.', 'tawila li-shakhsayn min fadlak.', 'ふたり です。', 'futari desu.'],
      ['Mag ik het menu?', '¿Me trae la carta?', 'Je peux avoir la carte ?', 'Posso avere il menù?', 'هل يمكنني رؤية القائمة؟', "hal yumkinuni ru'yat al-qa'ima?", 'メニュー を ください。', 'menyuu o kudasai.'],
      ['Het was heel lekker!', '¡Estaba muy rico!', "C'était délicieux !", 'Era buonissimo!', 'كان لذيذا جدا!', 'kana ladhidhan jiddan!', 'とても おいしかった です!', 'totemo oishikatta desu!'],
      ['Ik ben vegetariër.', 'Soy vegetariano.', 'Je suis végétarien.', 'Sono vegetariano.', 'أنا نباتي.', 'ana nabati.', 'わたし は ベジタリアン です。', 'watashi wa bejitarian desu.']
    ] },
    { t: 'Vragen stellen', e: '❓', w: [
      ['wie?', '🧑', '¿quién?', 'qui ?', 'chi?', 'من؟', 'man', 'だれ', 'dare'],
      ['wat?', '🤔', '¿qué?', 'quoi ?', 'che cosa?', 'ماذا؟', 'madha', 'なに', 'nani'],
      ['wanneer?', '⏳', '¿cuándo?', 'quand ?', 'quando?', 'متى؟', 'mata', 'いつ', 'itsu'],
      ['waarom?', '🤷', '¿por qué?', 'pourquoi ?', 'perché?', 'لماذا؟', 'limadha', 'どうして', 'doushite'],
      ['hoe?', '🛠️', '¿cómo?', 'comment ?', 'come?', 'كيف؟', 'kayfa', 'どう', 'dou'],
      ['hoeveel?', '💯', '¿cuánto?', 'combien ?', 'quanto?', 'كم؟', 'kam', 'いくつ', 'ikutsu'],
      ['welke?', '👈', '¿cuál?', 'quel ?', 'quale?', 'أي؟', 'ayy', 'どれ', 'dore'],
      ['begrijpen', '💡', 'entender', 'comprendre', 'capire', 'فهم', 'fahm', 'わかる', 'wakaru'],
      ['herhalen', '🔁', 'repetir', 'répéter', 'ripetere', 'تكرار', 'takrar', 'くりかえす', 'kurikaesu'],
      ['langzaam', '🐌', 'despacio', 'lentement', 'piano', 'ببطء', "bi-but'", 'ゆっくり', 'yukkuri']
    ], s: [
      ['Ik begrijp het niet.', 'No entiendo.', 'Je ne comprends pas.', 'Non capisco.', 'لا أفهم.', 'la afham.', 'わかりません。', 'wakarimasen.'],
      ['Kun je dat herhalen?', '¿Puedes repetirlo?', 'Tu peux répéter ?', 'Puoi ripetere?', 'هل يمكنك أن تكرر؟', 'hal yumkinuka an tukarrir?', 'もう いちど いって ください。', 'mou ichido itte kudasai.'],
      ['Spreek langzaam, alsjeblieft.', 'Habla despacio, por favor.', "Parle lentement, s'il te plaît.", 'Parla piano, per favore.', 'تكلم ببطء من فضلك.', "takallam bi-but' min fadlak.", 'ゆっくり はなして ください。', 'yukkuri hanashite kudasai.'],
      ['Wat betekent dit?', '¿Qué significa esto?', "Qu'est-ce que ça veut dire ?", 'Che cosa significa?', 'ماذا يعني هذا؟', "madha ya'ni hadha?", 'これ は どういう いみ です か?', 'kore wa douiu imi desu ka?']
    ] }
  ];

  // Alleen Frans: hoger niveau (B1). Woorden: nl, emoji, fr. Zinnen: nl, fr.
  // Nieuwe thema's altijd ACHTERAAN toevoegen, dan blijft ieders voortgang kloppen.
  var FR_B1 = [
    { t: 'Verleden tijd', e: '⏪', w: [
      ['gisteravond', '🌃', 'hier soir'], ['vorige week', '🗓️', 'la semaine dernière'], ['ik heb gegeten', '🍽️', "j'ai mangé"],
      ['ik ben gegaan', '🚶', 'je suis allé'], ['ik heb gezien', '👀', "j'ai vu"], ['ik heb gedaan', '✅', "j'ai fait"],
      ['wij hebben gepraat', '🗨️', 'nous avons parlé'], ['hij is gekomen', '🚪', 'il est venu'], ['al', '✔️', 'déjà'], ['nog niet', '⏳', 'pas encore']
    ], s: [
      ['Gisteravond heb ik een film gezien.', "Hier soir, j'ai vu un film."],
      ['Vorige week ben ik naar Parijs gegaan.', 'La semaine dernière, je suis allé à Paris.'],
      ['Heb je al gegeten?', 'Tu as déjà mangé ?'],
      ['Nee, nog niet.', 'Non, pas encore.'],
      ['We hebben lang gepraat.', 'Nous avons parlé longtemps.'],
      ['Hij is niet gekomen.', "Il n'est pas venu."]
    ] },
    { t: 'Je mening geven', e: '💭', w: [
      ['ik denk dat', '🤔', 'je pense que'], ['volgens mij', '☝️', 'à mon avis'], ['ik ben het eens', '👍', "je suis d'accord"],
      ['ik ben het niet eens', '👎', "je ne suis pas d'accord"], ['misschien', '🤷', 'peut-être'], ['echt', '💯', 'vraiment'],
      ['omdat', '➡️', 'parce que'], ['toch', '🔄', 'quand même'], ['interessant', '🧐', 'intéressant'], ['saai', '🥱', 'ennuyeux']
    ], s: [
      ['Ik denk dat het een goed idee is.', "Je pense que c'est une bonne idée."],
      ['Volgens mij is die film saai.', 'À mon avis, ce film est ennuyeux.'],
      ['Ik ben het helemaal met je eens.', "Je suis tout à fait d'accord avec toi."],
      ['Misschien heb je gelijk.', 'Tu as peut-être raison.'],
      ['Ik blijf thuis omdat het regent.', "Je reste à la maison parce qu'il pleut."],
      ['Het is duur, maar ik wil het toch.', 'C\'est cher, mais je le veux quand même.']
    ] },
    { t: 'Plannen maken', e: '📆', w: [
      ['morgenochtend', '🌅', 'demain matin'], ['dit weekend', '🎉', 'ce week-end'], ['ik ga vertrekken', '🧳', 'je vais partir'],
      ['we zouden kunnen', '💡', 'on pourrait'], ['heb je zin?', '😏', 'ça te dit ?'], ['de afspraak', '🤝', 'le rendez-vous'],
      ['vrij', '🆓', 'libre'], ['plannen', '📝', 'prévoir'], ['afzeggen', '❌', 'annuler'], ['binnenkort', '🔜', 'bientôt']
    ], s: [
      ['Wat ga je dit weekend doen?', "Qu'est-ce que tu vas faire ce week-end ?"],
      ['We zouden naar de bioscoop kunnen gaan.', 'On pourrait aller au cinéma.'],
      ['Heb je zin om te gaan eten?', "Ça te dit d'aller manger ?"],
      ['Ben je zaterdag vrij?', 'Tu es libre samedi ?'],
      ['Ik moet onze afspraak afzeggen.', 'Je dois annuler notre rendez-vous.'],
      ['Tot binnenkort!', 'À bientôt !']
    ] },
    { t: 'Gevoelens en relaties', e: '💞', w: [
      ['zich voelen', '🫶', 'se sentir'], ['zin hebben in', '😋', 'avoir envie de'], ['zich zorgen maken', '😟', "s'inquiéter"],
      ['ruzie maken', '😤', 'se disputer'], ['trots', '🦚', 'fier'], ['teleurgesteld', '😞', 'déçu'],
      ['opgelucht', '😮‍💨', 'soulagé'], ['het vertrouwen', '🤞', 'la confiance'], ['het stel', '💑', 'le couple'], ['missen', '💔', 'manquer']
    ], s: [
      ['Ik voel me vandaag niet zo goed.', "Je ne me sens pas très bien aujourd'hui."],
      ['Ik mis je.', 'Tu me manques.'],
      ['Maak je geen zorgen.', "Ne t'inquiète pas."],
      ['Ik ben trots op je.', 'Je suis fier de toi.'],
      ['Ze was teleurgesteld.', 'Elle était déçue.'],
      ['Ik heb zin om op vakantie te gaan.', "J'ai envie de partir en vacances."]
    ] },
    { t: 'Werk en studie', e: '🎓', w: [
      ['solliciteren', '📨', 'postuler'], ['het sollicitatiegesprek', '🧑‍💼', "l'entretien d'embauche"], ['het salaris', '💶', 'le salaire'],
      ['het verlof', '🏖️', 'les congés'], ['het diploma', '📜', 'le diplôme'], ['leren', '📚', 'apprendre'],
      ['slagen', '🏆', 'réussir'], ['zakken', '📉', 'échouer'], ['de ervaring', '🧭', "l'expérience"], ['de deadline', '⏰', 'le délai']
    ], s: [
      ['Ik heb gesolliciteerd op een nieuwe baan.', "J'ai postulé pour un nouveau poste."],
      ['Morgen heb ik een sollicitatiegesprek.', "Demain, j'ai un entretien d'embauche."],
      ['Ik leer al twee jaar Frans.', "J'apprends le français depuis deux ans."],
      ['Ze is geslaagd voor haar examen.', 'Elle a réussi son examen.'],
      ['We moeten de deadline halen.', 'Nous devons respecter le délai.'],
      ['Ik neem volgende maand vrij.', 'Je prends des congés le mois prochain.']
    ] },
    { t: 'Als ik…', e: '🌈', w: [
      ['als ik had', '🎁', "si j'avais"], ['ik zou willen', '🙏', 'je voudrais'], ['ik zou graag', '😊', "j'aimerais"],
      ['het zou zijn', '✨', 'ce serait'], ['het zou moeten', '⚠️', 'il faudrait'], ['in jouw plaats', '🔁', 'à ta place'],
      ['de droom', '💭', 'le rêve'], ['reizen', '🌍', 'voyager'], ['de wereld', '🗺️', 'le monde'], ['ooit', '🌠', 'un jour']
    ], s: [
      ['Als ik tijd had, zou ik meer lezen.', "Si j'avais le temps, je lirais plus."],
      ['Ik zou graag de wereld rondreizen.', "J'aimerais faire le tour du monde."],
      ['Dat zou geweldig zijn!', 'Ce serait génial !'],
      ['In jouw plaats zou ik het doen.', 'À ta place, je le ferais.'],
      ['We zouden eerder moeten vertrekken.', 'Il faudrait partir plus tôt.'],
      ['Ooit woon ik in Frankrijk.', "Un jour, j'habiterai en France."]
    ] }
  ];


  // Geef de cursus voor één taal: [{ key, lvl, title, emoji, words: [{id, nl, e, t, r}], sentences: [{id, nl, t, r}] }]
  // Sleutels (u1, u2, ..., fr1) blijven vast, zodat voortgang klopt als er thema's bijkomen.
  function forLang(code) {
    var c = COL[code], sc = SCOL[code];
    var out = RAW.map(function (u, ui) {
      var key = 'u' + (ui + 1);
      return {
        key: key, lvl: ui < 8 ? 'A1' : 'A2', title: u.t, emoji: u.e,
        words: u.w.map(function (w, wi) {
          return { id: key + '.' + wi, nl: w[0], e: w[1], t: w[c[0]], r: c[1] ? w[c[1]] : '' };
        }),
        sentences: u.s.map(function (s, si) {
          return { id: key + 's' + si, nl: s[0], t: s[sc[0]], r: sc[1] ? s[sc[1]] : '' };
        })
      };
    });
    if (code === 'fr') FR_B1.forEach(function (u, ui) {
      var key = 'fr' + (ui + 1);
      out.push({
        key: key, lvl: 'B1', title: u.t, emoji: u.e,
        words: u.w.map(function (w, wi) { return { id: key + '.' + wi, nl: w[0], e: w[1], t: w[2], r: '' }; }),
        sentences: u.s.map(function (s, si) { return { id: key + 's' + si, nl: s[0], t: s[1], r: '' }; })
      });
    });
    return out;
  }

  window.COURSE = { LANGS: LANGS, ORDER: ORDER, forLang: forLang };
})();

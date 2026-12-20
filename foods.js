// Hazır yemek listesi. Her satır: ad | birim | kcal | protein (g) | 1 birimin gramı | ek arama adları (virgülle)
// Değerler ortalama tarif ve porsiyonlara göre yaklaşıktır.
const DATA = `
# Yumurta
Yumurta (haşlanmış)|1 adet|78|6.3|50|yumurta,haşlanmış yumurta,haşlama yumurta,rafadan
Yumurta (sahanda)|1 adet|110|6.5|50|sahanda yumurta,yağda yumurta,tava yumurta
Omlet|1 porsiyon|200|13|120|omlet,2 yumurtalı omlet
Peynirli omlet|1 porsiyon|280|18|150|
Menemen|1 porsiyon|220|10|200|
Sucuklu yumurta|1 porsiyon|330|18|150|
Pastırmalı yumurta|1 porsiyon|280|20|130|
Çılbır|1 porsiyon|320|16|250|
Yumurta beyazı|1 adet|17|3.6|33|yumurta akı
# Peynir ve süt ürünleri
Beyaz peynir|1 dilim|75|5|30|peynir,ezine peyniri
Beyaz peynir (light)|1 dilim|50|5.5|30|light peynir,yağsız peynir
Kaşar peyniri|1 dilim|110|7.5|30|kaşar
Eski kaşar|1 dilim|120|8|30|
Tulum peyniri|1 dilim|110|7|30|tulum
Hellim|1 dilim|95|6.5|30|hellim peyniri
Lor peyniri|1 yemek kaşığı|20|2.2|20|lor
Çökelek|1 yemek kaşığı|20|3|20|
Labne|1 yemek kaşığı|46|1|20|
Krem peynir|1 yemek kaşığı|50|1|20|philadelphia
Örgü peyniri|1 dilim|85|6|30|dil peyniri,çeçil
Mozzarella|1 dilim|75|5.5|28|
Cheddar|1 dilim|115|7|28|çedar
Parmesan|1 yemek kaşığı|22|2|5|
Süzme peynir|1 yemek kaşığı|25|3|25|cottage
Süt (yarım yağlı)|1 su bardağı|100|6.5|200|süt
Süt (tam yağlı)|1 su bardağı|125|6.5|200|tam yağlı süt
Süt (yağsız)|1 su bardağı|70|7|200|yağsız süt
Laktozsuz süt|1 su bardağı|100|6.5|200|
Badem sütü|1 su bardağı|30|1|200|
Yulaf sütü|1 su bardağı|90|2|200|
Kakaolu süt|1 kutu|170|6.5|200|
Yoğurt (tam yağlı)|1 kase|90|5.5|150|yoğurt
Yoğurt (light)|1 kase|60|6|150|light yoğurt
Süzme yoğurt|1 kase|130|13|150|
Meyveli yoğurt|1 kutu|140|5|150|
Protein yoğurt|1 kutu|110|15|150|proteinli yoğurt
Ayran|1 bardak|76|3.6|200|
Kefir|1 bardak|120|7|200|
Kaymak|1 yemek kaşığı|60|0.4|15|
Tereyağı|1 çay kaşığı|36|0|5|
Tereyağı|1 yemek kaşığı|100|0|14|
Krema|1 yemek kaşığı|50|0.4|15|
# Kahvaltılık
Siyah zeytin|1 adet|10|0.1|4|zeytin
Yeşil zeytin|1 adet|7|0.1|4|
Bal|1 tatlı kaşığı|22|0|7|
Bal|1 yemek kaşığı|64|0|20|
Reçel|1 yemek kaşığı|55|0|20|
Tahin|1 yemek kaşığı|90|2.6|15|
Pekmez|1 yemek kaşığı|58|0.2|20|
Tahin pekmez|1 yemek kaşığı|75|1.3|18|
Fındık ezmesi|1 yemek kaşığı|90|2|15|nutella,çikolatalı fındık ezmesi
Fıstık ezmesi|1 yemek kaşığı|90|3.8|15|
Zeytin ezmesi|1 yemek kaşığı|40|0.3|15|
Acuka|1 yemek kaşığı|45|0.6|15|muhammara
Yulaf ezmesi|1 yemek kaşığı|37|1.3|10|yulaf
Yulaf ezmesi|1 kase|150|5|40|
Müsli|1 kase|190|5|50|
Granola|1 kase|230|5|50|
Mısır gevreği|1 kase|115|2|30|corn flakes,kahvaltılık gevrek
Chia tohumu|1 yemek kaşığı|60|2|12|chia
Keten tohumu|1 yemek kaşığı|55|1.9|10|
Pankek|1 adet|90|2.5|40|pancake
Krep|1 adet|120|4|50|
Waffle|1 adet|300|6|80|
French toast|1 dilim|150|5|60|yumurtalı ekmek
# Ekmek ve unlu
Beyaz ekmek|1 dilim|66|2.2|25|ekmek,somun
Tam buğday ekmeği|1 dilim|60|2.5|25|tam buğday,kepekli ekmek,tam buz ekmeği,tam buğdaylı ekmek
Çavdar ekmeği|1 dilim|58|2|25|
Ekşi maya ekmek|1 dilim|70|2.5|28|ekşi mayalı
Tost ekmeği|1 dilim|70|2.3|27|
Yarım ekmek|1 adet|330|11|125|
Lavaş|1 adet|170|5|60|
Tortilla|1 adet|140|4|45|dürüm lavaşı
Bazlama|1 adet|280|8|100|
Pide ekmeği|1 dilim|160|5|60|ramazan pidesi
Bagel|1 adet|250|10|90|
Hamburger ekmeği|1 adet|150|5|55|
Galeta|1 adet|30|1|8|
Grissini|1 adet|20|0.6|5|
Simit|1 adet|320|10|110|gevrek
Poğaça|1 adet|250|5|70|
Peynirli poğaça|1 adet|270|7|75|
Zeytinli poğaça|1 adet|260|5|75|
Açma|1 adet|280|5|75|
Çatal|1 adet|300|6|80|
Kruvasan|1 adet|230|4.5|55|croissant
Çikolatalı kruvasan|1 adet|300|5|70|
Pişi|1 adet|180|3|50|
Boyoz|1 adet|250|5|60|
Kumru|1 adet|500|25|250|
Gevrek tost|1 adet|420|18|180|
# Börek ve hamur işleri
Su böreği|1 porsiyon|370|13|150|börek
Sigara böreği|1 adet|90|3|30|
Kol böreği|1 dilim|300|9|100|
Kıymalı börek|1 dilim|320|12|100|
Peynirli börek|1 dilim|300|11|100|
Ispanaklı börek|1 dilim|260|8|100|
Patatesli börek|1 dilim|280|6|100|
Gözleme (peynirli)|1 adet|450|15|250|gözleme
Gözleme (patatesli)|1 adet|420|9|250|
Gözleme (kıymalı)|1 adet|500|20|250|
Katmer|1 adet|500|10|150|
Mantı|1 porsiyon|450|18|250|yoğurtlu mantı
Çiğ börek|1 adet|330|12|120|çibörek
Lahmacun|1 adet|250|11|120|
Kıymalı pide|1 adet|700|30|300|pide
Kaşarlı pide|1 adet|750|30|300|peynirli pide
Sucuklu pide|1 adet|780|32|300|
Kuşbaşılı pide|1 adet|720|38|300|
Karışık pide|1 adet|800|35|320|
Yumurtalı pide|1 adet|650|25|280|
Pide|1 dilim|90|4|38|pide dilimi
Etli ekmek|1 adet|650|30|300|
Kiş|1 dilim|350|10|120|quiche
Mantarlı kiş|1 dilim|340|10|120|
Ispanaklı kiş|1 dilim|320|11|120|
Poğaça (dereotlu)|1 adet|260|6|75|
Milföy börek|1 adet|200|5|60|milföy
Puf böreği|1 adet|180|5|50|
Paçanga böreği|1 adet|250|10|80|paçanga
Sandviç|1 adet|350|15|180|
# Çorbalar
Mercimek çorbası|1 kase|150|7|250|mercimek
Ezogelin çorbası|1 kase|150|6|250|ezogelin
Tavuk suyu çorba|1 kase|120|7|250|tavuk çorbası
Yayla çorbası|1 kase|130|5|250|yayla
Domates çorbası|1 kase|120|3|250|
Tarhana çorbası|1 kase|140|4|250|tarhana
İşkembe çorbası|1 kase|180|12|250|işkembe
Kelle paça çorbası|1 kase|200|15|250|paça
Sebze çorbası|1 kase|90|3|250|
Mantar çorbası|1 kase|140|3|250|kremalı mantar çorbası
Brokoli çorbası|1 kase|130|4|250|
Şehriye çorbası|1 kase|120|4|250|
Düğün çorbası|1 kase|170|9|250|
Toyga çorbası|1 kase|150|6|250|
Analı kızlı|1 kase|220|10|300|
Beyran|1 kase|350|25|400|
Çorba|1 kase|130|5|250|
# Etli yemekler
Izgara köfte|1 adet|65|4.5|25|köfte
Izgara köfte|1 porsiyon|390|27|150|
İnegöl köfte|1 adet|70|5|25|
İzmir köfte|1 porsiyon|420|25|300|
Kadınbudu köfte|1 adet|150|8|60|
Sulu köfte|1 porsiyon|300|18|300|
Kuru köfte|1 adet|60|4|20|
Çiğ köfte|1 porsiyon|250|7|150|
Çiğ köfte dürüm|1 adet|300|8|200|
İçli köfte|1 adet|200|8|80|
Dana biftek|100 g|220|27|100|biftek,bonfile
Antrikot|100 g|270|25|100|
Et sote|1 porsiyon|320|28|200|
Kuşbaşı et|100 g|250|26|100|kuşbaşı
Haşlama et|100 g|230|28|100|haşlama
Kavurma|100 g|350|25|100|
Kuzu pirzola|1 adet|150|9|50|pirzola
Kuzu incik|1 adet|500|45|250|incik
Tandır|1 porsiyon|500|40|200|kuzu tandır
Kuzu şiş|1 porsiyon|450|35|200|şiş kebap
Kıyma (pişmiş)|100 g|250|25|100|kıyma
Kıymalı patates|1 porsiyon|330|15|250|
Hünkar beğendi|1 porsiyon|550|30|350|
Ali nazik|1 porsiyon|500|30|300|
Testi kebabı|1 porsiyon|450|35|300|
Orman kebabı|1 porsiyon|420|30|350|
Tas kebabı|1 porsiyon|400|30|300|
Güveç|1 porsiyon|400|28|300|et güveç
Karnıyarık|1 adet|330|12|250|
Musakka|1 porsiyon|350|15|250|
Etli biber dolması|1 adet|150|7|130|dolma,biber dolması
Etli kabak dolması|1 adet|160|8|150|kabak dolması
Etli yaprak sarma|1 adet|45|2|25|
Lahana sarması|1 adet|60|3|40|
Ciğer tava|1 porsiyon|350|28|150|ciğer,arnavut ciğeri
Kokoreç|yarım ekmek|550|25|250|
Kelle|1 porsiyon|400|30|200|
# Kebaplar ve dışarıda
Adana kebap|1 porsiyon|650|35|300|adana,kebap
Urfa kebap|1 porsiyon|620|35|300|urfa
Beyti|1 porsiyon|750|38|350|
İskender|1 porsiyon|850|40|400|iskender kebap
Et döner|100 g|260|22|100|döner
Et döner ekmek arası|1 adet|600|30|300|döner ekmek
Et döner dürüm|1 adet|580|30|300|döner dürüm
Tavuk döner|100 g|200|22|100|
Tavuk döner dürüm|1 adet|550|30|300|tavuk dürüm,dürüm
Tavuk döner ekmek arası|1 adet|520|28|280|
Pilav üstü döner|1 porsiyon|700|35|400|
Pilav üstü tavuk|1 porsiyon|550|30|350|tavuklu pilav
Tantuni|1 adet|450|25|250|
Cağ kebabı|1 şiş|200|15|80|cağ
Kuzu şiş dürüm|1 adet|550|30|300|
Tavuk şiş|1 porsiyon|350|40|250|
Tavuk şiş dürüm|1 adet|500|32|300|
Kanat|1 adet|100|9|40|tavuk kanat
Islak hamburger|1 adet|300|12|130|
Midye dolma|1 adet|40|1.5|20|midye
Midye tava|1 porsiyon|450|20|200|
Kumpir|1 adet|750|20|500|
Balık ekmek|1 adet|450|25|300|
Mısır (haşlanmış)|1 adet|150|5|180|mısır,közlenmiş mısır
Kestane (kebap)|1 avuç|130|1.5|60|kestane
# Fast food
Hamburger|1 adet|500|25|220|burger
Cheeseburger|1 adet|550|28|230|
Double burger|1 adet|800|45|320|
Tavuk burger|1 adet|450|22|200|chicken burger
Patates kızartması|1 porsiyon|370|4|120|kızartma,patates
Patates kızartması (büyük)|1 porsiyon|500|6|170|
Nugget|1 adet|50|2.5|17|tavuk nugget
Pizza|1 dilim|280|12|110|
Pizza (bütün, orta)|1 adet|1700|72|700|bütün pizza
Margarita pizza|1 dilim|250|11|105|
Sosisli sandviç|1 adet|350|12|150|sosisli,hot dog
Kaşarlı tost|1 adet|300|13|130|tost
Karışık tost|1 adet|380|17|160|
Sucuklu tost|1 adet|400|17|160|
Kulüp sandviç|1 adet|550|30|250|club sandviç
Tavuk wrap|1 adet|450|25|250|wrap
Soğan halkası|1 porsiyon|330|4|110|
Sushi|1 adet|45|2|30|
Sushi roll|1 porsiyon|300|10|200|
Falafel|1 adet|57|2.3|17|
Burrito|1 adet|650|28|350|
Taco|1 adet|200|9|100|
Quesadilla|1 adet|500|22|200|
Noodle|1 porsiyon|450|12|300|erişte noodle
Köri (tavuklu)|1 porsiyon|500|30|350|köri,curry
Pad thai|1 porsiyon|600|20|350|
Fajita|1 porsiyon|500|35|350|
Sezar salata|1 kase|400|20|300|caesar salata
Ton balıklı salata|1 kase|300|25|300|
Tavuklu salata|1 kase|350|30|300|
# Tavuk
Tavuk göğsü (ızgara)|100 g|165|31|100|tavuk göğsü,tavuk göğüs,ızgara tavuk,tavuk
Tavuk göğsü (haşlanmış)|100 g|150|30|100|haşlanmış tavuk
Tavuk but (ızgara)|100 g|190|26|100|tavuk but,baget
Tavuk sote|1 porsiyon|300|30|250|
Tavuk haşlama|1 porsiyon|250|35|200|
Fırında tavuk|1 porsiyon|350|35|200|fırın tavuk
Tavuk kızartma|1 parça|300|20|120|kızarmış tavuk,çıtır tavuk
Tavuk şinitzel|1 adet|400|25|150|şinitzel,schnitzel
Tavuklu makarna|1 porsiyon|500|30|300|
Tavuk kavurma|1 porsiyon|380|32|200|
Çerkez tavuğu|1 porsiyon|350|25|150|
Tavuk göğsü (dilim, şarküteri)|1 dilim|12|2.3|10|
# Balık ve deniz ürünleri
Somon|100 g|210|22|100|somon ızgara
Levrek|1 porsiyon|260|40|200|levrek ızgara,balık
Çipura|1 porsiyon|260|38|200|çipura ızgara
Hamsi tava|1 porsiyon|400|25|200|hamsi
Hamsi buğulama|1 porsiyon|250|28|200|
Uskumru|1 porsiyon|400|35|200|
Palamut|1 porsiyon|350|40|200|
Sardalya|1 porsiyon|330|35|200|
İstavrit tava|1 porsiyon|380|30|200|istavrit
Mezgit|1 porsiyon|250|30|200|
Alabalık|1 porsiyon|300|40|200|
Ton balığı|1 kutu|100|22|75|ton,ton balığı konserve
Karides|100 g|100|21|100|
Kalamar tava|1 porsiyon|400|18|200|kalamar
Balık köftesi|1 adet|70|5|35|
# Şarküteri
Hindi füme|1 dilim|15|2.6|12|füme hindi,hindi dilim
Hindi fileto konserve|100 g|105|23|100|hindi fileto,hindi göğüs konserve,hindi konserve
Hindi salam|1 dilim|18|2|12|
Hindi jambon|1 dilim|15|2.5|12|jambon
Dana salam|1 dilim|30|1.8|12|salam
Macar salam|1 dilim|45|2|10|
Sucuk|1 dilim|45|2|10|
Sucuk|100 g|450|20|100|
Sosis|1 adet|90|4|35|
Pastırma|1 dilim|25|3.5|10|
Dana füme|1 dilim|20|3|10|
# Baklagil ve sebze yemekleri
Kuru fasulye|1 porsiyon|330|18|250|kurufasulye,etli kuru fasulye
Kuru fasulye (zeytinyağlı)|1 porsiyon|280|14|250|
Nohut yemeği|1 porsiyon|300|14|250|nohut,etli nohut
Barbunya|1 porsiyon|230|10|250|
Yeşil mercimek yemeği|1 porsiyon|250|14|250|mercimek yemeği
Taze fasulye|1 porsiyon|160|3|200|fasulye,zeytinyağlı fasulye
Etli taze fasulye|1 porsiyon|250|15|250|
İmam bayıldı|1 porsiyon|280|3|250|
Patlıcan musakka|1 porsiyon|350|15|250|
Türlü|1 porsiyon|200|6|250|
Ispanak|1 porsiyon|150|5|200|ıspanak yemeği
Kıymalı ıspanak|1 porsiyon|200|10|200|
Pırasa|1 porsiyon|160|3|200|zeytinyağlı pırasa
Kereviz|1 porsiyon|150|2|200|zeytinyağlı kereviz
Enginar|1 adet|180|4|200|zeytinyağlı enginar
Bamya|1 porsiyon|180|5|200|
Bezelye|1 porsiyon|200|8|250|bezelye yemeği
Patates yemeği|1 porsiyon|220|5|250|
Fırın patates|1 porsiyon|220|4|200|
Haşlanmış patates|1 adet|130|3|150|
Patates püresi|1 porsiyon|210|4|200|püre
Karnabahar|1 porsiyon|150|4|200|
Brokoli (haşlanmış)|1 kase|55|4|150|brokoli
Kabak yemeği|1 porsiyon|130|3|200|kabak
Mücver|1 adet|90|3|50|
Yaprak sarma|1 adet|40|0.7|20|sarma,zeytinyağlı sarma
Sebze sote|1 porsiyon|150|4|200|
Mantar sote|1 porsiyon|120|4|150|mantar
Fırında sebze|1 porsiyon|180|4|250|
Közlenmiş patlıcan|1 porsiyon|100|2|150|
Şakşuka|1 porsiyon|180|3|150|
# Pilav ve makarna
Pirinç pilavı|1 porsiyon|250|4|150|pilav,pirinç
Pirinç pilavı|1 yemek kaşığı|30|0.5|18|
Bulgur pilavı|1 porsiyon|210|6|150|bulgur
Şehriyeli pilav|1 porsiyon|260|5|150|
Nohutlu pilav|1 porsiyon|290|8|180|
İç pilav|1 porsiyon|320|8|180|
Esmer pirinç pilavı|1 porsiyon|220|5|150|esmer pirinç
Makarna|1 porsiyon|320|11|200|spagetti,penne
Makarna (haşlanmış)|100 g|158|5.8|100|
Tam buğday makarna|1 porsiyon|280|12|200|
Bolonez makarna|1 porsiyon|500|25|300|bolonez
Fettuccine alfredo|1 porsiyon|650|20|300|alfredo
Lazanya|1 porsiyon|450|25|300|
Erişte|1 porsiyon|300|10|200|
Kuskus|1 porsiyon|220|7|150|
Fırın makarna|1 porsiyon|450|18|250|
Risotto|1 porsiyon|400|10|300|
Kinoa|1 porsiyon|180|7|150|
# Salata ve meze
Çoban salata|1 kase|120|2|200|salata
Mevsim salata|1 kase|100|2|200|
Yeşil salata|1 kase|30|2|150|yağsız salata
Gavurdağı salatası|1 kase|200|3|200|gavurdağı
Kısır|1 porsiyon|200|5|150|
Patates salatası|1 porsiyon|220|4|200|
Makarna salatası|1 porsiyon|300|8|200|
Rus salatası|1 porsiyon|300|5|150|
Piyaz|1 porsiyon|250|10|200|
Cacık|1 kase|90|4|200|
Haydari|1 porsiyon|120|5|100|
Humus|1 porsiyon|170|8|100|
Babagannuş|1 porsiyon|120|2|100|
Ezme|1 porsiyon|60|1.5|100|acılı ezme
Atom|1 porsiyon|180|5|100|
Fava|1 porsiyon|150|8|100|
Tarama|1 yemek kaşığı|70|1|20|
Turşu|1 kase|20|1|100|
# Sebzeler (çiğ)
Domates|1 adet|22|1|120|
Salatalık|1 adet|23|1|150|hıyar
Yeşil biber|1 adet|5|0.2|20|biber
Kapya biber|1 adet|30|1|120|
Havuç|1 adet|25|0.6|60|
Marul|1 kase|10|0.8|60|
Roka|1 demet|10|1|40|
Maydanoz|1 demet|15|1.2|40|
Soğan|1 adet|40|1|100|
Avokado|1 adet|240|3|150|
Mısır konserve|1 yemek kaşığı|15|0.5|15|
# Meyveler
Elma|1 adet|80|0.4|150|
Yeşil elma|1 adet|75|0.4|150|
Muz|1 adet|105|1.3|120|
Portakal|1 adet|65|1.2|140|
Mandalina|1 adet|45|0.7|90|
Greyfurt|1 adet|80|1.5|250|
Armut|1 adet|100|0.6|170|
Ayva|1 adet|120|0.8|200|
Çilek|1 kase|48|1|150|
Çilek|1 adet|4|0.1|12|
Üzüm|1 kase|105|1|150|
Karpuz|1 dilim|90|1.8|300|
Kavun|1 dilim|70|1.6|200|
Kiraz|1 kase|95|1.6|150|
Vişne|1 kase|75|1.5|150|
Şeftali|1 adet|60|1.4|150|
Nektarin|1 adet|60|1.4|140|
Kayısı|1 adet|17|0.5|35|
Erik|1 adet|20|0.3|45|
Kivi|1 adet|42|0.8|70|
Nar|1 adet|130|2.5|250|
İncir|1 adet|37|0.4|50|
Ananas|1 dilim|40|0.4|80|
Mango|1 adet|200|2.8|330|
Böğürtlen|1 kase|65|2|150|
Yaban mersini|1 kase|85|1|150|blueberry
Dut|1 kase|65|2|150|
Hurma|1 adet|23|0.2|8|
Trabzon hurması|1 adet|120|1|170|cennet hurması
Meyve salatası|1 kase|120|1.5|200|
# Kuru meyve ve kuruyemiş
Kuru kayısı|1 adet|17|0.2|7|
Kuru incir|1 adet|50|0.6|20|
Kuru üzüm|1 yemek kaşığı|45|0.5|15|
Kuru erik|1 adet|20|0.2|8|
Medjool hurma|1 adet|66|0.4|24|
Ceviz içi|1 adet|30|0.7|5|ceviz
Badem|1 adet|7|0.25|1.2|
Fındık|1 adet|9|0.2|1.4|
Yer fıstığı|1 avuç|170|7|30|fıstık
Antep fıstığı|1 avuç|170|6|30|
Kaju|1 avuç|165|5|30|
Leblebi|1 avuç|110|6|30|
Ay çekirdeği|1 avuç|175|6|30|çekirdek
Kabak çekirdeği|1 avuç|170|9|30|
Karışık kuruyemiş|1 avuç|175|5|30|kuruyemiş
# Tatlılar
Baklava|1 dilim|170|2.5|40|
Fıstıklı baklava|1 dilim|180|3|40|
Şöbiyet|1 adet|200|3|45|
Künefe|1 porsiyon|600|12|200|
Kadayıf|1 porsiyon|400|5|120|tel kadayıf
Ekmek kadayıfı|1 porsiyon|450|5|120|
Tulumba|1 adet|60|0.5|20|
Lokma|1 adet|35|0.4|12|
Revani|1 dilim|300|4|100|
Şekerpare|1 adet|150|2|40|
Sütlaç|1 kase|250|6|200|fırın sütlaç
Kazandibi|1 porsiyon|260|6|150|
Tavuk göğsü tatlısı|1 porsiyon|260|7|150|
Muhallebi|1 kase|220|5|180|
Keşkül|1 kase|250|6|180|
Puding|1 kase|200|4|150|
Supangle|1 kase|300|5|180|
Aşure|1 kase|280|5|200|
Güllaç|1 porsiyon|200|5|150|
Kabak tatlısı|1 porsiyon|250|1|150|
Ayva tatlısı|1 adet|350|1|200|
İrmik helvası|1 porsiyon|300|4|100|helva
Un helvası|1 porsiyon|320|3|100|
Tahin helvası|1 dilim|210|5|40|
Lokum|1 adet|40|0|12|
Pişmaniye|1 porsiyon|120|1|25|
Dondurma|1 top|100|2|50|
Maraş dondurması|1 porsiyon|200|4|100|
Magnum|1 adet|260|3|80|külahlı dondurma,çubuk dondurma
Yaş pasta|1 dilim|350|5|100|pasta
Cheesecake|1 dilim|400|7|120|
Tiramisu|1 dilim|350|6|110|
Brownie|1 adet|250|3|60|
Profiterol|1 porsiyon|400|6|150|
Ekler|1 adet|200|3|60|
Sufle|1 adet|400|6|110|
Kek|1 dilim|250|4|60|
Muffin|1 adet|350|5|100|
Donut|1 adet|250|4|60|
Kurabiye|1 adet|80|1|18|
Un kurabiyesi|1 adet|90|1|18|
Cookie|1 adet|150|2|35|
Makaron|1 adet|90|1.5|20|
Tart|1 adet|300|4|90|
Waffle (soslu)|1 adet|550|8|200|
Krep (çikolatalı)|1 adet|350|7|150|
# Atıştırmalık ve paketli
Sütlü çikolata|1 bar|160|2|30|çikolata
Sütlü çikolata|1 kare|27|0.4|5|
Bitter çikolata|1 kare|55|0.8|10|bitter
Fındıklı çikolata|1 bar|170|2.5|30|
Gofret|1 adet|180|2|35|
Çikolatalı bar|1 adet|250|3|50|snickers,mars,twix
Bisküvi|1 adet|22|0.3|5|
Kremalı bisküvi|1 adet|50|0.5|11|
Çikolatalı bisküvi|1 paket|300|4|65|
Kraker|1 adet|10|0.2|2.5|
Kraker|1 paket|180|4|40|
Cips|1 paket|270|3|50|patates cipsi
Cips (büyük)|1 paket|560|6|105|
Mısır cipsi|1 paket|250|3.5|50|doritos
Patlamış mısır|1 kase|110|3|25|popcorn
Kek (paketli)|1 adet|170|2|40|
Kruvasan (paketli)|1 adet|200|3|45|
Pirinç patlağı|1 adet|35|0.7|9|
Protein bar|1 adet|200|20|60|
Granola bar|1 adet|130|2.5|30|müsli bar
Jelibon|1 paket|300|5|80|
Sakız|1 adet|5|0|2|
Lolipop|1 adet|50|0|13|lolipop şeker
Pestil|1 dilim|80|0.5|25|
Cevizli sucuk|1 adet|300|4|80|
# Soslar ve ekler
Zeytinyağı|1 yemek kaşığı|120|0|13|
Zeytinyağı|1 çay kaşığı|40|0|4.5|
Ayçiçek yağı|1 yemek kaşığı|120|0|13|yağ
Ketçap|1 yemek kaşığı|20|0.2|17|
Mayonez|1 yemek kaşığı|90|0.1|13|
Hardal|1 tatlı kaşığı|5|0.3|5|
Ranch sos|1 yemek kaşığı|65|0.2|15|
Barbekü sos|1 yemek kaşığı|30|0|17|
Nar ekşisi|1 yemek kaşığı|40|0|15|
Salça|1 yemek kaşığı|15|0.7|15|
Şeker|1 küp|18|0|4.5|küp şeker
Şeker|1 tatlı kaşığı|20|0|5|toz şeker
# Sıcak içecekler
Çay|1 bardak|2|0|100|demli çay,şekersiz çay
Çay (şekerli)|1 bardak|20|0|100|şekerli çay
Bitki çayı|1 fincan|2|0|200|ıhlamur,adaçayı,yeşil çay,papatya
Türk kahvesi|1 fincan|5|0.2|70|kahve,sade kahve
Türk kahvesi (orta şekerli)|1 fincan|30|0.2|70|orta şekerli kahve
Türk kahvesi (şekerli)|1 fincan|45|0.2|70|şekerli kahve
Filtre kahve|1 kupa|5|0.3|250|americano,sade filtre kahve
Espresso|1 adet|3|0.1|30|
Latte|1 adet|190|10|350|caffe latte
Cappuccino|1 adet|120|6|300|
Flat white|1 adet|110|6|200|
Mocha|1 adet|290|10|350|
Caramel macchiato|1 adet|250|9|350|
Sütlü kahve|1 kupa|80|4|250|
Hazır kahve (3ü1 arada)|1 paket|70|0.5|18|3ü1 arada,üçü bir arada,nescafe
Sıcak çikolata|1 kupa|250|8|250|
Salep|1 bardak|200|5|200|
Boza|1 bardak|200|2|200|
# Soğuk içecekler
Su|1 bardak|0|0|200|
Maden suyu|1 şişe|0|0|200|soda
Meyveli soda|1 şişe|60|0|200|
Kola|1 kutu|140|0|330|coca cola
Kola zero|1 kutu|1|0|330|zero,light kola,diyet kola
Gazoz|1 kutu|140|0|330|fanta,sprite
Ice tea|1 kutu|100|0|330|soğuk çay
Enerji içeceği|1 kutu|110|0|250|red bull,enerji
Meyve suyu|1 bardak|90|0.5|200|
Taze portakal suyu|1 bardak|90|1.4|200|portakal suyu
Limonata|1 bardak|100|0|200|
Şalgam|1 bardak|20|0.5|200|
Smoothie|1 bardak|180|3|300|
Milkshake|1 bardak|400|10|350|
Soğuk kahve|1 adet|200|6|350|iced latte,buzlu kahve
Frappe|1 adet|350|5|400|frappuccino
Proteinli süt|1 kutu|150|20|300|protein shake hazır
# Alkol
Bira|1 şişe|210|2|500|
Bira|1 kutu|150|1.5|330|
Şarap|1 kadeh|125|0|150|kırmızı şarap,beyaz şarap
Rakı|1 tek|125|0|50|
Rakı|1 duble|250|0|100|
Viski|1 tek|110|0|40|
Votka|1 tek|100|0|40|
Kokteyl|1 adet|200|0|200|
# Sporcu
Protein tozu|1 ölçek|120|24|30|whey,protein
Kreatin|1 ölçek|0|0|5|
Gainer|1 ölçek|380|15|100|
`;

export const FOODS = DATA.trim().split('\n').filter(l => l && !l.startsWith('#')).map((l, i) => {
  const [n, u, k, p, g, a] = l.split('|');
  return { id: 'b' + i, n, u, k: +k, p: +p || 0, g: +g || null, a: a ? a.split(',').map(x => x.trim()).filter(Boolean) : [] };
});

// MET değerleri: kcal = MET × kilo × saat
export const EXERCISES = [
  { id: 'yuruyus', n: 'Yürüyüş', met: 3.5 }, { id: 'tempolu', n: 'Tempolu yürüyüş', met: 5 },
  { id: 'kosu', n: 'Koşu', met: 8.3 }, { id: 'bant', n: 'Koşu bandı', met: 8 },
  { id: 'bisiklet', n: 'Bisiklet', met: 7.5 }, { id: 'kondisyon', n: 'Kondisyon bisikleti', met: 6.8 },
  { id: 'agirlik', n: 'Fitness', met: 5 }, { id: 'hiit', n: 'HIIT', met: 8 },
  { id: 'yuzme', n: 'Yüzme', met: 6 }, { id: 'eliptik', n: 'Eliptik', met: 5 },
  { id: 'kurek', n: 'Kürek', met: 7 }, { id: 'ip', n: 'İp atlama', met: 11 },
  { id: 'merdiven', n: 'Merdiven', met: 8 }, { id: 'futbol', n: 'Futbol', met: 7 },
  { id: 'basketbol', n: 'Basketbol', met: 6.5 }, { id: 'tenis', n: 'Tenis', met: 7.3 },
  { id: 'pilates', n: 'Pilates', met: 3 }, { id: 'yoga', n: 'Yoga', met: 2.5 },
  { id: 'dans', n: 'Dans', met: 5 }, { id: 'doga', n: 'Doğa yürüyüşü', met: 6 },
  { id: 'evisi', n: 'Ev işi', met: 3.3 }, { id: 'diger', n: 'Spor', met: 0 },
];
export const exById = id => EXERCISES.find(e => e.id === id) || EXERCISES[EXERCISES.length - 1];

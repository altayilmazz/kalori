# Kalori

Kişisel kalori takip uygulaması. Telefonda Safari'den açılıp ana ekrana eklenir.

- Alttaki mikrofona bas, ne yediğini söyle ("bir simit, 3 dilim hindi füme ve 80 gram hindi fileto konserve yedim"). Uygulama yemekleri bulup o güne ekler.
- "dün ..." dersen düne ekler. "40 dakika koştum" gibi sporları da anlar.
- Listede olmayan yemek için "Bulunamadı" der; Ekle > Yeni yemek ekle ile kendin eklersin.
- Geçmiş ekranı her günü ve başlangıçtan bu yana toplam kalori açığını / fazlasını gösterir.
- Ses, telefonun içinde çalışan bir Whisper modeliyle yazıya çevrilir (transformers.js). Model ilk mikrofon basışında bir kez indirilir (~80 MB), sonra internetsiz çalışır. Ayarlar'dan büyük model ya da iPhone'un kendi tanıması seçilebilir.
- Veriler yalnızca telefonda (tarayıcı hafızasında) tutulur. Ayarlar > Yedek ile dosyaya yedek alınabilir.

Dosyalar: `foods.js` yemek listesi, `parser.js` konuşma çözümleyici, `app.js` uygulama. Test: `node test/parser.test.mjs`.

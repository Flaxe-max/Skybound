# Skybound • Slingshot 1.3.0

Skybound.html dosyasını WebGL 2 destekli bir tarayıcıda aç. Kütüphane, görseller ve yazı tipi bu dosyanın içinde. Masaüstünde sunucu veya kurulum gerekmez. Mobil tarayıcıda yerel dosya çalıştırmaya izin verilmiyorsa bu dosyayı bir statik web sunucusunda aç. Oyun dikey ekran için tasarlandı.

## Oynanış

- TAP TO FLY ile kamera uçağın yanından arkasına geçer. Çekiş göstergesi geldiğinde aşağı çekerek gücü, çapraz çekerek yönü ayarla. Bıraktığında uçak fırlar. Kısa dokunuş hızlı fırlatır.
- Uçuşta kumandayı aşağı çekince burun yukarı kalkar. Tırmanırken yavaşlarsın. Yukarı itince burun aşağı iner ve dalışta hız kazanırsın. İrtifan azaldığında kumandayı geriye çek. Taş kemerlerin ortasından geç. Bir altın halkayı yakalamak 40 sikke ve hız kazandırır.
- Kontrol halkasına doğrudan dokunabilir ya da ekranın boş kısmında sürükleyebilirsin. Bıraktığında kumanda merkeze döner.
- Space ile hazırlan, tekrar Space ile tam güç fırlat. S veya ↓ ile tırman, W veya ↑ ile dal. A ve D veya sol ve sağ oklar ile dön. P veya Esc ile duraklat.
- Tur geliri, tam metreye indirilmiş mesafe ile gelir çarpanının çarpımının yuvarlanmış değerine halka bonusları eklenerek hesaplanır. ×2 o turun tamamını yalnızca bir kez ikiye katlar.
- SLINGSHOT kalkışa, PLANE kaldırma kuvvetine ve sürüklenmeye, INCOME uçuş başına gelire etki eder. Üçü de 15 seviyedir. Uçak seviyeleri 2, 3 ve 4 sırasıyla kanatları, kuyruğu ve pervaneyi takar. Sapan 3. seviyede altın ipe geçer.
- Üstteki uçak rozetine dokunarak filoyu aç. Kilitli karta dokununca gereken mesafe görünür. İlk rotada tek uçuşta 620 metreye ulaşınca UNIVERSE 2 sekmesinden Snow Finch seç. Karlı rotanın hedefi 1.250 metredir. Açılan görünümler aynı parça ve yükseltme kaydını kullanır.
- Rüzgâr okları uçağın sürükleneceği yönü gösterir. İlk uyarı 113 metrede gelir. Kumandayı okun tersine yatırarak kemerin merkezini koru. Düzlüğe çıkınca kumandayı bırak. Sert iniş ve kemer çarpışması parçalanmaya yol açar. Yumuşak inişte uçak sağlam kalır. Hasar bir sonraki uçuşa taşınmaz.

## Sky Pass ve sandıklar

Hangardaki yıldızdan ödül yoluna gir. Kartları parmağınla yana kaydır veya fare tekerleğini kullan. Her 100 XP bir kademe açar. Uçuş başına 10 XP, her 12 tam metre için 1 XP, her halka için 12 XP, yeni rekor için 20 XP ve bitiş için 45 XP kazanırsın. ×2 yalnızca sikke gelirini artırır.

Üst sıradaki 12 ödül ücretsizdir. Alt sıradaki Plus yolunu 18 oyun içi elmasla bir kez açabilirsin. Geçtiğin kademelerdeki Plus ödüllerini de toplayabilirsin. Her kart yalnızca bir kez alınır. Süre sınırı yoktur.

Üç uçuşta bir sandık birikir ve ücretsiz elmas hakların yenilenir. 12. kademeden sonra her 200 XP için ek sandık alırsın. OPEN ile içeriği görüp sandığa dokun. Normal sandık 120 sikke ve 2 elmas, her beşinci sandık 500 sikke ve 5 elmas verir. Her tam 100 XP için sandığa 30 sikke eklenir. Ek miktar en fazla 1.000 sikkedir. Ödül dokunduğun anda kayda geçer.

## Yerel sürüm

Kayıt tarayıcıda skybound.save.v1 anahtarıyla tutulur. HTML dosyasının yeri, tarayıcı profili veya site adresi değişirse önceki kayıt görünmeyebilir. Ayarlardan ses ve müzik düzeyi, titreşim ve ana arayüz dili değişir. Cihazdan seçtiğin ses dosyası oturum boyunca döngüde çalar. Müzik dosyası saklanmaz. Titreşim cihaz desteğine bağlıdır.

Bu sürümde reklam, hesap sunucusu, Discord daveti ve gerçek ödeme sağlayıcısı bulunmaz. Apple, Google ve Discord düğmeleri çevrimdışı durumunu gösterir. Teklif 3 oyun içi elmasla alınır. Paket geri yükleme yalnızca yerel kaydı kontrol eder. ×2 ücretsiz ve isteğe bağlıdır.

İlk etkileşimle menüde Sunlit Excursion başlar. İki rotada da fırlatmayla birlikte Launch Stinger çalar. Giriş 0–11 saniye sürer. Ardından 5–11 saniye aralığı uçuş bitene kadar tekrarlanır. İniş, çarpışma veya bitiş anında müzik doğrudan 11. saniyedeki kapanışa geçer. Ayarlardan seçilen müzik yalnızca menüye uygulanır. Ses kaynakları assets/AUDIO.md dosyasında yer alır. Önceki oyun kaydın ve Sky Pass ilerlemen korunur.

## Kaynaklar ve derleme

Node.js ve npm ile kaynak klasöründe aşağıdaki komutları kullanabilirsin. Bağımlılıkların ilk kurulumu için internet gerekir.

```sh
npm install
npm run build
npm test
npm run test:ui
```

Tarayıcı testleri yerel Chrome kullanır ve görüntüleri checks klasörüne yazar. Kamera ve ikinci evren testleri yalnızca geçici test profillerine örnek kayıt ekler. FeWare Engine açılış markasıdır. Oyun Three.js ve JavaScript ile çalışır.

| Dosya | Görev |
| --- | --- |
| src/main.js | Girdiler, durum geçişleri, ses ve sabit zaman adımı |
| src/boot.js | FeWare Engine animasyonu, yükleme aşamaları, ilk WebGL karesi |
| src/game.js | Fizik, ilerleme, kilitler, harcama ve ödüller |
| src/progress.js ve src/pass.js | XP, ödül yolları, sandık hesabı ve ekranları |
| src/chest.js | Üç boyutlu sandık, kapak ve sikke hareketi |
| src/impact.js | Parçalanma, sekme, duman, ateş ve kamera sarsıntısı |
| src/audio.js | Ses örnekleri, sapan gerginliği, yükseltmeler, hız tepkisi ve ses düzeyi |
| src/score.js | Menü, uçuş döngüsü ve kapanış geçişleri |
| tests/audio.mjs | 44,1 ve 48 kHz örnekleme hızlarında döngü, erken iniş ve yeniden fırlatma testi |
| src/rig.js | Uçak, iniş takımı, kanatlar, motor ve hareketli ipler |
| src/world.js | Hangar, rampa, orman, kar, sis, su, gölge ve kamera |
| src/ui.js ve src/style.css | Dikey arayüz, pencere kilidi ve rapor |
| src/symbols.js ve src/art.js | SVG çizimleri ve atlas koordinatları |
| assets/manifest.json | İkonlar, görseller ve 3D parça merkezleri |
| assets/icons | Ayrı kullanılabilecek vektör ikonlar |
| build.mjs | Tek HTML çıktısı, SVG ve manifest üretimi |

Three.js ve Barlow için dağıtım bildirimleri assets dizininde ve HTML çıktısında yer alır.

Bu paket web sürümüdür. GitHub üzerinden iOS ve Android derlemeleri ayrı bir aşama olarak planlandı. Mağaza ödemeleri, imzalama anahtarları ve yerel mobil paketler bu sürüme dahil değildir.

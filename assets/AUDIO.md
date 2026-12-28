# Skybound 1.3 • Ses kaynakları

## Efektler

Kenney RPG Audio ve UI Audio kaynaklı 16 ses, yerel ses arşivinden alındı. Kaynak paketlerin lisansı CC0 1.0. Sesler 24 kHz mono PCM WAV olarak düzenlendi. Oyun içindeki hız, ses düzeyi, filtre ve zamanlama ayarları src/audio.js içinde.

| Oyun dosyaları | Kaynak adları |
| --- | --- |
| click, latch | ui_click, ui_switch |
| wood, strain, thump | bow_draw, bow_creak_2, arrow_hit |
| burst, cloth | armor_flesh_2, armor_flesh_1 |
| dirt, skid, stone | step_dirt_1, step_grass_1, step_stone_2 |
| metal, clank, lid | sword_parry, sword_block, sword_hit |
| glint, snap, swipe | sword_draw, sword_swing, sword_swing_heavy |

Rüzgâr sesi filtrelenmiş gürültüden, pervane sesi tekrarlanan darbe örneğinden üretilir. Çarpışma sesi darbe, sürtünme ve metal örneklerinin karışımıdır. Bunlar uçak saha kaydı değildir.

## Müzik

İki MP3 proje sahibi tarafından sağlandı. Kenney lisansı bu parçalara uygulanmaz. Dosyalar yeniden kodlanmadan HTML içine gömülür.

| Dosya | Kullanım |
| --- | --- |
| Sunlit Excursion.mp3 | Hangar ve menülerde ilk etkileşimden sonra sürekli çalar. |
| Launch Stinger.mp3 | Fırlatmada sıfırdan başlar. İlk 11 saniyeden sonra 5–11 aralığı tekrarlanır. Uçuş bitince 11. saniyeden parçanın sonuna kadar bir kez çalar. |

Web Audio döngüyü kendi ses saatinde yürütür. Döngünün son 8 milisaniyesindeki geçiş yalnızca bellekte yumuşatılır. Duraklatma müziği de duraklatır. Kapanış bittiğinde menü müziği geri gelir. Bu sırada yeni bir kalkış olursa yeni uçuşun girişi öncelik alır. Ayarlardan seçilen kişisel parça yalnızca menü müziğini değiştirir.

Sapan gerilirken ahşap ve gergin ip sesleri üst üste çalar. Çekiş gücü arttıkça ip sesi tizleşir. Her beşte birlik artışta kısa bir mekanik ses, tam gerginlikte ise bir kilit sesi duyulur. Yükseltmelerde sapan için ahşap, uçak için metal, gelir için sikke sesleri öne çıkar.

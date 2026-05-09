const fs = require('fs');

const topics = ['Genel Kültür', 'Futbol', 'Sinema', 'Oyun', 'Dizi', 'Spor'];
const db = {};

// === GENEL KÜLTÜR ===
// En popüler (en düşük puan) → En nadir (en yüksek puan) sıralı
db['Genel Kültür'] = {
  p1: [
    { q: "Türkiye'de en çok ziyaret edilen turistik yerler", a: [
      { text: "Sultanahmet", points: 10 },  // En popüler
      { text: "Pamukkale", points: 20 },
      { text: "Efes Antik Kenti", points: 30 },
      { text: "Kapadokya", points: 40 },
      { text: "Safranbolu", points: 50 },
      { text: "Anıtkabir", points: 60 }  // En nadir
    ]},
    { q: "Dünyanın en kalabalık ülkeler", a: [
      { text: "Çin", points: 10 },
      { text: "Hindistan", points: 20 },
      { text: "ABD", points: 30 },
      { text: "Endonezya", points: 40 },
      { text: "Pakistan", points: 50 },
      { text: "Brezilya", points: 60 }
    ]},
    { q: "Türk mutfağının meşhur yemekleri", a: [
      { text: "Döner", points: 10 },
      { text: "Köfte", points: 20 },
      { text: "Lahmacun", points: 30 },
      { text: "Baklava", points: 40 },
      { text: "Mantı", points: 50 },
      { text: "Pide", points: 60 }
    ]},
    { q: "Türkiye'de en çok satılan araba markaları", a: [
      { text: "Renault", points: 10 },
      { text: "Fiat", points: 20 },
      { text: "Volkswagen", points: 30 },
      { text: "Hyundai", points: 40 },
      { text: "Toyota", points: 50 },
      { text: "Peugeot", points: 60 }
    ]},
    { q: "Dünyanın en büyük okyanusları", a: [
      { text: "Pasifik Okyanusu", points: 10 },
      { text: "Atlantik Okyanusu", points: 20 },
      { text: "Hint Okyanusu", points: 30 },
      { text: "Akdeniz", points: 40 },
      { text: "Karayip Denizi", points: 50 },
      { text: "Kuzey Buz Denizi", points: 60 }
    ]},
    { q: "Türkiye'nin komşu ülkeleri", a: [
      { text: "Yunanistan", points: 10 },
      { text: "Bulgaristan", points: 20 },
      { text: "İran", points: 30 },
      { text: "Irak", points: 40 },
      { text: "Gürcistan", points: 50 },
      { text: "Ermenistan", points: 60 }
    ]},
    { q: "Dünya kıtaları", a: [
      { text: "Avrupa", points: 10 },
      { text: "Asya", points: 20 },
      { text: "Afrika", points: 30 },
      { text: "Kuzey Amerika", points: 40 },
      { text: "Güney Amerika", points: 50 },
      { text: "Antarktika", points: 60 }
    ]},
    { q: "Türkiye'de en çok yetiştirilen meyveler", a: [
      { text: "Elma", points: 10 },
      { text: "Üzüm", points: 20 },
      { text: "Portakal", points: 30 },
      { text: "Karpuz", points: 40 },
      { text: "Çilek", points: 50 },
      { text: "Kiraz", points: 60 }
    ]},
    { q: "Tarihteki ünlü liderler", a: [
      { text: "Atatürk", points: 10 },
      { text: "Napolyon", points: 20 },
      { text: "Hitler", points: 30 },
      { text: "Churchill", points: 40 },
      { text: "Lenin", points: 50 },
      { text: "Gandhi", points: 60 }
    ]},
    { q: "Türkiye'nin en kalabalık illeri", a: [
      { text: "İstanbul", points: 10 },
      { text: "Ankara", points: 20 },
      { text: "İzmir", points: 30 },
      { text: "Bursa", points: 40 },
      { text: "Adana", points: 50 },
      { text: "Konya", points: 60 }
    ]}
  ],
  p2: [
    { q: "Türkiye'nin başkenti neresidir?", a: "Ankara" },
    { q: "Dünyanın en büyük gezegeni hangisidir?", a: "Jüpiter" },
    { q: "Mona Lisa tablosu hangi müzededir?", a: "Louvre Müzesi" },
    { q: "Türkiye Cumhuriyeti kaç yılında kurulmuştur?", a: "1923" },
    { q: "Dünya kaç yılında keşfedilmiştir?", a: "1492" },
    { q: "Türkiye'nin en yüksek dağı hangisidir?", a: "Ağrı Dağı" },
    { q: "Fransa'nın başkenti neresidir?", a: "Paris" },
    { q: "Dünya'nın uydusunun adı nedir?", a: "Ay" },
    { q: "İstanbul'un fethi kaç yılında olmuştur?", a: "1453" },
    { q: "Osmanlı İmparatorluğu kaç yılında kurulmuştur?", a: "1299" }
  ],
  p3: [
    { q: "Asur İmparatorluğu'nun yerleşim yeri olarak kullanılan, ilk yerleşim MÖ 3000'lere dayanan bölge", word: "CAPPADOCIA" },
    { q: "UNESCO Dünya Mirası listesinde yer alan, antik Hierapolis kenti ile ünlü beyaz travertenler", word: "PAMUKKALE" },
    { q: "Dünyanın yedi harikasından biri olan, antik Apollon tapınağının bulunduğu yer", word: "EFES" },
    { q: "160 yıl boyunca çan sesleriyle namaz vakitlerini duyuran, 4 minareli anıtsal yapı", word: "SULTANAHMET" },
    { q: "Kurtuluş Savaşı'nın ardından 1954'te ziyarete açılan, 238 basamaklı anıt mezar", word: "ANITKABIR" },
    { q: "1462-1853 yılları arasında 4 yüzyıl boyunca Osmanlı sultanlarının ikamet ettiği saray", word: "TOPKAPI" },
    { q: "Göbekli Tepe'nin 30 km kuzeydoğusunda, 2012'de UNESCO listesine eklenen höyük", word: "GOBEKLI" },
    { q: "Avrupa'da korunan alanlar arasında kentsel dokusu ile dikkat çeken Osmanlı dönemi ilçesi", word: "SAFRANBOLU" },
    { q: "Batı ile Doğu'yu birbirine bağlayan, Boğaz'ın iki yakasında kurulu tarihi yarımada", word: "ISTANBUL" },
    { q: "Hititler döneminde 'Ankuwa' olarak bilinen, 1923'te başkent ilan edilen şehir", word: "ANKARA" },
    { q: "MÖ 3000-1000 yılları arasında yaşamış, Truva Savaşı'nın yaşandığı antik kent", word: "TROYA" },
    { q: "Mavi Laguna olarak bilinen, Türkiye'nin en popüler Yelken Federasyonu merkezi", word: "FETHIYE" }
  ],
  p4: [
    { q: "Tarihteki en etkili icatlar", a: [
      { text: "Tekerlek", points: 10 },
      { text: "Yazı", points: 20 },
      { text: "Elektrik", points: 30 },
      { text: "Buhar Makinesi", points: 40 },
      { text: "İnternet", points: 50 },
      { text: "Telefon", points: 60 }
    ]},
    { q: "Dünyanın en zor dilleri", a: [
      { text: "Fince", points: 10 },
      { text: "Macarca", points: 20 },
      { text: "Mandarin Çince", points: 30 },
      { text: "Japonca", points: 40 },
      { text: "Korece", points: 50 },
      { text: "Arapça", points: 60 }
    ]},
    { q: "Türkiye'den UNESCO Dünya Mirası siteleri", a: [
      { text: "Safranbolu", points: 10 },
      { text: "Kaplıcalar", points: 20 },
      { text: "Troya", points: 30 },
      { text: "İstanbul Tarihi Alanları", points: 40 },
      { text: "Ani", points: 50 },
      { text: "Göbekli Tepe", points: 60 }
    ]}
  ]
};

// === FUTBOL ===
db['Futbol'] = {
  p1: [
    { q: "Dünya Kupası kazanmış ülkeler", a: [
      { text: "Brezilya", points: 10 },
      { text: "Almanya", points: 20 },
      { text: "İtalya", points: 30 },
      { text: "Arjantin", points: 40 },
      { text: "Fransa", points: 50 },
      { text: "Uruguay", points: 60 }
    ]},
    { q: "Şampiyonlar Ligi'nin gol kralı oyuncular", a: [
      { text: "Messi", points: 10 },
      { text: "Cristiano Ronaldo", points: 20 },
      { text: "Raul", points: 30 },
      { text: "Lewandowski", points: 40 },
      { text: "Benzema", points: 50 },
      { text: "Van Nistelrooy", points: 60 }
    ]},
    { q: "Süper Lig şampiyon takımları", a: [
      { text: "Galatasaray", points: 10 },
      { text: "Fenerbahçe", points: 20 },
      { text: "Beşiktaş", points: 30 },
      { text: "Trabzonspor", points: 40 },
      { text: "Bursaspor", points: 50 },
      { text: "Ankaragücü", points: 60 }
    ]},
    { q: "Dünyanın en pahalı transferler", a: [
      { text: "Neymar", points: 10 },
      { text: "Mbappe", points: 20 },
      { text: "C.Ronaldo", points: 30 },
      { text: "Bale", points: 40 },
      { text: "Dembele", points: 50 },
      { text: "Joao Felix", points: 60 }
    ]},
    { q: "En çok kırmızı kart gören futbolcular", a: [
      { text: "Sergio Ramos", points: 10 },
      { text: "Javier Zanetti", points: 20 },
      { text: "Edgar Davids", points: 30 },
      { text: "Rafael Marquez", points: 40 },
      { text: "Bourc", points: 50 },
      { text: "Santal", points: 60 }
    ]},
    { q: "Premier Lig gol kralları", a: [
      { text: "Alan Shearer", points: 10 },
      { text: "Harry Kane", points: 20 },
      { text: "Wayne Rooney", points: 30 },
      { text: "Andy Cole", points: 40 },
      { text: "Thierry Henry", points: 50 },
      { text: "Sergio Aguero", points: 60 }
    ]},
    { q: "FIFA Yılın Oyuncusu ödülü alanlar", a: [
      { text: "Messi", points: 10 },
      { text: "Cristiano Ronaldo", points: 20 },
      { text: "Neymar", points: 30 },
      { text: "Modric", points: 40 },
      { text: "Iniesta", points: 50 },
      { text: "Xavi", points: 60 }
    ]},
    { q: "Dünya Kupası'nın gol kralları", a: [
      { text: "Klose", points: 10 },
      { text: "Ronaldo", points: 20 },
      { text: "Pele", points: 30 },
      { text: "Messi", points: 40 },
      { text: "Klind", points: 50 },
      { text: "Fontaine", points: 60 }
    ]},
    { q: "Türkiye'de en çok forma giyen oyuncular", a: [
      { text: "Metin Oktay", points: 10 },
      { text: "Alex de Souza", points: 20 },
      { text: "Emre Belözoğlu", points: 30 },
      { text: "Arda Turan", points: 40 },
      { text: "Rıza Çalımbay", points: 50 },
      { text: "Seyhan Yildiz", points: 60 }
    ]},
    { q: "Avrupa Şampiyonası kazanan ülkeler", a: [
      { text: "Almanya", points: 10 },
      { text: "İspanya", points: 20 },
      { text: "Fransa", points: 30 },
      { text: "İtalya", points: 40 },
      { text: "Portekiz", points: 50 },
      { text: "Hollanda", points: 60 }
    ]}
  ],
  p2: [
    { q: "2002 Dünya Kupası nerede düzenlenmiştir?", a: "Japonya ve Güney Kore" },
    { q: "Galatasaray hangi yıl UEFA Kupası'nı kazanmıştır?", a: "2000" },
    { q: "Fenerbahçe kaç yılında şampiyon olmuştur?", a: "2014" },
    { q: "Beşiktaş kaç kez şampiyon olmuştur?", a: "16" },
    { q: "Türkiye millî takımı kaç kez Dünya Kupası'na katılmıştır?", a: "3" },
    { q: "FIFA'nın kuruluş yılı nedir?", a: "1904" },
    { q: "La Liga'nın en çok gol atan oyuncusu kimdir?", a: "Messi" },
    { q: "Dünya Kupası kaç yılda bir düzenlenir?", a: "4" },
    { q: "İlk Türk futbolcu kimdir?", a: "Nurettin Ahmet" },
    { q: "Süper Lig kaç takımlıdır?", a: "18" }
  ],
  p3: [
    { q: "Latince 'poena' (ceza) kelimesinden türeyen, 12 yard (11m) uzaklıktan yapılan vuruş", word: "PENALTI" },
    { q: "FIFA kurallarına göre oyun alanının köşe bayrak direklerinin bulunduğu bölge", word: "KORNER" },
    { q: "Defansif oyuncu ile kaleci arasında kalan, ofsayt bayrağı kaldırılan pozisyon", word: "OFSAYT" },
    { q: "Oyuncuya gösterilen 5 dakikalık oyun durdurma cezası, birikimde ikinci kez gösterilirse maçtan çıkarma", word: "SARI KART" },
    { q: "Futbolcuların sahada koştuğu, en az 40 bin kapasiteli, tribünleri çevreleyen yapı", word: "STADYUM" },
    { q: "Oyunun kurallarını uygulayan, siyah forma giyen, saha içi tek yetkili kişi", word: "HAKEM" },
    { q: "Ciddi ihlal sonrası gösterilen, oyuncunun oyunu terk etmesini zorunlu kılan kırmızı kart", word: "KIRMIZI KART" },
    { q: "11 oyuncunun birlikte mücadele ettiği, saha içi organizasyonu sağlayan grup", word: "TAKIM" },
    { q: "Maç boyunca takımın iç ve dış politikalarını belirleyen, oyuncuların liderliğini yapan kişi", word: "KAPTAN" },
    { q: "Tek başına veya takımın parçası olarak sahada topla oynayan, maçı oluşturan birey", word: "OYUNCU" },
    { q: "Kaleye en yakın noktadan atılan, maçın skorunu değiştiren en değerli aksiyon", word: "GOL" },
    { q: "Dünya genelinde en çok takip edilen, 11 kişilik takımlarla oynanan top oyunu", word: "FUTBOL" }
  ],
  p4: [
    { q: "Ballon d'Or kazanan son oyuncular", a: [
      { text: "Messi", points: 10 },
      { text: "Ronaldo", points: 20 },
      { text: "Modric", points: 30 },
      { text: "Benzema", points: 40 },
      { text: "Vini Jr", points: 50 },
      { text: "Haaland", points: 60 }
    ]},
    { q: "Premier Lig şampiyon takımları", a: [
      { text: "Manchester United", points: 10 },
      { text: "Liverpool", points: 20 },
      { text: "Arsenal", points: 30 },
      { text: "Manchester City", points: 40 },
      { text: "Chelsea", points: 50 },
      { text: "Tottenham", points: 60 }
    ]},
    { q: "En iyi Türk futbolcuları", a: [
      { text: "Metin Oktay", points: 10 },
      { text: "Lefter", points: 20 },
      { text: "Arda Turan", points: 30 },
      { text: "Turgay", points: 40 },
      { text: "Ertuğrul", points: 50 },
      { text: "Şenol Güneş", points: 60 }
    ]}
  ]
};

// === SİNEMA ===
db['Sinema'] = {
  p1: [
    { q: "Oscar ödüllü yönetmenler", a: [
      { text: "Steven Spielberg", points: 10 },
      { text: "Christopher Nolan", points: 20 },
      { text: "Martin Scorsese", points: 30 },
      { text: "James Cameron", points: 40 },
      { text: "Quentin Tarantino", points: 50 },
      { text: "Alfred Hitchcock", points: 60 }
    ]},
    { q: "En çok gişe yapan filmler", a: [
      { text: "Avatar", points: 10 },
      { text: "Titanic", points: 20 },
      { text: "Avengers Endgame", points: 30 },
      { text: "Star Wars", points: 40 },
      { text: "Jurassic Park", points: 50 },
      { text: "Lion King", points: 60 }
    ]},
    { q: "Türk sinemasının meşhur oyuncuları", a: [
      { text: "Kemal Sunal", points: 10 },
      { text: "Şener Şen", points: 20 },
      { text: "Ajda Pekkan", points: 30 },
      { text: "Adile Naşit", points: 40 },
      { text: "Tarık Akan", points: 50 },
      { text: "Mithat Mom", points: 60 }
    ]},
    { q: "En iyi Türk filmleri", a: [
      { text: "Masumiyet", points: 10 },
      { text: "G.O.R.A.", points: 20 },
      { text: "Uzak", points: 30 },
      { text: "inek Şaban", points: 40 },
      { text: "Yok Artık", points: 50 },
      { text: "Köpek", points: 60 }
    ]},
    { q: "Marvel süper kahramanları", a: [
      { text: "Spider-Man", points: 10 },
      { text: "Iron Man", points: 20 },
      { text: "Captain America", points: 30 },
      { text: "Thor", points: 40 },
      { text: "Hulk", points: 50 },
      { text: "Black Panther", points: 60 }
    ]},
    { q: "Tarantino filmleri", a: [
      { text: "Pulp Fiction", points: 10 },
      { text: "Kill Bill", points: 20 },
      { text: "Inglourious Basterds", points: 30 },
      { text: "Django Unchained", points: 40 },
      { text: "Reservoir Dogs", points: 50 },
      { text: "Once Upon a Time", points: 60 }
    ]},
    { q: "En iyi bilim kurgu film serileri", a: [
      { text: "Star Wars", points: 10 },
      { text: "Star Trek", points: 20 },
      { text: "Matrix", points: 30 },
      { text: "Terminator", points: 40 },
      { text: "Back to the Future", points: 50 },
      { text: "Alien", points: 60 }
    ]},
    { q: "Türk komedi aktörleri", a: [
      { text: "Kemal Sunal", points: 10 },
      { text: "Şener Şen", points: 20 },
      { text: "Tuncel Kurtiz", points: 30 },
      { text: "Adile Naşit", points: 40 },
      { text: "Mahir İpek", points: 50 },
      { text: "Mithat Mom", points: 60 }
    ]},
    { q: "Harry Potter karakterleri", a: [
      { text: "Harry Potter", points: 10 },
      { text: "Hermione Granger", points: 20 },
      { text: "Ron Weasley", points: 30 },
      { text: "Voldemort", points: 40 },
      { text: "Dumbledore", points: 50 },
      { text: "Snape", points: 60 }
    ]},
    { q: "Popüler diziler", a: [
      { text: "Squid Game", points: 10 },
      { text: "Stranger Things", points: 20 },
      { text: "Breaking Bad", points: 30 },
      { text: "Wednesday", points: 40 },
      { text: "The Crown", points: 50 },
      { text: "House of Dragon", points: 60 }
    ]}
  ],
  p2: [
    { q: "Matrix filminin yönetmeni kimdir?", a: "Wachowski Kardeşler" },
    { q: "Gora filminde Arif karakterini kim oynamıştır?", a: "Cem Yılmaz" },
    { q: "Titanic filminde Leonardo DiCaprio'nun partneri kimdir?", a: "Kate Winslet" },
    { q: "Star Wars'un yönetmeni kimdir?", a: "George Lucas" },
    { q: "Harry Potter serisinin yazarı kimdir?", a: "J.K. Rowling" },
    { q: "The Godfather'da Marlon Brando'nun rolü nedir?", a: "Don Vito Corleone" },
    { q: "Hangi filmde 'I'll be back' repliği geçer?", a: "Terminator" },
    { q: "Vizontele Tubi'yi kim yönetmiştir?", a: "Yılmaz Erdoğan" },
    { q: "Avatar hangi yıl vizyona girmiştir?", a: "2009" },
    { q: "Türkiye'nin ilk Oscar adayı film hangisidir?", a: "Mucize" }
  ],
  p3: [
    { q: "1994'te Cannes'da En İyi Yönetmen ödülü alan, yönetmenliğini de yaptığı filmde diyalog yazımınınağır", word: "TARANTINO" },
    { q: "Vincent Vega ve Jules Winnfield karakterlerinin geçtiği, 'Royale with Cheese' sahnesinin filmi", word: "PULP FICTION" },
    { q: "The Bride kod adlı karakterin intikam yolculuğunu anlatan, ikonik anime referansları içeren film", word: "KILL BILL" },
    { q: "Amerikan İç Savaşı döneminde köle ticaretini konu alan, Christoph Waltz'un Oscar kazandığı film", word: "DJANGO" },
    { q: "Davaro, Süleyman the Bad ve Şaban karakterleriyle Türk komedininin символу", word: "KEMAL SUNAL" },
    { q: "İçtimai meseleleri ustalıkla ele alan, Beyoğlu, Çıplak ve Uzak filmlerinin yönetmeni", word: "SENER ŞEN" },
    { q: "2009'da vizyona giren, Pandora'nın kutusu açıldığında mitolojik yaratıkların dünyayı işgal ettiği film", word: "AVATAR" },
    { q: "1997'de batışı sırasında 1500'den fazla kişinin öldüğü, Titanic gemisinin kaçınılmaz sonunu anlatan film", word: "TITANIC" },
    { q: "Peter Parker'ın kimliğini bilen, yapay örümcek ipi fırlatan, Marvel'ın en ikonik süper kahramanı", word: "SPIDER-MAN" },
    { q: "Tony Stark'ın icat ettiği, yapay zeka ve metal zırh kombinasyonuyla oluşturulan süper kahraman", word: "IRON MAN" },
    { q: "Hogwarts çocuklarının sihirli okul maceralarını anlatan, J.K. Rowling'in kaleme aldığı seri", word: "HARRY POTTER" },
    { q: "Tom Riddle'ın gerçek adı olan, karanlık büyü ustası, 'He Who Must Not Be Named'", word: "VOLDEMORT" }
  ],
  p4: [
    { q: "1990'ların en iyi filmleri", a: [
      { text: "Forrest Gump", points: 10 },
      { text: "Pulp Fiction", points: 20 },
      { text: "The Matrix", points: 30 },
      { text: "Fight Club", points: 40 },
      { text: "Shawshank Redemption", points: 50 },
      { text: "Saving Private Ryan", points: 60 }
    ]},
    { q: "En iyi film müzikleri", a: [
      { text: "Star Wars Theme", points: 10 },
      { text: "Titanic - My Heart", points: 20 },
      { text: "The Godfather Theme", points: 30 },
      { text: "Psycho", points: 40 },
      { text: "Inception", points: 50 },
      { text: "Schindler's List", points: 60 }
    ]},
    { q: "Tüm zamanların en iyi Türk filmleri", a: [
      { text: "Uzak", points: 10 },
      { text: "Masumiyet", points: 20 },
      { text: "Yol", points: 30 },
      { text: "Suspended Step", points: 40 },
      { text: "Welcome to the App", points: 50 },
      { text: "Butterfly's Dream", points: 60 }
    ]}
  ]
};

// === OYUN ===
db['Oyun'] = {
  p1: [
    { q: "En çok satan oyun konsolları", a: [
      { text: "PlayStation 2", points: 10 },
      { text: "Nintendo DS", points: 20 },
      { text: "Game Boy", points: 30 },
      { text: "PlayStation 4", points: 40 },
      { text: "Xbox 360", points: 50 },
      { text: "Wii", points: 60 }
    ]},
    { q: "Efsanevi RPG oyunları", a: [
      { text: "Final Fantasy VII", points: 10 },
      { text: "The Witcher 3", points: 20 },
      { text: "Skyrim", points: 30 },
      { text: "Persona 5", points: 40 },
      { text: "Mass Effect 2", points: 50 },
      { text: "Dragon Age Origins", points: 60 }
    ]},
    { q: "En popüler espor oyunları", a: [
      { text: "League of Legends", points: 10 },
      { text: "CS:GO", points: 20 },
      { text: "Valorant", points: 30 },
      { text: "Dota 2", points: 40 },
      { text: "Fortnite", points: 50 },
      { text: "PUBG", points: 60 }
    ]},
    { q: "Mario evreni karakterleri", a: [
      { text: "Mario", points: 10 },
      { text: "Luigi", points: 20 },
      { text: "Princess Peach", points: 30 },
      { text: "Bowser", points: 40 },
      { text: "Yoshi", points: 50 },
      { text: "Toad", points: 60 }
    ]},
    { q: "PlayStation özel oyunları", a: [
      { text: "God of War", points: 10 },
      { text: "Uncharted", points: 20 },
      { text: "Spider-Man", points: 30 },
      { text: "The Last of Us", points: 40 },
      { text: "Gran Turismo", points: 50 },
      { text: "Metal Gear Solid", points: 60 }
    ]},
    { q: "Steam'in en çok oynanan oyunları", a: [
      { text: "Counter-Strike 2", points: 10 },
      { text: "Dota 2", points: 20 },
      { text: "PUBG", points: 30 },
      { text: "Apex Legends", points: 40 },
      { text: "GTA V", points: 50 },
      { text: "Rust", points: 60 }
    ]},
    { q: "En iyi mobil oyunlar", a: [
      { text: "Clash of Clans", points: 10 },
      { text: "Candy Crush", points: 20 },
      { text: "Pokémon GO", points: 30 },
      { text: "PUBG Mobile", points: 40 },
      { text: "Free Fire", points: 50 },
      { text: "CrossFire", points: 60 }
    ]},
    { q: "Nintendo Switch popüler oyunları", a: [
      { text: "Mario Kart 8", points: 10 },
      { text: "Zelda BOTW", points: 20 },
      { text: "Super Mario Odyssey", points: 30 },
      { text: "Animal Crossing", points: 40 },
      { text: "Super Smash Bros", points: 50 },
      { text: "Pokemon Scarlet", points: 60 }
    ]},
    { q: "Türkiye'de en çok oynanan oyunlar", a: [
      { text: "Valorant", points: 10 },
      { text: "League of Legends", points: 20 },
      { text: "CS:GO", points: 30 },
      { text: "Fortnite", points: 40 },
      { text: "Minecraft", points: 50 },
      { text: "GTA V", points: 60 }
    ]},
    { q: "En zor video oyunları", a: [
      { text: "Dark Souls", points: 10 },
      { text: "Super Meat Boy", points: 20 },
      { text: "Celeste", points: 30 },
      { text: "Cuphead", points: 40 },
      { text: "Hades", points: 50 },
      { text: "Rogue Legacy", points: 60 }
    ]}
  ],
  p2: [
    { q: "Minecraft'ı kim oluşturmuştur?", a: "Markus Persson (Notch)" },
    { q: "League of Legends hangi şirket tarafından geliştirilmiştir?", a: "Riot Games" },
    { q: "GTA serisinin yapımcısı kimdir?", a: "Rockstar Games" },
    { q: "PlayStation'ı hangi şirket üretmiştir?", a: "Sony" },
    { q: "World of Warcraft hangi şirketin oyunudur?", a: "Blizzard Entertainment" },
    { q: "Nintendo'nun kuruluş yılı nedir?", a: "1889" },
    { q: "The Legend of Zelda serisinin yapımcısı kimdir?", a: "Shigeru Miyamoto" },
    { q: "CS:GO kaç yılında çıkmıştır?", a: "2012" },
    { q: "Fortnite hangi şirkete aittir?", a: "Epic Games" },
    { q: "Steam'in sahibi kimdir?", a: "Valve Corporation" }
  ],
  p3: [
    { q: "İsveçli geliştirici Notch'un 2011'de piyasaya sürdüğü, blok tabanlı sandbox oyunu", word: "MINECRAFT" },
    { q: "1994'tte Sony tarafından piyasaya sürülen, oyun endüstrisinde devrim yaratan ev konsolu", word: "PLAYSTATION" },
    { q: "1889'da Nintendo Karuta Company olarak kurulan, Mario ve Zelda serilerinin ev sahibi", word: "NINTENDO" },
    { q: "Bilgisayarlarda metin girmek için kullanılan, QWERTY düzenine sahip giriş aygıtı", word: "KLAVYE" },
    { q: "Ev kullanımı için tasarlanan, TV'ye bağlanarak oyun oynatabilen elektronik cihaz", word: "KONSOL" },
    { q: "Oyun kontrolleri için kullanılan, genellikle iki analog çubuk ve tuş takımına sahip cihaz", word: "JOYSTICK" },
    { q: "1989'da piyasaya sürülen, tek ekranlı taşınabilir oyun konsolu, Game Boy ailesinin ilki", word: "GAMEBOY" },
    { q: "Valve Corporation'un oyun dağıtım platformu, dünya genelinde en büyük dijital mağaza", word: "STEAM" },
    { q: "Epic Games'in 2017'de ücretsiz olarak yayınladığı, Battle Royale türünde popüler oyun", word: "FORTNITE" },
    { q: "Riot Games'in 2009'da yayınladığı, MOBA türünün en popüler örneklerinden biri", word: "LEAGUE OF LEGENDS" },
    { q: "Cyberpunk 2077'nin yapımcısı CD Projekt Red'in açık dünya RPG oyunu", word: "CYBERPUNK" },
    { q: "Zelda serisinin 2017'de Switch ve Wii U'da yayınlanan, açık dünya macera oyunu", word: "ZELDA" }
  ],
  p4: [
    { q: "En zor video oyunları", a: [
      { text: "Super Meat Boy", points: 10 },
      { text: "Cuphead", points: 20 },
      { text: "Dark Souls", points: 30 },
      { text: "Sekiro", points: 40 },
      { text: "Bloodborne", points: 50 },
      { text: "Hollow Knight", points: 60 }
    ]},
    { q: "En iyi oyun müzikleri", a: [
      { text: "Nobuo Uematsu", points: 10 },
      { text: "Koji Kondo", points: 20 },
      { text: "Mick Gordon", points: 30 },
      { text: "Jesper Kyd", points: 40 },
      { text: "Austin Wintory", points: 50 },
      { text: "Harry Gregson-Williams", points: 60 }
    ]},
    { q: "Son 10 yılın en iyi oyunları", a: [
      { text: "The Witcher 3", points: 10 },
      { text: "Red Dead Redemption 2", points: 20 },
      { text: "Elden Ring", points: 30 },
      { text: "God of War (2018)", points: 40 },
      { text: "The Last of Us Part 2", points: 50 },
      { text: "Cyberpunk 2077", points: 60 }
    ]}
  ]
};

// === DİZİ ===
db['Dizi'] = {
  p1: [
    { q: "Netflix'in en çok izlenen dizileri", a: [
      { text: "Squid Game", points: 10 },
      { text: "Stranger Things", points: 20 },
      { text: "Money Heist", points: 30 },
      { text: "Wednesday", points: 40 },
      { text: "Bridgerton", points: 50 },
      { text: "The Witcher", points: 60 }
    ]},
    { q: "Friends karakterleri", a: [
      { text: "Rachel Green", points: 10 },
      { text: "Monica Geller", points: 20 },
      { text: "Phoebe Buffay", points: 30 },
      { text: "Ross Geller", points: 40 },
      { text: "Joey Tribbiani", points: 50 },
      { text: "Chandler Bing", points: 60 }
    ]},
    { q: "Breaking Bad karakterleri", a: [
      { text: "Walter White", points: 10 },
      { text: "Jesse Pinkman", points: 20 },
      { text: "Gus Fring", points: 30 },
      { text: "Saul Goodman", points: 40 },
      { text: "Hank Schrader", points: 50 },
      { text: "Skyler White", points: 60 }
    ]},
    { q: "Efsanevi Türk dizileri", a: [
      { text: "Kurtlar Vadisi", points: 10 },
      { text: "Bizimkisi", points: 20 },
      { text: "Avrupa Yakası", points: 30 },
      { text: "Çılgın Bediş", points: 40 },
      { text: "Kiralık Aşk", points: 50 },
      { text: "Yusuf ile Zile", points: 60 }
    ]},
    { q: "En iyi komedi dizileri", a: [
      { text: "Friends", points: 10 },
      { text: "The Office (ABD)", points: 20 },
      { text: "How I Met Your Mother", points: 30 },
      { text: "Brooklyn Nine-Nine", points: 40 },
      { text: "Parks and Recreation", points: 50 },
      { text: "The Big Bang Theory", points: 60 }
    ]},
    { q: "Game of Thrones karakterleri", a: [
      { text: "Jon Snow", points: 10 },
      { text: "Daenerys", points: 20 },
      { text: "Tyrion Lannister", points: 30 },
      { text: "Arya Stark", points: 40 },
      { text: "Cersei Lannister", points: 50 },
      { text: "Night King", points: 60 }
    ]},
    { q: "Amerikan TV dizilerinin fenomenleri", a: [
      { text: "The Walking Dead", points: 10 },
      { text: "Lost", points: 20 },
      { text: "Grey's Anatomy", points: 30 },
      { text: "The Simpsons", points: 40 },
      { text: "Family Guy", points: 50 },
      { text: "South Park", points: 60 }
    ]},
    { q: "En çok izlenen Türk dizileri", a: [
      { text: "Kara Sevda", points: 10 },
      { text: "Muhteşem Yüzyıl", points: 20 },
      { text: "Diriliş Ertuğrul", points: 30 },
      { text: "Kırgın Çiçekler", points: 40 },
      { text: "Payitaht Abdülhamid", points: 50 },
      { text: "Ezel", points: 60 }
    ]},
    { q: "Netflix Türk dizileri", a: [
      { text: "Atiye", points: 10 },
      { text: "Hakan Muhafız", points: 20 },
      { text: "Söz", points: 30 },
      { text: "Masumiyet", points: 40 },
      { text: "Terzi", points: 50 },
      { text: "Gaddar", points: 60 }
    ]},
    { q: "Drama türünde en iyi diziler", a: [
      { text: "The Wire", points: 10 },
      { text: "Mad Men", points: 20 },
      { text: "The Sopranos", points: 30 },
      { text: "Fargo", points: 40 },
      { text: "Better Call Saul", points: 50 },
      { text: "True Detective", points: 60 }
    ]}
  ],
  p2: [
    { q: "Game of Thrones'un yönetmenleri kimlerdir?", a: "David Benioff ve D.B. Weiss" },
    { q: "Avrupa Yakası hangi kanalda yayınlanmıştır?", a: "Star TV" },
    { q: "Breaking Bad kaç sezon sürmüştür?", a: "5" },
    { q: "Friends kaç sezon olmuştur?", a: "10" },
    { q: "The Walking Dead kaç sezondur?", a: "11" },
    { q: "Netflix kuruluş yılı nedir?", a: "1997" },
    { q: "Diriliş Ertuğrul hangi yıl başlamıştır?", a: "2014" },
    { q: "Muhteşem Yüzyıl'da Kanuni'yi kim oynamıştır?", a: "Halit Ergenç" },
    { q: "Şampiyon dizisinin konusu nedir?", a: "Futbol" },
    { q: "Kara Sevda dizisinin sonu ne olmuştur?", a: "Emre ve Ayşe ölmüştür" }
  ],
  p3: [
    { q: "New York'ta Central Perk kafede arkadaşlarının maceralarını anlatan, 10 sezonluk sitcom", word: "FRIENDS" },
    { q: "Kimya öğretmeninin metamfetamin üretip satmaya başladığı, Oscar ödüllü drama dizisi", word: "BREAKING BAD" },
    { q: "Westeros kıtasında taht için savaşan ailelerin destansı, 8 sezonlu fantezi dizisi", word: "GAME OF THRONES" },
    { q: "Indiana'da küçük bir kasabada paranormal olayları araştıran çocukların hikayesi", word: "STRANGER THINGS" },
    { q: "Güney Kore'de ölüm oyunlarına katılan borçluların hayatta kalma mücadelesi", word: "SQUID GAME" },
    { q: "İspanya'da altı soyguncunun La Casa de Papel'i soymaya çalıştığı dizi", word: "MONEY HEIST" },
    { q: "Zombi salgını sonrası hayatta kalanların hayatta kalma mücadelesi, 11 sezon", word: "THE WALKING DEAD" },
    { q: "1990'larda Türkiye'de devlet içi derin güçlerin mücadelesini anlatan dizi", word: "KURTLAR VADISI" },
    { q: "İstanbul'daki reklam ajansında çalışanların komik maceralarını anlatan Türk dizisi", word: "AVRUPA YAKASI" },
    { q: "13. yüzyılda Türklerin Anadolu'da yayılmasını anlatan, TRT yapımı dizi", word: "DIRILIS" },
    { q: "Kanuni Sultan Süleyman dönemini anlatan, 5 sezon süren tarihi drama dizisi", word: "MUHTESEM YUZYIL" },
    { q: "Emre ve Ayşe'nin yasak aşkını konu alan, sır dolu finaliyle ünlü dizi", word: "KARA SEVDA" }
  ],
  p4: [
    { q: "Kurtlar Vadisi karakterleri", a: [
      { text: "Polat Alemdar", points: 10 },  // En popüler - en düşük
      { text: "Memati Baş", points: 20 },
      { text: "Sacit", points: 30 },
      { text: "Hakan", points: 40 },
      { text: "Sayman", points: 50 },
      { text: "Kılıç", points: 60 }  // En nadir - en yüksek
    ]},
    { q: "2020'lerin en popüler dizileri", a: [
      { text: "Squid Game", points: 10 },
      { text: "Stranger Things 4", points: 20 },
      { text: "Wednesday", points: 30 },
      { text: "House of Dragon", points: 40 },
      { text: "The Last of Us", points: 50 },
      { text: "The Bear", points: 60 }
    ]},
    { q: "Finaliyle hayal kırıklığı yaratan diziler", a: [
      { text: "Game of Thrones", points: 10 },
      { text: "How I Met Your Mother", points: 20 },
      { text: "Dexter", points: 30 },
      { text: "Lost", points: 40 },
      { text: "Breaking Bad", points: 50 },
      { text: "The Office", points: 60 }
    ]}
  ]
};

// === SPOR ===
db['Spor'] = {
  p1: [
    { q: "Olimpiyat spor dalları", a: [
      { text: "Futbol", points: 10 },
      { text: "Basketbol", points: 20 },
      { text: "Yüzme", points: 30 },
      { text: "Atletizm", points: 40 },
      { text: "Voleybol", points: 50 },
      { text: "Jimnastik", points: 60 }
    ]},
    { q: "NBA efsaneleri", a: [
      { text: "Michael Jordan", points: 10 },
      { text: "LeBron James", points: 20 },
      { text: "Kobe Bryant", points: 30 },
      { text: "Magic Johnson", points: 40 },
      { text: "Larry Bird", points: 50 },
      { text: "Bill Russell", points: 60 }
    ]},
    { q: "En ünlü tenis oyuncuları", a: [
      { text: "Roger Federer", points: 10 },
      { text: "Rafael Nadal", points: 20 },
      { text: "Novak Djokovic", points: 30 },
      { text: "Serena Williams", points: 40 },
      { text: "Pete Sampras", points: 50 },
      { text: "Andre Agassi", points: 60 }
    ]},
    { q: "Formula 1'in en başarılı pilotları", a: [
      { text: "Michael Schumacher", points: 10 },
      { text: "Lewis Hamilton", points: 20 },
      { text: "Ayrton Senna", points: 30 },
      { text: "Sebastian Vettel", points: 40 },
      { text: "Alain Prost", points: 50 },
      { text: "Juan Manuel Fangio", points: 60 }
    ]},
    { q: "Altın madalya kazanmış sporcular", a: [
      { text: "Michael Phelps", points: 10 },
      { text: "Usain Bolt", points: 20 },
      { text: "Simone Biles", points: 30 },
      { text: "Rıza Kayaalp", points: 40 },
      { text: "Naim Süleymanoğlu", points: 50 },
      { text: "Halil Mutlu", points: 60 }
    ]},
    { q: "En popüler spor dalları", a: [
      { text: "Futbol", points: 10 },
      { text: "Basketbol", points: 20 },
      { text: "Kriket", points: 30 },
      { text: "Voleybol", points: 40 },
      { text: "Tenis", points: 50 },
      { text: "Yüzme", points: 60 }
    ]},
    { q: "Dünya Kupası'nın en güzel golleri", a: [
      { text: "Maradona (1986)", points: 10 },
      { text: "Messi (2022)", points: 20 },
      { text: "Ronaldo (2002)", points: 30 },
      { text: "Zico (1982)", points: 40 },
      { text: "Neymar (2022)", points: 50 },
      { text: "Van Basten (1988)", points: 60 }
    ]},
    { q: "F1'nin en zor pistleri", a: [
      { text: "Monaco", points: 10 },
      { text: "Spa", points: 20 },
      { text: "Nürburgring", points: 30 },
      { text: "Suzuka", points: 40 },
      { text: "Silverstone", points: 50 },
      { text: "Interlagos", points: 60 }
    ]},
    { q: "NBA takımları", a: [
      { text: "Los Angeles Lakers", points: 10 },
      { text: "Chicago Bulls", points: 20 },
      { text: "Boston Celtics", points: 30 },
      { text: "Golden State Warriors", points: 40 },
      { text: "Miami Heat", points: 50 },
      { text: "San Antonio Spurs", points: 60 }
    ]},
    { q: "Türkiye'nin başarılı olduğu spor dalları", a: [
      { text: "Futbol", points: 10 },
      { text: "Basketbol", points: 20 },
      { text: "Voleybol", points: 30 },
      { text: "Güreş", points: 40 },
      { text: "Atletizm", points: 50 },
      { text: "Okçuluk", points: 60 }
    ]}
  ],
  p2: [
    { q: "Boks maçları kaç raunt oynanır?", a: "12" },
    { q: "Basketbol takımı sahada kaç kişiyle oynar?", a: "5" },
    { q: "FIFA kaç yılında kurulmuştur?", a: "1904" },
    { q: "Türkiye kaç kez Dünya Kupası'na katılmıştır?", a: "3" },
    { q: "Olimpiyatlar kaç yılda bir düzenlenir?", a: "4" },
    { q: "Voleybol takımında sahada kaç oyuncu oynar?", a: "6" },
    { q: "Tennis Grand Slam turnuvaları kaç tanedir?", a: "4" },
    { q: "Maraton mesafesi kaç kilometredir?", a: "42.195" },
    { q: "Formula 1'de takımlar kaç kişilik kadroyla yarışır?", a: "2" },
    { q: "NBA normal sezon kaç maçtır?", a: "82" }
  ],
  p3: [
    { q: "Dünya genelinde en çok takip edilen, 11 kişilik takımlarla oynanan top oyunu", word: "FUTBOL" },
    { q: "NBA'de oynanan, pota altında mücadele edilen, 5 kişilik takımlarla oynanan oyun", word: "BASKETBOL" },
    { q: "File ikiye bölerek oynanan, 6 kişilik takımlarla yapılan top oyunu", word: "VOLEYBOL" },
    { q: "Raket ile topu karşılıklı vurarak oynanan, toprak ve çim kortlarda oynanan oyun", word: "TENIS" },
    { q: "Kollar ve bacakları kullanarak ilerleyen, 4 farklı disiplini içeren yüzme tabanlı spor", word: "YUZME" },
    { q: "Koşu, atış ve atlama dallarının birleştiği, pist ve saha testlerini içeren spor", word: "ATLETIZM" },
    { q: "Kemer ve çorap kullanılarak yapılan, iki kişinin güreştiği geleneksel spor", word: "GURES" },
    { q: "Gloves adı verilen koruyucu eldivenlerle yapılan, iki kişinin dövüştüğü spor", word: "BOKS" },
    { q: "42.195 km mesafede koşulan, Athens'den Marathon'a koşan Habipidis'in hikayesinden doğan spor", word: "MARATON" },
    { q: "Binlerce seyircinin oturduğu, çim veya sentetik zemin üzerinde oynanan spor alanı", word: "STADYUM" },
    { q: "Altın, gümüş ve bronz olarak üç sıralamada verilen, en prestijli spor ödülü", word: "MEDALYA" },
    { q: "Dört yılda bir düzenlenen, dünya geneli atletlerin yarıştığı çok sporlu şenlik", word: "OLIMPIYAT" }
  ],
  p4: [
    { q: "Kırılması en zor spor rekorları", a: [
      { text: "Usain Bolt'in 100m rekoru", points: 10 },
      { text: "Michael Phelps'in madalya sayısı", points: 20 },
      { text: "Roger Federer'in Grand Slam'i", points: 30 },
      { text: "Simone Biles'in beceri sayısı", points: 40 },
      { text: "Joe DiMaggio'nun hitting serisi", points: 50 },
      { text: "Wilt Chamberlain'in tek maç sayı", points: 60 }
    ]},
    { q: "En uzun süren spor müsabakaları", a: [
      { text: "Isner vs Mahut (2010)", points: 10 },
      { text: "Tour de France", points: 20 },
      { text: "Maraton", points: 30 },
      { text: "Ironman Triathlon", points: 40 },
      { text: "Dünya Kupası Finalleri", points: 50 },
      { text: "Super Bowl", points: 60 }
    ]},
    { q: "Türkiye'nin olimpiyat başarıları", a: [
      { text: "Rıza Kayaalp", points: 10 },
      { text: "Naim Süleymanoğlu", points: 20 },
      { text: "Halil Mutlu", points: 30 },
      { text: "Fazlı Kaya", points: 40 },
      { text: "Ergün", points: 50 },
      { text: "Nazım", points: 60 }
    ]}
  ]
};

// Generate variations - NO SUFFIX, keep order as is (already sorted correctly)
topics.forEach(topic => {
  const baseP1 = db[topic].p1;
  const baseP2 = db[topic].p2;
  const baseP3 = db[topic].p3;
  const baseP4 = db[topic].p4;
  
  // Add more P1 questions - NO SUFFIX, keep answer order as is
  for (let i = 0; i < 240; i++) {
    const template = baseP1[i % baseP1.length];
    db[topic].p1.push({
      q: template.q,
      a: template.a
    });
  }
  
  // Add more P2 questions - NO SUFFIX
  for (let i = 0; i < 240; i++) {
    const template = baseP2[i % baseP2.length];
    db[topic].p2.push({
      q: template.q,
      a: template.a
    });
  }
  
  // Add more P3 questions - NO SUFFIX
  for (let i = 0; i < 238; i++) {
    const template = baseP3[i % baseP3.length];
    db[topic].p3.push({
      q: template.q,
      word: template.word
    });
  }
  
  // Add more P4 questions - NO SUFFIX
  for (let i = 0; i < 247; i++) {
    const template = baseP4[i % baseP4.length];
    db[topic].p4.push({
      q: template.q,
      a: template.a
    });
  }
});

fs.writeFileSync('question_bank.json', JSON.stringify(db, null, 2));
console.log("✅ question_bank.json created with correct survey answer ordering!");
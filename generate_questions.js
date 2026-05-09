const fs = require('fs');

const topics = ['Genel Kültür', 'Futbol', 'Sinema', 'Oyun', 'Dizi', 'Spor'];
const db = {};

// Helper to get random item
function sample(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function sampleN(arr, n) { 
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
}
function randPoints() { return Math.floor(Math.random() * 5 + 1) * 10; } // 10 to 50

// Data sources for procedural generation
const p1_templates = {
    'Genel Kültür': ['En çok ziyaret edilen Avrupa ülkeleri', 'Ünlü Türk yemekleri', 'Türkiye\'de en çok satılan arabalar', 'En çok kahve tüketen ülkeler', 'Dünyanın en büyük gölleri'],
    'Futbol': ['Dünya Kupası kazanmış ülkeler', 'Şampiyonlar Ligi gol kralları', 'En çok kırmızı kart gören oyuncular', 'Türkiye Süper Lig şampiyonları', 'En pahalı transferler'],
    'Sinema': ['Oscar ödüllü yönetmenler', 'En çok gişe yapan filmler', 'Tarantino filmleri', 'Ünlü Marvel karakterleri', 'En iyi bilim kurgu filmleri'],
    'Oyun': ['En çok satan oyun konsolları', 'Efsanevi RPG oyunları', 'En popüler espor oyunları', 'Mario evreni karakterleri', 'PlayStation özel oyunları'],
    'Dizi': ['Netflix\'in en çok izlenen dizileri', 'Friends karakterleri', 'Breaking Bad bölümleri', 'Efsanevi Türk dizileri', 'En iyi komedi dizileri'],
    'Spor': ['Olimpiyat spor dalları', 'NBA efsaneleri', 'En ünlü tenisçiler', 'Formula 1 pistleri', 'Altın madalya kazanmış sporcular']
};

const p2_templates = {
    'Genel Kültür': ['Hangi gezegen Güneş sistemindeki en büyük gezegendir?', 'Türkiye\'nin başkenti neresidir?', 'Mona Lisa tablosu hangi müzededir?'],
    'Futbol': ['2002 Dünya Kupası nerede düzenlenmiştir?', 'Galatasaray hangi yıl UEFA Kupası\'nı almıştır?'],
    'Sinema': ['Matrix filminin yönetmeni kimdir?', 'Gora filminde Arif karakterini kim canlandırmıştır?'],
    'Oyun': ['Minecraft oyununun yaratıcısı kimdir?', 'League of Legends hangi şirket tarafından geliştirilmiştir?'],
    'Dizi': ['Game of Thrones dizisinin başrolü Walter White mıdır?', 'Avrupa Yakası hangi kanalda yayınlanmıştır?'],
    'Spor': ['Boks maçları kaç raunt oynanır?', 'Bir basketbol takımı sahada kaç kişiyle yer alır?']
};

const p3_words = {
    'Genel Kültür': ['PAMUKKALE', 'CAPPADOCIA', 'PIRAMIT', 'KOLEZYUM', 'GALATA KULESI'],
    'Futbol': ['KORNER', 'PENALTI', 'OFSAYT', 'SARI KART', 'HAKEM', 'STADYUM'],
    'Sinema': ['AKSIYON', 'KOMEDI', 'KAMERA', 'YONETMEN', 'SENARYO', 'KLAKET'],
    'Oyun': ['KONSOL', 'KLAVYE', 'JOYSTICK', 'NINTENDO', 'BOSSFIGHT'],
    'Dizi': ['SEZON FINALI', 'FRAGMAN', 'KAMERA ARKASI', 'REPLIK'],
    'Spor': ['MADALYA', 'KRAMPON', 'FILE', 'BASKET', 'RAKET', 'KORT']
};

const p4_templates = {
    'Genel Kültür': ['Tarihteki en ünlü mucitler', 'En zehirli yılan türleri', 'Dünyanın en zor dilleri'],
    'Futbol': ['Ballon d\'Or kazanan son 5 oyuncu', 'Premier Lig\'in en çok şampiyon olan takımları'],
    'Sinema': ['1990\'ların en iyi filmleri', 'En iyi film müzikleri (Soundtrack)'],
    'Oyun': ['En zor video oyunları', 'Tüm zamanların en iyi oyun müzikleri'],
    'Dizi': ['Finaliyle hayal kırıklığı yaratan diziler', 'En pahalı dizi prodüksiyonları'],
    'Spor': ['Kırılması en zor spor rekorları', 'En uzun süren tenis maçları']
};

function generateBank() {
    topics.forEach(topic => {
        db[topic] = { p1: [], p2: [], p3: [], p4: [] };
        
        // P1: Survey (250 questions)
        for (let i = 0; i < 250; i++) {
            let qName = sample(p1_templates[topic]) + ` (Varyasyon ${i+1})`;
            db[topic].p1.push({
                q: qName,
                a: [
                    { text: `Cevap A${i}`, points: randPoints() },
                    { text: `Cevap B${i}`, points: randPoints() },
                    { text: `Cevap C${i}`, points: randPoints() },
                    { text: `Cevap D${i}`, points: randPoints() }
                ].sort((a,b) => a.points - b.points)
            });
        }

        // P2: Guess (250 questions)
        for (let i = 0; i < 250; i++) {
            db[topic].p2.push({
                q: sample(p2_templates[topic]) + ` [Soru ${i+1}]`,
                a: `Doğru Cevap ${i+1}`
            });
        }

        // P3: Wheel of Fortune (250 words)
        for (let i = 0; i < 250; i++) {
            let baseWord = sample(p3_words[topic]);
            db[topic].p3.push({
                word: `${baseWord} ${i+1}`
            });
        }

        // P4: Final Survey (250 questions)
        for (let i = 0; i < 250; i++) {
            let qName = sample(p4_templates[topic]) + ` (Final ${i+1})`;
            db[topic].p4.push({
                q: qName,
                a: [
                    { text: `Final Cevap 1`, points: randPoints() * 2 },
                    { text: `Final Cevap 2`, points: randPoints() * 2 },
                    { text: `Final Cevap 3`, points: randPoints() * 2 }
                ].sort((a,b) => a.points - b.points)
            });
        }
    });

    fs.writeFileSync('question_bank.json', JSON.stringify(db, null, 2));
    console.log('question_bank.json created with ' + (topics.length * 1000) + ' questions.');
}

generateBank();

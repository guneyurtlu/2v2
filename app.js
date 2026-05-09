// --- GLOBAL VARIABLES ---

// Initialize audio elements at page load to eliminate playback delay
window.addEventListener('load', () => {
    ['sound-correct', 'sound-wrong', 'sound-champion', 'sound-intermission'].forEach(id => {
        const audio = document.getElementById(id);
        if (audio) {
            audio.load();
            audio.play().then(() => audio.pause()).catch(() => {});
        }
    });
});

let tournaments = JSON.parse(localStorage.getItem('trivia_tournaments')) || [];
let editingTournamentIndex = -1;
let activeTournament = null;

let peer = null;
let conn = null;
let isHost = false;

// Undo & Redo System
let historyStack = [];
let redoStack = [];
const MAX_HISTORY = 500;
let pendingRevealIndex = null;
let ignorePopupCloseUntil = 0;

function saveState() {
    if (historyStack.length >= MAX_HISTORY) historyStack.shift();
    historyStack.push(JSON.stringify(gameState));
    redoStack = [];
}

function undoAction() {
    if (historyStack.length > 0) {
        // If winner screen is shown, switch back to moderator screen
        if (!document.getElementById('winner-screen').classList.contains('hidden')) {
            showScreen('mod-game-screen');
        }
        redoStack.push(JSON.stringify(gameState));
        gameState = JSON.parse(historyStack.pop());
        updateModState();
    }
}

function redoAction() {
    if (redoStack.length > 0) {
        // If winner screen is shown, switch back to moderator screen
        if (!document.getElementById('winner-screen').classList.contains('hidden')) {
            showScreen('mod-game-screen');
        }
        historyStack.push(JSON.stringify(gameState));
        gameState = JSON.parse(redoStack.pop());
        updateModState();
    }
}

// Game State
let gameState = {
    t1Name: "Takım 1",
    t2Name: "Takım 2",
    phase: 1, // 1, 2, 3, 4
    qIndex: 0,
    t1Score: 0,
    t2Score: 0,
    t1Strikes: 0,
    t2Strikes: 0,
    revealedAnswers: [], // Phase 1 & 4 (indices of revealed answers)
    revealedAnswerTeams: {}, // Phase 1 & 4 (answer index -> 1 | 2 | 0)
    autoScoredAnswers: {}, // Phase 1 & 4 (answer index -> true)
    phase2Revealed: false, // Phase 2
    phase3RevealedLetters: [], // Phase 3 (indices of revealed letters)
    phase3Points: 100, // Phase 3
    playerQuestionVisible: false // Player starts with hidden question
};

// Room State
let roomState = {
    roomCode: null,
    moderatorId: null,
    playerId: null,
    connectionStatus: 'disconnected', // 'disconnected' | 'connecting' | 'connected'
    roomMembers: { moderatorId: null, playerId: null },
    currentTournament: null,
    gameInProgress: false,
    gameStartTime: null
};

// Fixed points for Phase 1 & 4


// --- NAVIGATION ---
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
    
    // Remove moderator-winner-screen class when leaving winner screen
    if (screenId !== 'winner-screen') {
        document.body.classList.remove('moderator-winner-screen');
    }
    
    const topNav = document.getElementById('top-nav');

    if (screenId !== 'menu-screen' && screenId !== 'winner-screen') {
        topNav.classList.remove('hidden');
    } else {
        topNav.classList.add('hidden');
        if (screenId === 'menu-screen' && peer) {
            peer.destroy();
            peer = null;
        }
    }
}

// --- TOURNAMENT CREATOR ---
let creatorDraft = null;

async function generateRandomTournament(topic) {
    try {
        if (typeof questionBank === 'undefined') {
            return alert('Soru havuzu bulunamadı (question_bank.js yüklenmemiş).');
        }
        
        if (!questionBank[topic]) return alert('Bu konu için soru havuzu bulunamadı.');

        const db = questionBank[topic];
        
        // Helper to get N unique random elements (no duplicates)
        function sampleNUnique(arr, n) {
            // Shuffle and take n unique items
            const shuffled = [...arr].sort(() => 0.5 - Math.random());
            return shuffled.slice(0, Math.min(n, arr.length));
        }

        // Get unique questions for each phase (no repeats within the same tournament)
        const p1Questions = sampleNUnique(db.p1, 5);
        const p2Questions = sampleNUnique(db.p2, 4);
        const p3Questions = sampleNUnique(db.p3, 4);
        const p4Questions = sampleNUnique(db.p4, 1);

        const newTournament = {
            id: Date.now().toString(),
            name: `${topic} Rastgele Yarışma`,
            maxStrikes: 3,
            p1: p1Questions,
            p2: p2Questions,
            p3: p3Questions,
            p4: p4Questions
        };

        tournaments.push(newTournament);
        localStorage.setItem('trivia_tournaments', JSON.stringify(tournaments));
        
        const status = document.getElementById('auto-generate-status');
        status.style.display = 'block';
        setTimeout(() => status.style.display = 'none', 3000);
        
        // Başarıyla eklendiğine dair küçük bir bildirim
        console.log(`${topic} yarışması başarıyla eklendi!`);
    } catch(err) {
        console.error('Havuz okuma hatası:', err);
        alert('Soru havuzu yüklenirken bir hata oluştu.');
    }
}

function initCreator() {
    editingTournamentIndex = -1;
    creatorDraft = {
        name: '',
        maxStrikes: 3,
        p1: [ { q: '', a: [ { text: '', points: 5 }, { text: '', points: 10 }, { text: '', points: 15 }, { text: '', points: 25 }, { text: '', points: 50 } ] } ],
        p2: [ { q: '', a: '' } ],
        p3: [ { q: '', word: '' } ],
        p4: [ { q: '', a: [ { text: '', points: 10 }, { text: '', points: 20 }, { text: '', points: 30 }, { text: '', points: 50 }, { text: '', points: 100 } ] } ]
    };
    document.getElementById('tourney-name').value = '';
    renderCreatorForm();
}

function updateCreatorDraft() {
    if(!creatorDraft) return;
    let nameEl = document.getElementById('tourney-name');
    if(nameEl) creatorDraft.name = nameEl.value;
    let strikesEl = document.getElementById('max-strikes');
    if(strikesEl) creatorDraft.maxStrikes = parseInt(strikesEl.value) || 3;
    
    // p1
    for(let q=0; q<creatorDraft.p1.length; q++) {
        let qEl = document.getElementById('p1-q'+q);
        if(qEl) creatorDraft.p1[q].q = qEl.value;
        for(let a=0; a<creatorDraft.p1[q].a.length; a++) {
            let aEl = document.getElementById('p1-q'+q+'-a'+a);
            let pEl = document.getElementById('p1-q'+q+'-p'+a);
            if(aEl) creatorDraft.p1[q].a[a].text = aEl.value;
            if(pEl) creatorDraft.p1[q].a[a].points = parseInt(pEl.value) || 0;
        }
    }
    // p2
    for(let q=0; q<creatorDraft.p2.length; q++) {
        let qEl = document.getElementById('p2-q'+q);
        let aEl = document.getElementById('p2-q'+q+'-a');
        if(qEl) creatorDraft.p2[q].q = qEl.value;
        if(aEl) creatorDraft.p2[q].a = aEl.value;
    }
    // p3
    for(let q=0; q<creatorDraft.p3.length; q++) {
        let qEl = document.getElementById('p3-q'+q);
        let aEl = document.getElementById('p3-q'+q+'-a');
        if(qEl) creatorDraft.p3[q].q = qEl.value;
        if(aEl) creatorDraft.p3[q].word = aEl.value;
    }
    // p4
    for(let q=0; q<creatorDraft.p4.length; q++) {
        let qEl = document.getElementById('p4-q'+q);
        if(qEl) creatorDraft.p4[q].q = qEl.value;
        for(let a=0; a<creatorDraft.p4[q].a.length; a++) {
            let aEl = document.getElementById('p4-q'+q+'-a'+a);
            let pEl = document.getElementById('p4-q'+q+'-p'+a);
            if(aEl) creatorDraft.p4[q].a[a].text = aEl.value;
            if(pEl) creatorDraft.p4[q].a[a].points = parseInt(pEl.value) || 0;
        }
    }
}

function addQuestion(phase) {
    updateCreatorDraft();
    if(phase === 'p1') creatorDraft.p1.push({ q: '', a: [{text:'', points: 5}] });
    if(phase === 'p2') creatorDraft.p2.push({ q: '', a: '' });
    if(phase === 'p3') creatorDraft.p3.push({ q: '', word: '' });
    if(phase === 'p4') creatorDraft.p4.push({ q: '', a: [{text:'', points: 10}] });
    renderCreatorForm();
}

function removeQuestion(phase, qIndex) {
    updateCreatorDraft();
    creatorDraft[phase].splice(qIndex, 1);
    renderCreatorForm();
}

function addAnswer(phase, qIndex) {
    updateCreatorDraft();
    creatorDraft[phase][qIndex].a.push({text: '', points: 0});
    creatorDraft[phase][qIndex].a.sort((a, b) => a.points - b.points);
    renderCreatorForm();
}

function removeAnswer(phase, qIndex, aIndex) {
    updateCreatorDraft();
    creatorDraft[phase][qIndex].a.splice(aIndex, 1);
    renderCreatorForm();
}

function sortPhaseAnswers(phase, qIndex) {
    updateCreatorDraft();
    creatorDraft[phase][qIndex].a.sort((a, b) => a.points - b.points);
    renderCreatorForm();
}

function renderCreatorForm() {
    const container = document.getElementById('creator-form-container');
    if(!creatorDraft) initCreator();
    
    let html = '<div class="glass-panel" style="padding: 1.5rem; margin-bottom: 2rem;">' +
               '<h3>Soru Başına Maksimum Yanlış (X) Hakkı</h3>' +
               '<input type="number" id="max-strikes" value="' + creatorDraft.maxStrikes + '" min="1" max="10" class="big-input" style="text-align: center;">' +
               '</div>';

    // Phase 1
    html += '<div class="phase-section glass-panel"><h3>1. Etap: Anket Soruları</h3>';
    creatorDraft.p1.forEach((qObj, q) => {
        html += '<div class="question-block">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">' +
                '<span style="color:#e63946; font-weight:bold;">Soru ' + (q+1) + '</span>' +
                '<button onclick="removeQuestion(\'p1\', ' + q + ')" style="padding:5px 10px; font-size:0.8rem; background:#e63946; color:#fff; border:none;">SİL</button>' +
            '</div>' +
            '<input type="text" id="p1-q' + q + '" value="' + qObj.q.replace(/"/g, '&quot;') + '" placeholder="Soru Metni" required>' +
            '<div style="margin-top:15px;">';
        qObj.a.forEach((aObj, a) => {
            html += '<div class="answer-row">' +
                '<input type="text" id="p1-q' + q + '-a' + a + '" value="' + aObj.text.replace(/"/g, '&quot;') + '" placeholder="' + (a+1) + '. Cevap" required>' +
                '<input type="number" id="p1-q' + q + '-p' + a + '" value="' + aObj.points + '" placeholder="Puan" onblur="sortPhaseAnswers(\'p1\', ' + q + ')" style="pointer-events:auto; text-align:center;">' +
                '<button onclick="removeAnswer(\'p1\', ' + q + ', ' + a + ')" style="padding:5px 10px; background:none; border:1px solid #e63946; color:#e63946;">X</button>' +
            '</div>';
        });
        html += '</div>' +
            '<button onclick="addAnswer(\'p1\', ' + q + ')" class="player-btn" style="margin-top:10px; padding:5px 15px; font-size:0.9rem;">+ Cevap Ekle</button>' +
        '</div>';
    });
    html += '<button onclick="addQuestion(\'p1\')" class="save-btn" style="background:#457b9d; border-color:#457b9d; margin-top:0;">+ Soru Ekle</button></div>';

    // Phase 2
    html += '<div class="phase-section glass-panel"><h3>2. Etap: Tahmin Soruları</h3>';
    creatorDraft.p2.forEach((qObj, q) => {
        html += '<div class="question-block">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">' +
                '<span style="color:#e63946; font-weight:bold;">Soru ' + (q+1) + '</span>' +
                '<button onclick="removeQuestion(\'p2\', ' + q + ')" style="padding:5px 10px; font-size:0.8rem; background:#e63946; color:#fff; border:none;">SİL</button>' +
            '</div>' +
            '<input type="text" id="p2-q' + q + '" value="' + qObj.q.replace(/"/g, '&quot;') + '" placeholder="Soru Metni" required>' +
            '<input type="text" id="p2-q' + q + '-a" value="' + qObj.a.replace(/"/g, '&quot;') + '" placeholder="Cevap" required>' +
        '</div>';
    });
    html += '<button onclick="addQuestion(\'p2\')" class="save-btn" style="background:#457b9d; border-color:#457b9d; margin-top:0;">+ Soru Ekle</button></div>';

    // Phase 3
    html += '<div class="phase-section glass-panel"><h3>3. Etap: Çarkıfelek</h3>';
    creatorDraft.p3.forEach((qObj, q) => {
        html += '<div class="question-block">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">' +
                '<span style="color:#e63946; font-weight:bold;">Soru ' + (q+1) + '</span>' +
                '<button onclick="removeQuestion(\'p3\', ' + q + ')" style="padding:5px 10px; font-size:0.8rem; background:#e63946; color:#fff; border:none;">SİL</button>' +
            '</div>' +
            '<input type="text" id="p3-q' + q + '" value="' + qObj.q.replace(/"/g, '&quot;') + '" placeholder="Soru İpucu" required>' +
            '<input type="text" id="p3-q' + q + '-a" value="' + qObj.word.replace(/"/g, '&quot;') + '" placeholder="Bulunacak Kelime/Cümle (Boşluk bırakabilirsiniz)" required>' +
        '</div>';
    });
    html += '<button onclick="addQuestion(\'p3\')" class="save-btn" style="background:#457b9d; border-color:#457b9d; margin-top:0;">+ Soru Ekle</button></div>';

    // Phase 4
    html += '<div class="phase-section glass-panel"><h3>4. Etap: Final Anket Soruları</h3>';
    creatorDraft.p4.forEach((qObj, q) => {
        html += '<div class="question-block">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">' +
                '<span style="color:#e63946; font-weight:bold;">Soru ' + (q+1) + '</span>' +
                '<button onclick="removeQuestion(\'p4\', ' + q + ')" style="padding:5px 10px; font-size:0.8rem; background:#e63946; color:#fff; border:none;">SİL</button>' +
            '</div>' +
            '<input type="text" id="p4-q' + q + '" value="' + qObj.q.replace(/"/g, '&quot;') + '" placeholder="Final Sorusu" required>' +
            '<div style="margin-top:15px;">';
        qObj.a.forEach((aObj, a) => {
            html += '<div class="answer-row">' +
                '<input type="text" id="p4-q' + q + '-a' + a + '" value="' + aObj.text.replace(/"/g, '&quot;') + '" placeholder="' + (a+1) + '. Cevap" required>' +
                '<input type="number" id="p4-q' + q + '-p' + a + '" value="' + aObj.points + '" placeholder="Puan" onblur="sortPhaseAnswers(\'p4\', ' + q + ')" style="pointer-events:auto; text-align:center;">' +
                '<button onclick="removeAnswer(\'p4\', ' + q + ', ' + a + ')" style="padding:5px 10px; background:none; border:1px solid #e63946; color:#e63946;">X</button>' +
            '</div>';
        });
        html += '</div>' +
            '<button onclick="addAnswer(\'p4\', ' + q + ')" class="player-btn" style="margin-top:10px; padding:5px 15px; font-size:0.9rem;">+ Cevap Ekle</button>' +
        '</div>';
    });
    html += '<button onclick="addQuestion(\'p4\')" class="save-btn" style="background:#457b9d; border-color:#457b9d; margin-top:0;">+ Soru Ekle</button></div>';

    container.innerHTML = html;
}

function saveTournament() {
    updateCreatorDraft();
    const name = creatorDraft.name.trim();
    if (!name) {
        alert("Lütfen yarışma adı girin.");
        document.getElementById('tourney-name').focus();
        return;
    }

    let t = { 
        id: Date.now().toString(), 
        name: name, 
        maxStrikes: creatorDraft.maxStrikes,
        p1: JSON.parse(JSON.stringify(creatorDraft.p1)),
        p2: JSON.parse(JSON.stringify(creatorDraft.p2)),
        p3: creatorDraft.p3.map(q => ({q: q.q, word: q.word.toUpperCase()})),
        p4: JSON.parse(JSON.stringify(creatorDraft.p4))
    };

    // Her durumda küçükten büyüğe sıralı olarak kaydet
    t.p1.forEach(q => q.a.sort((a,b) => a.points - b.points));
    t.p4.forEach(q => q.a.sort((a,b) => a.points - b.points));

    if (editingTournamentIndex !== -1) {
        t.id = tournaments[editingTournamentIndex].id;
        tournaments[editingTournamentIndex] = t;
    } else {
        tournaments.push(t);
    }

    localStorage.setItem('trivia_tournaments', JSON.stringify(tournaments));
    alert("Yarışma kaydedildi!");
    editingTournamentIndex = -1;
    showScreen('menu-screen');
}

// --- TOURNAMENT MANAGER ---
function renderManageList() {
    const list = document.getElementById('tourney-list');
    list.innerHTML = '';
    if(tournaments.length === 0) list.innerHTML = '<p style="font-size: 1.2rem; color: #aaa;">Kayıtlı yarışma yok.</p>';
    
    tournaments.forEach((t, i) => {
        list.innerHTML += `<div class="tourney-item">
            <div style="flex: 1; display: flex; align-items: center; gap: 10px;">
                <input type="text" id="tourney-name-${i}" value="${t.name}" 
                    style="background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.2); 
                    color: #fff; padding: 8px; border-radius: 5px; flex: 1;">
                <button onclick="renameTournament(${i})" 
                    style="background: #21867a; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer;">Değiştir</button>
            </div>
            <button class="del-btn" onclick="editTournament(${i})" title="Düzenle">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="del-btn" onclick="exportSingleTournament(${i})" title="Dışa Aktar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path opacity="0.5" fill-rule="evenodd" clip-rule="evenodd" d="M3 14.25C3.41421 14.25 3.75 14.5858 3.75 15C3.75 16.4354 3.75159 17.4365 3.85315 18.1919C3.9518 18.9257 4.13225 19.3142 4.40901 19.591C4.68577 19.8678 5.07435 20.0482 5.80812 20.1469C6.56347 20.2484 7.56459 20.25 9 20.25H15C16.4354 20.25 17.4365 20.2484 18.1919 20.1469C18.9257 20.0482 19.3142 19.8678 19.591 19.591C19.8678 19.3142 20.0482 18.9257 20.1469 18.1919C20.2484 17.4365 20.25 16.4354 20.25 15C20.25 14.5858 20.5858 14.25 21 14.25C21.4142 14.25 21.75 14.5858 21.75 15V15.0549C21.75 16.4225 21.75 17.5248 21.6335 18.3918C21.5125 19.2919 21.2536 20.0497 20.6517 20.6516C20.0497 21.2536 19.2919 21.5125 18.3918 21.6335C17.5248 21.75 16.4225 21.75 15.0549 21.75H8.94513C7.57754 21.75 6.47522 21.75 5.60825 21.6335C4.70814 21.5125 3.95027 21.2536 3.34835 20.6517C2.74643 20.0497 2.48754 19.2919 2.36652 18.3918C2.24996 17.5248 2.24998 16.4225 2.25 15.0549C2.25 15.0366 2.25 15.0183 2.25 15C2.25 14.5858 2.58579 14.25 3 14.25Z" fill="currentColor"/>
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 16.75C12.2106 16.75 12.4114 16.6615 12.5535 16.5061L16.5535 12.1311C16.833 11.8254 16.8118 11.351 16.5061 11.0715C16.2004 10.792 15.726 10.8132 15.4465 11.1189L12.75 14.0682V3C12.75 2.58579 12.4142 2.25 12 2.25C11.5858 2.25 11.25 2.58579 11.25 3V14.0682L8.55353 11.1189C8.27403 10.8132 7.79963 10.792 7.49393 11.0715C7.18823 11.351 7.16698 11.8254 7.44648 12.1311L11.4465 16.5061C11.5886 16.6615 11.7894 16.75 12 16.75Z" fill="currentColor"/>
                </svg>
            </button>
            <button class="del-btn" onclick="deleteTournament(${i})" title="Sil">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6L17.1991 18.0129C17.129 19.065 17.0939 19.5911 16.8667 19.99C16.6666 20.3412 16.3648 20.6235 16.0011 20.7998C15.588 21 15.0607 21 14.0062 21H9.99377C8.93927 21 8.41202 21 7.99889 20.7998C7.63517 20.6235 7.33339 20.3412 7.13332 19.99C6.90607 19.5911 6.871 19.065 6.80086 18.0129L6 6M4 6H20M16 6L15.7294 5.18807C15.4671 4.40125 15.3359 4.00784 15.0927 3.71698C14.8779 3.46013 14.6021 3.26132 14.2905 3.13878C13.9376 3 13.523 3 12.6936 3H11.3064C10.477 3 10.0624 3 9.70951 3.13878C9.39792 3.26132 9.12208 3.46013 8.90729 3.71698C8.66405 4.00784 8.53292 4.40125 8.27064 5.18807L8 6M14 10V17M10 10V17"/>
                </svg>
            </button>
        </div>`;
    });
}

function renameTournament(index) {
    const newName = document.getElementById(`tourney-name-${index}`).value.trim();
    if(!newName) return alert("Yarışma adı boş olamaz.");
    tournaments[index].name = newName;
    localStorage.setItem('trivia_tournaments', JSON.stringify(tournaments));
    alert("Yarışma adı değiştirildi!");
}

function editTournament(index) {
    editingTournamentIndex = index;
    const t = tournaments[index];
    
    // Deep copy the tournament into creatorDraft
    creatorDraft = {
        name: t.name,
        maxStrikes: t.maxStrikes || 3,
        p1: JSON.parse(JSON.stringify(t.p1)),
        p2: JSON.parse(JSON.stringify(t.p2)),
        // Map p3 back to its editor format
        p3: t.p3.map(q => ({ q: q.q, word: q.word })),
        p4: JSON.parse(JSON.stringify(t.p4))
    };
    
    // Set the target UI elements
    document.getElementById('tourney-name').value = creatorDraft.name;
    
    // Show screen and render data
    showScreen('create-screen');
    renderCreatorForm();
}

function exportSingleTournament(index) {
    const t = tournaments[index];
    const blob = new Blob([JSON.stringify(t, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t.name.replace(/[^a-z0-9]/gi, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function deleteTournament(index) {
    if(confirm("Silmek istediğinize emin misiniz?")) {
        tournaments.splice(index, 1);
        localStorage.setItem('trivia_tournaments', JSON.stringify(tournaments));
        renderManageList();
    }
}

function exportTournaments() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tournaments));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", "trivia_yarismalari.json");
    dlAnchorElem.click();
}

function importTournaments(event) {
    const fileInput = event.target;
    const file = fileInput.files[0];
    
    console.log('Import triggered, file:', file ? file.name : 'none');
    
    if (!file) {
        console.log('No file selected');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        console.log('File read complete, length:', e.target.result.length);
        try {
            const imported = JSON.parse(e.target.result);
            console.log('Parsed JSON type:', typeof imported, Array.isArray(imported) ? ', is array, length:' + imported.length : '');
            
            if (Array.isArray(imported)) {
                // Array olarak geldiyse (Tümünü Dışa Aktar formatı)
                tournaments = imported;
                localStorage.setItem('trivia_tournaments', JSON.stringify(tournaments));
                renderManageList();
                alert("Yarışmalar başarıyla yüklendi! (" + imported.length + " yarışma)");
            } else if (imported && imported.id && imported.name) {
                // Tek obje olarak geldiyse (Tek yarışma export formatı)
                tournaments.push(imported);
                localStorage.setItem('trivia_tournaments', JSON.stringify(tournaments));
                renderManageList();
                alert("'" + imported.name + "' yarışması başarıyla eklendi!");
            } else {
                alert("Hata: Geçersiz yarışma formatı. JSON dosyası yarışma verisi içermelidir.");
            }
        } catch (err) {
            console.error('Parse error:', err);
            alert("Geçersiz dosya formatı: " + err.message + "\nLütfen geçerli bir JSON dosyası seçin.");
        }
    };
    reader.onerror = function(e) {
        console.error('FileReader error:', e);
        alert("Dosya okuma hatası oluştu.");
    };
    reader.readAsText(file);
    fileInput.value = '';
}

// --- PEERJS NETWORKING ---
function generateRoomCode() {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6 haneli
}

function renderModSetup() {
    const sel = document.getElementById('mod-tourney-select');
    sel.innerHTML = '';
    tournaments.forEach((t, i) => {
        sel.innerHTML += `<option value="${i}">${t.name}</option>`;
    });
    document.getElementById('host-info').classList.add('hidden');
}

function copyRoomCode() {
    const code = document.getElementById('room-code').innerText || document.getElementById('lobby-room-code').innerText;
    navigator.clipboard.writeText(code).then(() => {
        const btn = document.getElementById('copy-btn') || document.getElementById('lobby-copy-btn');
        const checkIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.6111L8.92308 17.5L20 6.5"/></svg>`;
        const oldContent = btn.innerHTML;
        btn.innerHTML = checkIcon;
        btn.style.borderColor = "var(--correct-color)";
        setTimeout(() => {
            btn.innerHTML = oldContent;
            btn.style.borderColor = "rgba(255,255,255,0.3)";
        }, 1500);
    });
}

function copyGameRoomCode() {
    const code = roomState.roomCode;
    navigator.clipboard.writeText(code).then(() => {
        // Visual feedback: find the copy button that was clicked
        const buttons = document.querySelectorAll('.room-copy-btn');
        buttons.forEach(btn => {
            const checkIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.6111L8.92308 17.5L20 6.5"/></svg>`;
            const oldContent = btn.innerHTML;
            btn.innerHTML = checkIcon;
            btn.style.borderColor = "var(--correct-color)";
            setTimeout(() => {
                btn.innerHTML = oldContent;
                btn.style.borderColor = "rgba(255,255,255,0.3)";
            }, 1500);
        });
    });
}

function renderTournamentSelector() {
    const select = document.getElementById('replay-tourney-select');
    select.innerHTML = '';
    tournaments.forEach((t, idx) => {
        const option = document.createElement('option');
        option.value = idx;
        option.textContent = t.name;
        select.appendChild(option);
    });
}

function confirmTournamentSelection() {
    const sel = document.getElementById('replay-tourney-select');
    if (sel.options.length === 0) return alert("Önce yarışma oluşturun.");
    activeTournament = tournaments[sel.value];

    // Reset game state but keep room connection and team names
    resetGameState(true);
    historyStack = [];
    redoStack = [];
    saveState();

    // Start the new game
    startGame();
}

function playAnotherRound() {
    // Reset game state but keep room connection and team names
    resetGameState(true);
    historyStack = [];
    redoStack = [];
    saveState();

    // Show tournament selector for choosing new tournament
    showScreen('tournament-selector-screen');
    renderTournamentSelector();
}

function exitRoom() {
    if (conn) conn.close();
    if (peer) peer.destroy();
    roomState = {
        roomCode: null,
        moderatorId: null,
        playerId: null,
        connectionStatus: 'disconnected',
        roomMembers: { moderatorId: null, playerId: null },
        currentTournament: null,
        gameInProgress: false
    };
    showScreen('menu-screen');
}

function returnToMenu() {
    exitRoom();
}

function hostRoom() {
    const sel = document.getElementById('mod-tourney-select');
    if (sel.options.length === 0) return alert("Önce yarışma oluşturun.");
    activeTournament = tournaments[sel.value];

    // Set Team Names
    const t1Name = document.getElementById('t1-name-input').value.trim() || "Takım 1";
    const t2Name = document.getElementById('t2-name-input').value.trim() || "Takım 2";
    gameState.t1Name = t1Name;
    gameState.t2Name = t2Name;

    const roomCode = generateRoomCode();

    // Initialize Room State
    roomState.roomCode = roomCode;
    roomState.moderatorId = 'trivia-' + roomCode;
    roomState.playerId = null;
    roomState.connectionStatus = 'connecting';
    roomState.currentTournament = activeTournament;
    roomState.gameInProgress = false;

    document.getElementById('room-code').innerText = roomCode;
    document.getElementById('host-info').classList.remove('hidden');
    document.getElementById('host-status').innerText = "Bağlantı Bekleniyor...";
    document.getElementById('host-status').className = "status-waiting";
    document.getElementById('start-game-btn').classList.add('hidden');

    setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 100);

    peer = new Peer('trivia-' + roomCode);

    peer.on('open', (id) => {
        console.log('Host created room:', id);
    });

    peer.on('connection', (connection) => {
        conn = connection;
        roomState.connectionStatus = 'connected';
        roomState.playerId = connection.peer;
        roomState.roomMembers.playerId = connection.peer;

        document.getElementById('host-status').innerText = "Yarışmacı Ekranı Bağlandı!";
        document.getElementById('host-status').className = "status-connected";
        document.getElementById('start-game-btn').classList.remove('hidden');
        updateRoomInfoDisplay();

        conn.on('open', () => {
            isHost = true;
            resetGameState(true);
        });

        conn.on('data', (data) => {
            if (data.type === 'PLAYER_READY_FOR_REMATCH') {
                const indicator = document.getElementById('player-ready-indicator');
                if (indicator) indicator.style.display = 'block';
                return;
            }
            if (data.type === 'PLAYER_UNREADY_FOR_REMATCH') {
                const indicator = document.getElementById('player-ready-indicator');
                if (indicator) indicator.style.display = 'none';
                return;
            }
        });

        conn.on('close', () => {
            roomState.connectionStatus = 'disconnected';
            roomState.playerId = null;
            roomState.roomMembers.playerId = null;
            updateRoomInfoDisplay();
            alert("Yarışmacı koptu.");
        });
    });
    
    peer.on('error', (err) => {
        alert("Bağlantı hatası: " + err.message);
    });
}

function joinRoom() {
    const code = document.getElementById('join-code').value.trim();
    if(!code) return alert("Kod girin.");

    // Initialize Room State for Player
    roomState.roomCode = code;
    roomState.moderatorId = 'trivia-' + code;
    roomState.connectionStatus = 'connecting';

    document.getElementById('player-status').classList.remove('hidden');
    document.getElementById('player-status').innerText = "Bağlanılıyor...";

    peer = new Peer();

    peer.on('open', (id) => {
        roomState.playerId = id;
        roomState.roomMembers.playerId = id;
        conn = peer.connect('trivia-' + code);

        conn.on('open', () => {
            roomState.connectionStatus = 'connected';
            document.getElementById('player-status').innerText = "Bağlandı! Oyun bekleniyor...";
            document.getElementById('player-status').className = "status-connected";
            updateRoomInfoDisplay();
            isHost = false;

            // Ses dosyalarını hazırla ve autoplay engelini aş
            ['sound-correct', 'sound-wrong', 'sound-champion', 'sound-intermission'].forEach(id => {
                const audio = document.getElementById(id);
                if(audio) {
                    audio.load();
                    audio.play().then(() => audio.pause()).catch(() => {});
                }
            });
        });

        conn.on('data', (data) => {
            if (data.type === 'PLAY_SOUND') { playSound(data.sound); return; }
            if (data.type === 'SHOW_GIANT_X') { showGiantX(); return; }
            if (data.type === 'SHOW_WINNER') { showWinnerScreen(data); return; }
            if (data.type === 'SHOW_PHASE_OVERLAY') {
                showPhaseOverlay(data.phaseName);
                return;
            }
            if (data.type === 'HIDE_QUESTION') {
                const container = document.getElementById('player-active-content');
                if(container) container.style.visibility = 'hidden';
                return;
            }
            if (data.type === 'SHOW_QUESTION') {
                const container = document.getElementById('player-active-content');
                if(container) container.style.visibility = 'visible';
                return;
            }
            if (data.type === 'FADE_OUT') {
                document.getElementById('player-active-content').classList.add('fade-out');
                document.getElementById('player-phase-display').classList.add('fade-out');
                return;
            }
            if (data.type === 'FADE_IN') {
                document.getElementById('player-active-content').classList.remove('fade-out');
                document.getElementById('player-phase-display').classList.remove('fade-out');
                return;
            }
            if (data.type === 'STATE_UPDATE') {
                if(document.getElementById('player-game-screen').classList.contains('hidden')) {
                    showScreen('player-game-screen');
                }
                activeTournament = data.tournament;
                gameState = data.state;
                renderPlayerScreen();
                updateRoomInfoDisplay();

                // Set question visibility based on state
                const container = document.getElementById('player-active-content');
                if(container) container.style.visibility = gameState.playerQuestionVisible ? 'visible' : 'hidden';
            }
            if (data.type === 'KICK_PLAYER') {
                alert("Moderatör sizi odadan attı.");
                if (conn) conn.close();
                if (peer) peer.destroy();
                roomState = {
                    roomCode: null,
                    moderatorId: null,
                    playerId: null,
                    connectionStatus: 'disconnected',
                    roomMembers: { moderatorId: null, playerId: null },
                    currentTournament: null,
                    gameInProgress: false
                };
                showScreen('menu-screen');
                return;
            }
            if (data.type === 'MODERATOR_LEFT_ROOM') {
                alert("Moderatör odadan ayrıldı. Oyun sonlandırılıyor.");
                if (conn) conn.close();
                if (peer) peer.destroy();
                roomState = {
                    roomCode: null,
                    moderatorId: null,
                    playerId: null,
                    connectionStatus: 'disconnected',
                    roomMembers: { moderatorId: null, playerId: null },
                    currentTournament: null,
                    gameInProgress: false
                };
                showScreen('menu-screen');
                return;
            }
        });
        
        conn.on('close', () => {
            roomState.connectionStatus = 'disconnected';
            updateRoomInfoDisplay();
            alert("Bağlantı koptu, ana menüye dönülüyor.");
            showScreen('menu-screen');
        });
    });
    
    peer.on('error', (err) => {
        alert("Bağlantı hatası: Kodu kontrol edin.");
        document.getElementById('player-status').classList.add('hidden');
    });
}


function playSound(type) {
    console.log('playSound called:', type, 'isHost:', isHost);
    if (isHost) return;
    
    let audio = null;
    if (type === 'correct') {
        audio = document.getElementById('sound-correct');
    } else if (type === 'wrong') {
        audio = document.getElementById('sound-wrong');
    } else if (type === 'champion') {
        audio = document.getElementById('sound-champion');
    } else if (type === 'intermission') {
        audio = document.getElementById('sound-intermission');
    }
    
    if (audio) {
        audio.volume = 1.0;
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.catch(error => {
                console.log('Ses çalma hatası:', error.message);
            });
        }
    }
}

function broadcastSound(soundName) {
    playSound(soundName);
    if (conn && conn.open) {
        conn.send({ type: 'PLAY_SOUND', sound: soundName });
    }
}

function showGiantX() {
    playSound('wrong');
    const xEl = document.getElementById('giant-x');
    if(xEl) {
        xEl.classList.remove('hidden');
        xEl.classList.remove('show-x'); // reset
        // trigger reflow
        void xEl.offsetWidth;
        xEl.classList.add('show-x');
        setTimeout(() => {
            xEl.classList.remove('show-x');
            setTimeout(() => {
                xEl.classList.add('hidden');
            }, 300); // match transition
        }, 2000);
    }
}

function triggerStrike(team) {
    let max = activeTournament.maxStrikes || 3;
    if((team === 1 && gameState.t1Strikes < max) || (team === 2 && gameState.t2Strikes < max)) {
        saveState();
        if(team === 1) gameState.t1Strikes++;
        else gameState.t2Strikes++;
        updateModState();
        playSound('wrong');
        
        if (isHost) {
            showGiantX();
            if (conn && conn.open) {
                conn.send({ type: 'SHOW_GIANT_X' });
            }
        }
    }
}

function getStrikesHtml(team) {
    let count = team === 1 ? gameState.t1Strikes : gameState.t2Strikes;
    let max = activeTournament.maxStrikes || 3;
    let html = '';
    for(let i = 0; i < count; i++) {
        html += '<span class="strike-icon">X</span>';
    }
    for(let i = count; i < max; i++) {
        html += '<span style="font-size: 1.6rem; color: rgba(0,0,0,0.15);">X</span>';
    }
    return html;
}

// --- GAME LOGIC (MODERATOR) ---
function resetGameState(keepNames = false) {
    let t1 = keepNames ? gameState.t1Name : "Takım 1";
    let t2 = keepNames ? gameState.t2Name : "Takım 2";
    gameState = { t1Name: t1, t2Name: t2, phase: 1, qIndex: 0, t1Score: 0, t2Score: 0, revealedAnswers: [], revealedAnswerTeams: {}, autoScoredAnswers: {}, phase2Revealed: false, phase3RevealedLetters: [], phase3Points: 100, t1Strikes: 0, t2Strikes: 0 };
}

function startGame() {
    historyStack = [];
    redoStack = [];
    showScreen('mod-game-screen');
    updateModState();
}

function broadcastState() {
    if (conn && conn.open) {
        conn.send({ type: 'STATE_UPDATE', state: gameState, tournament: activeTournament });
    }
}

let transitionTimeoutId = null;

function changePhaseWithTransition(direction, callback) {
    saveState();
    
    // Clear any stale timeouts
    if (transitionTimeoutId) {
        clearTimeout(transitionTimeoutId);
        transitionTimeoutId = null;
    }
    
    // Get phase names
    const phaseNames = { 1: "ANKET", 2: "TAHMİN", 3: "ÇARKIFELEK", 4: "FİNAL" };
    const currentPhase = gameState.phase;
    const targetPhase = direction === 'prev' ? currentPhase - 1 : currentPhase + 1;
    const phaseName = phaseNames[targetPhase] || "FİNAL";
    
    // MODERATOR: Instant transition (no animation)
    callback();
    updateModState();
    
    // PLAYER: Hide question → Show phase overlay (question stays hidden)
    if (conn && conn.open) {
        conn.send({ type: 'HIDE_QUESTION' });
        broadcastSound('intermission');
        
        transitionTimeoutId = setTimeout(() => {
            if (conn && conn.open) {
                conn.send({ type: 'SHOW_PHASE_OVERLAY', phaseName: phaseName });
            }
            transitionTimeoutId = null;
        }, 500);
    }
}

function prevPhase() {
    if(gameState.phase > 1) {
        changePhaseWithTransition('prev', () => {
            gameState.phase--;
            gameState.qIndex = 0;
            resetQuestionState();
        });
    }
}

function nextPhase() {
    if(gameState.phase < 4) {
        changePhaseWithTransition('next', () => {
            gameState.phase++;
            gameState.qIndex = 0;
            resetQuestionState();
        });
    } else {
        alert("Oyun Bitti! Yarışmayı bitir butonuna basabilirsiniz.");
    }
}

function prevQuestion() {
    if(gameState.qIndex > 0) {
        saveState();
        if (transitionTimeoutId) {
            clearTimeout(transitionTimeoutId);
            transitionTimeoutId = null;
        }
        gameState.qIndex--;
        resetQuestionState();
        updateModState();
        if (conn && conn.open) {
            conn.send({ type: 'HIDE_QUESTION' });
        }
    }
}

function nextQuestion() {
    const phaseData = getPhaseData();
    if(gameState.qIndex < phaseData.length - 1) {
        saveState();
        if (transitionTimeoutId) {
            clearTimeout(transitionTimeoutId);
            transitionTimeoutId = null;
        }
        gameState.qIndex++;
        resetQuestionState();
        updateModState();
        if (conn && conn.open) {
            conn.send({ type: 'HIDE_QUESTION' });
        }
    }
}

function resetQuestionState() {
    gameState.revealedAnswers = [];
    gameState.revealedAnswerTeams = {};
    gameState.autoScoredAnswers = {};
    gameState.phase2Revealed = false;
    gameState.phase3RevealedLetters = [];
    gameState.phase3Points = 100;
    gameState.t1Strikes = 0;
    gameState.t2Strikes = 0;
    gameState.playerQuestionVisible = false;
    
    // Phase 3: Reveal 1 random letter on question load
    if (gameState.phase === 3) {
        const qData = getCurrentQuestion();
        if (qData && qData.word) {
            let unrevealed = [];
            for (let i = 0; i < qData.word.length; i++) {
                if (qData.word[i] !== ' ' && !gameState.phase3RevealedLetters.includes(i)) {
                    unrevealed.push(i);
                }
            }
            if (unrevealed.length > 0) {
                const rnd = unrevealed[Math.floor(Math.random() * unrevealed.length)];
                gameState.phase3RevealedLetters.push(rnd);
            }
        }
    }
}

function getPhaseData() {
    if(gameState.phase === 1) return activeTournament.p1;
    if(gameState.phase === 2) return activeTournament.p2;
    if(gameState.phase === 3) return activeTournament.p3;
    if(gameState.phase === 4) return activeTournament.p4;
}

function getCurrentQuestion() {
    return getPhaseData()[gameState.qIndex];
}

function updateRoomInfoDisplay() {
    // Update room code on moderator and winner screens
    const roomCodeElements = [
        document.getElementById('mod-room-code'),
        document.getElementById('winner-room-code')
    ];
    roomCodeElements.forEach(el => {
        if (el) el.innerText = roomState.roomCode || '...';
    });

    // Update moderator connection status indicator
    const isConnected = roomState.connectionStatus === 'connected';
    const modDot = document.getElementById('mod-connection-indicator');
    const modText = document.getElementById('mod-connection-text');
    if (modDot) modDot.className = isConnected ? 'status-dot connected' : 'status-dot disconnected';
    if (modText) modText.innerText = isConnected ? 'Bağlı' : 'Bağlantı Koptu';

    // Enable/disable kick player button based on connection status and player existence
    const kickBtn = document.getElementById('mod-kick-player-btn');
    if (kickBtn) {
        const playerConnected = isConnected && roomState.roomMembers.playerId !== null;
        kickBtn.disabled = !playerConnected;
        kickBtn.style.opacity = playerConnected ? '1' : '0.5';
        kickBtn.style.cursor = playerConnected ? 'pointer' : 'not-allowed';
    }
}

function updateModState() {
    updateRoomInfoDisplay();
    document.getElementById('mod-t1-name').innerText = gameState.t1Name;
    document.getElementById('mod-t2-name').innerText = gameState.t2Name;

    document.getElementById('mod-t1-score').value = gameState.t1Score;
    document.getElementById('mod-t2-score').value = gameState.t2Score;

    // Update phase label in header
    const phaseLabel = document.getElementById('phase-label');
    if (phaseLabel) {
        const phaseNames = { 1: "ANKET", 2: "TAHMİN", 3: "ÇARKIFELEK", 4: "FİNAL" };
        phaseLabel.textContent = phaseNames[gameState.phase] || 'FİNAL';
    }

    renderModContent();
    broadcastState();
}

function updateManualScore() {
    gameState.t1Score = parseInt(document.getElementById('mod-t1-score').value) || 0;
    gameState.t2Score = parseInt(document.getElementById('mod-t2-score').value) || 0;
    broadcastState();
}

function awardPoints(team, points) {
    saveState();
    if (team === 1) gameState.t1Score += points;
    else gameState.t2Score += points;
    updateModState();
}

function toggleQuestionVisibility() {
    saveState();
    gameState.playerQuestionVisible = !gameState.playerQuestionVisible;
    
    // Send to player screen only (moderator always sees question)
    if (conn && conn.open) {
        conn.send({ 
            type: gameState.playerQuestionVisible ? 'SHOW_QUESTION' : 'HIDE_QUESTION' 
        });
    }
}

// --- MODERATOR RENDERING ---
function renderModContent() {
    const container = document.getElementById('mod-active-content');

    const qData = getCurrentQuestion();

    // Moderator always sees the question
    let html = `<h2 style="font-size: 2.2rem; margin-bottom: 30px;">${qData.q}</h2>`;

    if (gameState.phase === 1 || gameState.phase === 4) {
        html += `<div class="mod-action-grid">`;
        qData.a.forEach((ans, i) => {
            const rev = gameState.revealedAnswers.includes(i);
            const teamClass = getAnswerTeamClass(i);
            html += `<button class="mod-action-btn ${rev ? 'revealed' : ''} ${teamClass}" onclick="revealAnswer(${i}, event)">
                <span>${i+1}. ${ans.text}</span>
                <span class="answer-points">${ans.points}P</span>
            </button>`;
        });
        html += `</div>`;

        // Show/Hide Question Button for player - appears AFTER answer grid
        const qBtnText = gameState.playerQuestionVisible ? "Soruyu Gizle" : "Soruyu Göster";
        html += `<div style="display: flex; justify-content: center; align-items: center; margin-top: 20px;">
            <button class="save-btn" style="background-color: #FCBF49; border-color: #e0ad32; color: #000; font-weight: bold;" onclick="toggleQuestionVisibility()">${qBtnText}</button>
        </div>`;
    }
    else if (gameState.phase === 2) {
        html += `<h3 style="font-size: 2rem;">Cevap: <span style="color:#99BC85; letter-spacing: 2px;">${qData.a}</span></h3>`;
        html += `<button class="save-btn" style="width:100%; margin-top:20px; background-color: #FCBF49; border-color: #e0ad32; color: #000; font-weight: bold;" onclick="toggleQuestionVisibility()">Soruyu Göster</button>`;
        if(!gameState.phase2Revealed) {
            html += `<button class="save-btn" style="margin-top: 20px; background-color: #FCBF49; border-color: #e0ad32; color: #000;" onclick="revealPhase2()">Cevabı Ekranda Aç</button>`;
        } else {
            html += `<button class="save-btn" style="margin-top: 20px; background-color: var(--wrong); border-color: #a0202e; color: #fff;" onclick="revealPhase2()">Cevabı Ekranda Gizle</button>`;
            html += `<p style="color:#99BC85; margin-top:20px; font-size: 1.3rem; font-weight: bold;">Cevap ekranda açık.</p>`;
        }
        const p2Pts = qData.points || 50;
        html += `<div class="mod-award-btns" style="margin-top:30px;">
            <button class="t1-btn" onclick="teamGuessedPhase2(1)">${gameState.t1Name} Bildi (+${p2Pts})</button>
            <button onclick="teamGuessedPhase2(2)">${gameState.t2Name} Bildi (+${p2Pts})</button>
        </div>`;
    }
    else if (gameState.phase === 3) {
        html += `<button class="save-btn" style="width:100%; margin-top:10px; background-color: #FCBF49; border-color: #e0ad32; color: #000; font-weight: bold;" onclick="toggleQuestionVisibility()">Soruyu Göster</button>`;
        html += `<h3 style="font-size: 2rem; margin-top: 20px;">Kelime:</h3>`;
        html += `<div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 15px;">`;
        for(let i=0; i<qData.word.length; i++) {
            let char = qData.word[i];
            if(char === ' ') {
                html += `<div style="width: 20px;"></div>`;
            } else {
                const rev = gameState.phase3RevealedLetters.includes(i);
                // Moderator-only letter toggle: hidden letters show the open-box color, revealed letters show inverse for readability
                html += `<button onclick="toggleLetter(${i})" style="width: 50px; height: 50px; font-size: 1.8rem; font-weight: bold; background: ${rev ? 'var(--primary-color)' : 'rgba(255,255,255,0.1)'}; color: ${rev ? '#fff' : 'var(--primary-color)'}; border: 2px solid ${rev ? 'var(--primary-color)' : '#1a1a18'}; border-radius: 8px; cursor: pointer;">${char}</button>`;
            }
        }
        html += `</div>`;
        html += `<p style="font-size:1.8rem; margin-top:30px;">Güncel Puan: <b style="color:#f4a261">${gameState.phase3Points}</b></p>`;
        
        let unrevealedCount = 0;
        for(let i=0; i<qData.word.length; i++) {
            if(qData.word[i] !== ' ' && !gameState.phase3RevealedLetters.includes(i)) unrevealedCount++;
        }

        if(unrevealedCount > 0) {
            html += `<button class="save-btn" style="margin-top: 20px; background-color: #FCBF49; border-color: #e0ad32; color: #000;" onclick="revealRandomLetter()">Rastgele Harf Aç (-10 Puan)</button>`;
        } else {
            html += `<p style="color:var(--correct-color); margin-top:20px; font-size: 1.3rem; font-weight: bold;">Tüm harfler açıldı.</p>`;
        }
        
        if(gameState.phase3RevealedLetters.length > 0) {
            html += `<button class="save-btn" style="margin-top: 20px; background-color: var(--wrong); border-color: #a0202e; color: #fff;" onclick="resetPhase3()">Harfleri Sıfırla (Gizle)</button>`;
        }

        html += `<div class="mod-award-btns" style="margin-top:30px;">
            <button class="t1-btn" onclick="teamGuessedPhase3(1)">${gameState.t1Name} Bildi (+${gameState.phase3Points})</button>
            <button onclick="teamGuessedPhase3(2)">${gameState.t2Name} Bildi (+${gameState.phase3Points})</button>
        </div>`;
    }

        html += `<div class="mod-award-btns" style="margin-top:20px; border-top:1px solid rgba(255,255,255,0.1); padding-top:20px;">
            <button class="t1-btn" style="background:#D53E0F; border-color:#A82E0A; color: #fff;" onclick="triggerStrike(1)">${gameState.t1Name} Yanlış (X)</button>
            <button style="background:#D53E0F; border-color:#A82E0A; color: #fff;" onclick="triggerStrike(2)">${gameState.t2Name} Yanlış (X)</button>
        </div>`;
        html += `<div class="mod-strike-display">
            <div>
                <span style="font-size: 0.75rem; color: var(--text-muted);">${gameState.t1Name} Yanlış Sayısı</span>
                <div style="margin-top: 4px;">${getStrikesHtml(1)}</div>
            </div>
            <div>
                <span style="font-size: 0.75rem; color: var(--text-muted);">${gameState.t2Name} Yanlış Sayısı</span>
                <div style="margin-top: 4px;">${getStrikesHtml(2)}</div>
            </div>
        </div>`;

    container.innerHTML = html;
}

function revealAnswer(index, event) {
    const idx = gameState.revealedAnswers.indexOf(index);
    if (idx !== -1) {
        saveState();
        gameState.revealedAnswers.splice(idx, 1);
        delete gameState.revealedAnswerTeams[index];
        hideAnswerTeamPopup();
        updateModState();
        return;
    }
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    showAnswerTeamPopup(index, event);
}

function showAnswerTeamPopup(index, event) {
    const popup = document.getElementById('answer-team-popup');
    if (!popup) {
        revealAnswerWithSelection(index, 0);
        return;
    }
    pendingRevealIndex = index;
    ignorePopupCloseUntil = Date.now() + 180;
    const team1Btn = document.getElementById('team-picker-team1');
    const team2Btn = document.getElementById('team-picker-team2');
    if (team1Btn) team1Btn.textContent = gameState.t1Name;
    if (team2Btn) team2Btn.textContent = gameState.t2Name;
    popup.classList.remove('hidden');
    const x = event ? event.clientX : (window.innerWidth / 2);
    const y = event ? event.clientY : (window.innerHeight / 2);
    const popupWidth = 220;
    const popupHeight = 170;
    const left = Math.min(Math.max(10, x + 12), window.innerWidth - popupWidth - 10);
    const top = Math.min(Math.max(10, y + 12), window.innerHeight - popupHeight - 10);
    popup.style.left = `${left}px`;
    popup.style.top = `${top}px`;
}

function hideAnswerTeamPopup() {
    const popup = document.getElementById('answer-team-popup');
    pendingRevealIndex = null;
    if (popup) popup.classList.add('hidden');
}

function pickAnswerTeam(team) {
    if (pendingRevealIndex === null) return;
    const answerIndex = pendingRevealIndex;
    hideAnswerTeamPopup();
    revealAnswerWithSelection(answerIndex, team);
}

function revealAnswerWithSelection(index, team) {
    saveState();
    const idx = gameState.revealedAnswers.indexOf(index);
    if (idx === -1) {
        gameState.revealedAnswers.push(index);
        gameState.revealedAnswerTeams[index] = team;
        if ((team === 1 || team === 2) && !gameState.autoScoredAnswers[index]) {
            const qData = getCurrentQuestion();
            const points = qData?.a?.[index]?.points || 0;
            if (points > 0) {
                if (team === 1) gameState.t1Score += points;
                else gameState.t2Score += points;
            }
            gameState.autoScoredAnswers[index] = true;
        }
        if (team === 1 || team === 2) broadcastSound('correct');
    } else {
        gameState.revealedAnswers.splice(idx, 1);
        delete gameState.revealedAnswerTeams[index];
    }
    updateModState();
}

function getAnswerTeamClass(index) {
    const team = gameState.revealedAnswerTeams[index];
    if (team === 1) return 'team1';
    if (team === 2) return 'team2';
    return 'neutral';
}

document.addEventListener('click', (event) => {
    const popup = document.getElementById('answer-team-popup');
    if (!popup || popup.classList.contains('hidden')) return;
    if (Date.now() < ignorePopupCloseUntil) return;
    if (popup.contains(event.target)) return;
    hideAnswerTeamPopup();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideAnswerTeamPopup();
});

// Action functions for Phase 2
function revealPhase2() {
    saveState();
    gameState.phase2Revealed = !gameState.phase2Revealed;
    if(gameState.phase2Revealed) {
        broadcastSound('correct');
    }
    updateModState();
}

function teamGuessedPhase2(team) {
    saveState();
    // Reveal the answer on player screen if not already revealed
    if (!gameState.phase2Revealed) {
        gameState.phase2Revealed = true;
    }
    // Award points: use question's points field if defined, otherwise default 50
    const qData = getCurrentQuestion();
    const pts = qData.points || 50;
    if (team === 1) gameState.t1Score += pts;
    else gameState.t2Score += pts;
    broadcastSound('correct');
    updateModState();
}

// Action functions for Phase 3
function teamGuessedPhase3(team) {
    saveState();
    const qData = getCurrentQuestion();
    gameState.phase3RevealedLetters = [];
    for(let i=0; i<qData.word.length; i++) {
        if(qData.word[i] !== ' ') {
            gameState.phase3RevealedLetters.push(i);
        }
    }
    awardPoints(team, gameState.phase3Points);
    broadcastSound('correct');
}

function revealRandomLetter() {
    const qData = getCurrentQuestion();
    let hiddenIndices = [];
    for(let i=0; i<qData.word.length; i++) {
        if(qData.word[i] !== ' ' && !gameState.phase3RevealedLetters.includes(i)) {
            hiddenIndices.push(i);
        }
    }
    
    if(hiddenIndices.length > 0) {
        saveState();
        const rnd = hiddenIndices[Math.floor(Math.random() * hiddenIndices.length)];
        gameState.phase3RevealedLetters.push(rnd);
        if(gameState.phase3Points > 10) gameState.phase3Points -= 10;
        updateModState();
    }
}

function resetPhase3() {
    saveState();
    gameState.phase3RevealedLetters = [];
    gameState.phase3Points = 100;
    updateModState();
}

function toggleLetter(index) {
    saveState();
    const idx = gameState.phase3RevealedLetters.indexOf(index);
    if(idx === -1) {
        gameState.phase3RevealedLetters.push(index);
        if(gameState.phase3Points > 10) gameState.phase3Points -= 10;
    } else {
        gameState.phase3RevealedLetters.splice(idx, 1);
        if(gameState.phase3Points < 100) gameState.phase3Points += 10;
    }
    updateModState();
}

// --- CONTESTANT RENDERING ---
function renderPlayerScreen() {
    updateRoomInfoDisplay();
    document.getElementById('player-t1-name').innerText = gameState.t1Name;
    document.getElementById('player-t2-name').innerText = gameState.t2Name;

    document.getElementById('player-t1-score').innerText = gameState.t1Score;
    document.getElementById('player-t2-score').innerText = gameState.t2Score;

    let t1StrikesHtml = '';
    for(let i=0; i<gameState.t1Strikes; i++) t1StrikesHtml += '<span class="strike-icon">X</span>';
    let pT1Strikes = document.getElementById('player-t1-strikes');
    if(pT1Strikes) pT1Strikes.innerHTML = t1StrikesHtml;

    let t2StrikesHtml = '';
    for(let i=0; i<gameState.t2Strikes; i++) t2StrikesHtml += '<span class="strike-icon">X</span>';
    let pT2Strikes = document.getElementById('player-t2-strikes');
    if(pT2Strikes) pT2Strikes.innerHTML = t2StrikesHtml;

    // Update phase label for player
    const phaseLabelPlayer = document.getElementById('phase-label-player');
    if (phaseLabelPlayer) {
        const phaseNames = { 1: "ANKET", 2: "TAHMİN", 3: "ÇARKIFELEK", 4: "FİNAL" };
        phaseLabelPlayer.textContent = phaseNames[gameState.phase] || 'FİNAL';
    }
    
    let pName = gameState.phase === 1 ? "Anket Soruları" : 
                gameState.phase === 2 ? "Tahmin Soruları" : 
                gameState.phase === 3 ? "Çarkıfelek" : "Final";
    document.getElementById('player-phase-display').innerText = pName;

    const qContainer = document.getElementById('player-question-container');
    const aContainer = document.getElementById('player-answers-container');
    const qData = getCurrentQuestion();
    
    if(qContainer) {
        qContainer.innerHTML = `<div class="player-question">${qData.q}</div>`;
    }

    let html = '';

    if (gameState.phase === 1 || gameState.phase === 4) {
        html += `<div class="answers-grid">`;
        qData.a.forEach((ans, i) => {
            const rev = gameState.revealedAnswers.includes(i);
            const teamClass = getAnswerTeamClass(i);
            // hidden-answer adds a 3D flip out effect in CSS
            html += `<div class="answer-box ${teamClass} ${rev ? '' : 'hidden-answer'}">
                <span class="index">${i+1}</span>
                <span class="text">${ans.text}</span>
                <span class="points">${ans.points}</span>
            </div>`;
        });
        html += `</div>`;
    } 
    else if (gameState.phase === 2) {
        html += `<div class="phase2-answer ${gameState.phase2Revealed ? '' : 'phase2-hidden'}">
            ${qData.a}
        </div>`;
    }
    else if (gameState.phase === 3) {
        html += `<div style="display:flex; flex-direction:column; align-items:center; width:100%;"><div class="word-boxes">`;
        for(let i=0; i<qData.word.length; i++) {
            let char = qData.word[i];
            if(char === ' ') {
                html += `<div class="letter-box space"></div>`;
            } else {
                const rev = gameState.phase3RevealedLetters.includes(i);
                html += `<div class="letter-box ${rev ? '' : 'hidden-letter'}">${rev ? char : ''}</div>`;
            }
        }
        html += `</div>`;
        html += `<div class="phase3-points">Soru Değeri: <b>${gameState.phase3Points}</b> Puan</div></div>`;
    }

    if(aContainer) {
        const answersWrapper = document.getElementById('player-answers-wrapper');
        const giantX = document.getElementById('giant-x');
        if(answersWrapper && giantX && !answersWrapper.contains(giantX)) {
            answersWrapper.appendChild(giantX);
        }
        aContainer.innerHTML = html;
    }
}

// --- WINNER SCREEN LOGIC ---
function promptEndGame() {
    document.getElementById('end-game-modal').classList.remove('hidden');
}

function closeEndGameModal() {
    document.getElementById('end-game-modal').classList.add('hidden');
}

function confirmEndGame() {
    closeEndGameModal();
    if (isHost && conn) {
        conn.send({ type: 'SHOW_WINNER', t1Name: gameState.t1Name, t2Name: gameState.t2Name, t1Score: gameState.t1Score, t2Score: gameState.t2Score });
    }
    showWinnerScreen();
}

function showWinnerScreen(data = null) {
    showScreen('winner-screen');
    updateRoomInfoDisplay();

    const isPlayer = data !== null;

    // Show the correct action section based on role
    document.getElementById('winner-moderator-actions').style.display = isPlayer ? 'none' : 'flex';
    document.getElementById('winner-player-actions').style.display = isPlayer ? 'flex' : 'none';

    // Reset player ready state whenever winner screen opens
    document.getElementById('player-ready-indicator').style.display = 'none';
    const rematchBtn = document.getElementById('player-rematch-btn');
    if (rematchBtn) {
        rematchBtn.dataset.ready = 'false';
        rematchBtn.textContent = 'Tekrar Oyna';
        rematchBtn.style.background = 'var(--correct-color)';
        rematchBtn.style.borderColor = '#1a7a6e';
    }

    let t1n, t2n, t1s, t2s;
    if (data) {
        t1n = data.t1Name; t2n = data.t2Name; t1s = data.t1Score; t2s = data.t2Score;
    } else {
        t1n = gameState.t1Name; t2n = gameState.t2Name; t1s = gameState.t1Score; t2s = gameState.t2Score;
    }

    let wName = "BERABERE!";
    let wScore = `${t1s} - ${t2s}`;

    if (t1s > t2s) {
        wName = t1n;
        wScore = `${t1s} Puan`;
    } else if (t2s > t1s) {
        wName = t2n;
        wScore = `${t2s} Puan`;
    }

    document.getElementById('winner-name').textContent = wName;
    document.getElementById('winner-score').textContent = wScore;

    triggerConfetti();
    playSound('champion');
}

function triggerConfetti() {
    if (typeof confetti !== 'undefined') {
        var duration = 5000;
        var animationEnd = Date.now() + duration;
        var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        var interval = setInterval(function() {
            var timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            var particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
            }));
            confetti(Object.assign({}, defaults, { particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
            }));
        }, 250);
    }
}

function showPhaseOverlay(phaseName) {
    const overlay = document.getElementById('phase-transition-overlay');
    const nameDisplay = document.getElementById('phase-name-display');

    nameDisplay.innerText = phaseName;
    overlay.classList.add('show');

    setTimeout(() => {
        overlay.classList.remove('show');
    }, 3300);
}

function kickPlayer() {
    if (!conn) {
        alert("Oyuncu bağlı değil.");
        return;
    }

    const confirmed = confirm("Bu oyuncuyu odadan atmak istediğinizden emin misiniz?");
    if (!confirmed) return;

    conn.send({ type: 'KICK_PLAYER' });
    alert("Oyuncu odadan atıldı.");

    // Close connection after kicking
    setTimeout(() => {
        if (conn) conn.close();
        roomState.playerId = null;
        roomState.roomMembers.playerId = null;
    }, 500);
}

function leaveRoomAsModerator() {
    const confirmed = confirm("Odadan çıkmak istediğinizden emin misiniz? Oyun sona erecek.");
    if (!confirmed) return;

    // Close connection to player if exists
    if (conn) {
        conn.send({ type: 'MODERATOR_LEFT_ROOM' });
        conn.close();
    }

    // Destroy peer connection
    if (peer) {
        peer.destroy();
    }

    // Reset room state
    roomState = {
        roomCode: null,
        moderatorId: null,
        playerId: null,
        connectionStatus: 'disconnected',
        roomMembers: { moderatorId: null, playerId: null },
        currentTournament: null,
        gameInProgress: false
    };

    // Return to menu
    gameState = createGameState();
    showScreen('menu-screen');
}

function togglePlayerReady() {
    const btn = document.getElementById('player-rematch-btn');
    if (!btn) return;

    const isReady = btn.dataset.ready === 'true';

    if (!isReady) {
        btn.dataset.ready = 'true';
        btn.textContent = 'Hazırım! (Moderatörü bekliyorum...)';
        btn.style.background = '#10b981';
        btn.style.borderColor = '#059669';
        if (conn) conn.send({ type: 'PLAYER_READY_FOR_REMATCH' });
    } else {
        btn.dataset.ready = 'false';
        btn.textContent = 'Tekrar Oyna';
        btn.style.background = 'var(--correct-color)';
        btn.style.borderColor = '#1a7a6e';
        if (conn) conn.send({ type: 'PLAYER_UNREADY_FOR_REMATCH' });
    }
}

let currentScreen = 1;
let userName = '';
let selectedColor = 'Red';

// Colors, seeds and flowers
const colorsList = [
    {
        name: 'Red', seed: 'seed-red.png', flower: 'flower-red.png',
        flowerName: 'Wild Flame Poppy',
        traits: ['Bold', 'Uncompromising', 'Passionate'],
        about: 'Like a poppy blooming brightest in scorched earth, you thrive under pressure and turn every obstacle into fuel.'
    },
    {
        name: 'Orange', seed: 'seed-orange.png', flower: 'flower-orange.png',
        flowerName: 'Marigold',
        traits: ['Vibrant', 'Social', 'Radiant'],
        about: 'Like the marigold, a warm and steadfast guardian, you make everyone feel instantly at home and bring people together.'
    },
    {
        name: 'Yellow', seed: 'seed-yellow.png', flower: 'flower-yellow.png',
        flowerName: 'Dwarf Sunflower',
        traits: ['Joyful', 'Hopeful', 'Dreamy'],
        about: 'Like a sunflower tracking the light, you always find the silver lining and turn toward the sun, however cloudy the day.'
    },
    {
        name: 'Green', seed: 'seed-green.png', flower: 'flower-green.png',
        flowerName: 'Creeping Thyme',
        traits: ['Calm', 'Empathetic', 'Restoring'],
        about: 'Like thyme quietly anchoring the earth, you are a patient, steady presence and a safe harbor for tired souls.'
    },
    {
        name: 'Blue', seed: 'seed-blue.png', flower: 'flower-blue.png',
        flowerName: 'Morning Glory',
        traits: ['Introspective', 'Poetic', 'Deep'],
        about: 'Like a morning glory opening in the stillness of dawn, you feel in ocean-sized depths and find beauty in quiet solitude.'
    },
    {
        name: 'Purple', seed: 'seed-purple.png', flower: 'flower-purple.png',
        flowerName: 'Night-Blooming Jasmine',
        traits: ['Mysterious', 'Luxurious', 'Dramatic'],
        about: 'Like jasmine that blooms only under cover of night, you thrive in mystery, with a sharp creative vision and a magnetic aura.'
    },
    {
        name: 'Pink', seed: 'seed-pink.png', flower: 'flower-pink.png',
        flowerName: 'Sweet Pea',
        traits: ['Whimsical', 'Loyal', 'Sentimental'],
        about: 'Like a sweet pea twining gently around a trellis, you love softly, loyally and with your whole heart.'
    }
];

// Seed ring size
const SEED_RING = {
    radiusX: 330,
    radiusY: 70,
    seedSize: 150
};

// Keywords per color. Images: keywords/<color>-<keyword>.png
const KEYWORDS = {
    Red:    ['Aggressive', 'Dangerous', 'Cathartic', 'Urgent', 'Pulsing', 'Dominant', 'Passionate'],
    Orange: ['Warm', 'Groovy', 'Energetic', 'Playful', 'Spontaneous', 'Nostalgic', 'Sociable'],
    Yellow: ['Uplifting', 'Radiant', 'Energetic', 'Frantic', 'Quirky', 'Anxious'],
    Green:  ['Organic', 'Serene', 'Restorative', 'Chill', 'Envious', 'Prosperous', 'Hypnotic'],
    Blue:   ['Melancholic', 'Atmospheric', 'Cool', 'Isolated', 'Expansive', 'Serene', 'Nostalgic'],
    Purple: ['Hypnagogic', 'Sensual', 'Enigmatic', 'Opulent', 'Mystical', 'Gothic', 'Visionary'],
    Pink:   ['Dreamy', 'Whimsical', 'Bubblegum', 'Tender', 'Nostalgic', 'Futuristic', 'Playful']
};

const KEYWORD_ORBIT = {
    pickCount: 3,
    maxSongs: 8,
    speed: 0.05
};

function keywordImage(color, keyword) {
    return `keywords/${color.toLowerCase()}-${keyword.toLowerCase()}.png`;
}

function goToPage(pageNumber) {
    // Save the name when leaving page 2
    if (pageNumber === 3) {
        const nameInput = document.getElementById('seedling-name').value.trim();
        userName = nameInput ? nameInput : 'Dear Seedling';
    }
    if (pageNumber === 4) {
        initKeywordPage();
    } else {
        stopKeywordOrbit();
    }

    for (let i = 1; i <= 4; i++) {
        const screen = document.getElementById(`page-${i}`);
        screen.classList.remove('active', 'hidden-left', 'hidden-right');
        
        if (i < pageNumber) {
            screen.classList.add('hidden-left');
        } else if (i > pageNumber) {
            screen.classList.add('hidden-right');
        } else {
            screen.classList.add('active');
        }
    }
    currentScreen = pageNumber;
    if (pageNumber === 3) {
        initSeedRing();
    }
}

// Seed ring
let ringPos = 0;
let ringTarget = 0;
let ringItems = [];
let ringActive = -1;
let ringAnimating = false;
let ringBuilt = false;
let snapTimer = null;

function initSeedRing() {
    if (!ringBuilt) buildSeedRing();
    layoutSeedRing();
    updateFlower(true);
}

function buildSeedRing() {
    ringBuilt = true;
    const ring = document.getElementById('seed-ring');
    const page = document.getElementById('page-3');

    colorsList.forEach((c, i) => {
        const item = document.createElement('div');
        item.className = 'ring-seed';
        item.setAttribute('role', 'option');
        item.setAttribute('aria-label', `${c.name} seed`);
        const img = document.createElement('img');
        img.src = c.seed;
        img.alt = '';
        img.draggable = false;
        img.onerror = () => { img.onerror = null; img.src = 'seed.png'; };
        const label = document.createElement('span');
        label.className = 'ring-seed-label';
        label.textContent = c.name;
        item.append(img, label);
        ring.appendChild(item);
        ringItems.push(item);
    });

    // Scroll wheel / trackpad
    page.addEventListener('wheel', (e) => {
        if (currentScreen !== 3) return;
        e.preventDefault();
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        ringTarget += delta * 0.006;
        startRing();
        clearTimeout(snapTimer);
        snapTimer = setTimeout(() => { ringTarget = Math.round(ringTarget); startRing(); }, 140);
    }, { passive: false });

    // Drag / swipe
    let dragStartX = null, dragStartTarget = 0, dragMoved = false;
    ring.addEventListener('pointerdown', (e) => {
        dragStartX = e.clientX;
        dragStartTarget = ringTarget;
        dragMoved = false;
        ring.setPointerCapture(e.pointerId);
    });
    ring.addEventListener('pointermove', (e) => {
        if (dragStartX === null) return;
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 5) dragMoved = true;
        ringTarget = dragStartTarget - dx / 110;
        startRing();
    });
    const endDrag = (e) => {
        if (dragStartX === null) return;
        dragStartX = null;
        if (!dragMoved) {
            // Tap: bring seed to front, or open page 4 if it's already there
            const hit = document.elementsFromPoint(e.clientX, e.clientY)
                .find(el => el.classList && el.classList.contains('ring-seed'));
            if (hit) {
                const i = ringItems.indexOf(hit);
                const n = colorsList.length;
                let diff = ((i - Math.round(ringTarget)) % n + n) % n;
                if (diff > n / 2) diff -= n;
                if (diff === 0) {
                    goToPage(4);
                } else {
                    ringTarget = Math.round(ringTarget) + diff;
                }
            }
        } else {
            ringTarget = Math.round(ringTarget);
        }
        startRing();
    };
    ring.addEventListener('pointerup', endDrag);
    ring.addEventListener('pointercancel', endDrag);

    // Arrow keys
    document.addEventListener('keydown', (e) => {
        if (currentScreen !== 3 || document.activeElement.tagName === 'INPUT') return;
        if (e.key === 'ArrowRight') { ringTarget = Math.round(ringTarget) + 1; startRing(); }
        if (e.key === 'ArrowLeft')  { ringTarget = Math.round(ringTarget) - 1; startRing(); }
        if ((e.key === 'Enter' || e.key === ' ') && document.activeElement.id === 'seed-ring') {
            e.preventDefault();
            goToPage(4);
        }
    });

    window.addEventListener('resize', layoutSeedRing);
}

function startRing() {
    if (ringAnimating) return;
    ringAnimating = true;
    requestAnimationFrame(stepRing);
}

function stepRing() {
    ringPos += (ringTarget - ringPos) * 0.14;
    if (Math.abs(ringTarget - ringPos) < 0.001) ringPos = ringTarget;
    layoutSeedRing();
    updateFlower();
    if (ringPos !== ringTarget) {
        requestAnimationFrame(stepRing);
    } else {
        ringAnimating = false;
    }
}

function layoutSeedRing() {
    const n = colorsList.length;
    const ring = document.getElementById('seed-ring');
    const w = ring.clientWidth || window.innerWidth;
    const rx = Math.min(SEED_RING.radiusX, w * (w < 600 ? 0.33 : 0.42));
    const ry = SEED_RING.radiusY * (rx / SEED_RING.radiusX);
    const size = SEED_RING.seedSize * Math.max(0.65, rx / SEED_RING.radiusX);

    const track = document.getElementById('ring-track');
    track.style.width = (rx * 2) + 'px';
    track.style.height = (ry * 2) + 'px';

    ringItems.forEach((item, i) => {
        const theta = ((i - ringPos) / n) * Math.PI * 2;
        const depth = Math.cos(theta);
        const near = (depth + 1) / 2;
        const x = Math.sin(theta) * rx;
        const y = depth * ry;
        const scale = 0.42 + 0.58 * near;
        const turn = -Math.sin(theta) * 40;

        item.style.width = size + 'px';
        item.style.transform =
            `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale}) rotateY(${turn}deg)`;
        item.style.zIndex = Math.round(near * 100);
        item.style.opacity = (0.3 + 0.7 * near).toFixed(3);
        item.style.filter = near < 0.98 ? `blur(${((1 - near) * 2).toFixed(2)}px)` : 'none';
        item.classList.toggle('is-front', near > 0.98);
    });
}

function updateFlower(force) {
    const n = colorsList.length;
    const idx = ((Math.round(ringPos) % n) + n) % n;
    if (idx === ringActive && !force) return;
    ringActive = idx;
    const c = colorsList[idx];
    selectedColor = c.name;
    ringItems.forEach((it, i) => it.setAttribute('aria-selected', i === idx));

    const img = document.getElementById('flower-photo');
    const ph = document.getElementById('flower-placeholder');
    const frame = img.parentElement;
    frame.classList.remove('flower-in');
    void frame.offsetWidth;
    frame.classList.add('flower-in');

    img.style.display = 'block';
    ph.style.display = 'none';
    img.alt = c.flowerName;
    img.onerror = () => {
        img.style.display = 'none';
        ph.style.display = 'flex';
        ph.innerHTML = `${c.flower}<br>goes here`;
    };
    img.src = c.flower;
    document.getElementById('flower-name').textContent = c.flowerName;
    document.getElementById('flower-traits').textContent = c.traits.join(' · ');
    document.getElementById('flower-about').textContent = c.about;
}

// Page 4
let kwSlots = [];
let kwPicked = [];
let kwRaf = null;
let kwPaused = false;
let kwAngle = 0;
let kwLastTime = 0;
let kwGrowStart = 0;
let kwBound = false;

function currentColor() {
    return colorsList.find(c => c.name === selectedColor) || colorsList[0];
}

function initKeywordPage() {
    const c = currentColor();
    const words = KEYWORDS[c.name] || [];

    document.getElementById('p4-title').textContent = `${userName || 'Dear Seedling'}, pick ${KEYWORD_ORBIT.pickCount} that feel like you`;
    document.getElementById('p4-sub').textContent = `Your ${c.name.toLowerCase()} seed is floating with ${words.length} vibes. Tap the ${KEYWORD_ORBIT.pickCount} that speak to you most.`;

    const seedImg = document.getElementById('p4-seed');
    seedImg.onerror = () => { seedImg.onerror = null; seedImg.src = 'seed.png'; };
    seedImg.src = c.seed;
    seedImg.alt = `${c.name} seed`;

    // Reset
    kwPicked = [];
    document.getElementById('p4-pick').hidden = false;
    document.getElementById('p4-results').hidden = true;
    const stage = document.getElementById('kw-stage');
    stage.querySelectorAll('.kw-slot').forEach(el => el.remove());

    kwSlots = words.map((word) => {
        const slot = document.createElement('button');
        slot.className = 'kw-slot';
        slot.type = 'button';
        slot.setAttribute('aria-pressed', 'false');
        slot.dataset.word = word;

        const pic = document.createElement('span');
        pic.className = 'kw-pic';
        const img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        img.onerror = () => { pic.classList.add('is-blank'); img.remove(); };
        img.src = keywordImage(c.name, word);
        pic.appendChild(img);

        const label = document.createElement('span');
        label.className = 'kw-label';
        label.textContent = word;

        slot.append(pic, label);
        slot.addEventListener('click', () => toggleKeyword(slot));
        stage.appendChild(slot);
        return slot;
    });

    if (!kwBound) {
        kwBound = true;
        // Pause spin on hover
        stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') kwPaused = true; });
        stage.addEventListener('pointerleave', () => { kwPaused = false; });
        stage.addEventListener('focusin', () => { kwPaused = true; });
        stage.addEventListener('focusout', () => { kwPaused = false; });
        document.getElementById('get-songs-btn').addEventListener('click', showSongs);
        document.getElementById('pick-again-btn').addEventListener('click', initKeywordPage);
    }

    updatePickUI();
    stopKeywordOrbit();
    kwAngle = 0;
    kwLastTime = 0;
    kwGrowStart = performance.now();
    kwRaf = requestAnimationFrame(stepKeywordOrbit);
}

function stepKeywordOrbit(now) {
    const dt = kwLastTime ? (now - kwLastTime) / 1000 : 0;
    kwLastTime = now;
    if (!kwPaused) kwAngle += dt * KEYWORD_ORBIT.speed * Math.PI * 2;

    const stage = document.getElementById('kw-stage');
    const w = stage.clientWidth;
    const t = (now - kwGrowStart) / 1000;
    const grow = Math.min(1, t / 0.9);
    const ease = 1 - Math.pow(1 - grow, 3);
    const rx = Math.min(250, w * (w < 600 ? 0.33 : 0.4)) * ease;
    const ry = rx * (w < 600 ? 0.75 : 0.6);
    const n = kwSlots.length;

    kwSlots.forEach((slot, i) => {
        const a = kwAngle + (i / n) * Math.PI * 2 - Math.PI / 2;
        const depth = Math.sin(a);
        const near = (depth + 1) / 2;
        const bob = Math.sin(t * 1.8 + i * 1.7) * 7;
        const x = Math.cos(a) * rx;
        const y = depth * ry + bob;
        const scale = (0.72 + 0.28 * near) * (0.4 + 0.6 * ease);
        slot.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${scale})`;
        slot.style.zIndex = depth > 0 ? 3 : 1;
        slot.style.opacity = ((0.6 + 0.4 * near) * ease).toFixed(3);
    });
    kwRaf = requestAnimationFrame(stepKeywordOrbit);
}

function stopKeywordOrbit() {
    if (kwRaf) cancelAnimationFrame(kwRaf);
    kwRaf = null;
}

function toggleKeyword(slot) {
    const word = slot.dataset.word;
    if (kwPicked.includes(word)) {
        kwPicked = kwPicked.filter(w => w !== word);
    } else if (kwPicked.length < KEYWORD_ORBIT.pickCount) {
        kwPicked.push(word);
    } else {
        const counter = document.getElementById('kw-counter');
        counter.textContent = `You can only pick ${KEYWORD_ORBIT.pickCount}. Tap one to unpick it.`;
        slot.classList.remove('shake');
        void slot.offsetWidth;
        slot.classList.add('shake');
        return;
    }
    updatePickUI();
}

function updatePickUI() {
    kwSlots.forEach(s => {
        const on = kwPicked.includes(s.dataset.word);
        s.classList.toggle('is-picked', on);
        s.setAttribute('aria-pressed', on);
    });
    const left = KEYWORD_ORBIT.pickCount - kwPicked.length;
    document.getElementById('kw-counter').textContent = left > 0
        ? `${kwPicked.length} / ${KEYWORD_ORBIT.pickCount} picked`
        : `${KEYWORD_ORBIT.pickCount} / ${KEYWORD_ORBIT.pickCount} picked. Ready!`;
    document.getElementById('get-songs-btn').disabled = left > 0;
}

// Rank songs by number of matching keywords
function matchSongs(color, picks) {
    return SONGS
        .filter(s => s[2] === color)
        .map((s, order) => {
            const tags = s.slice(3, 6);
            const hits = tags.filter(t => picks.includes(t));
            return { title: s[0].trim(), artist: s[1], tags, hits, order };
        })
        .filter(s => s.hits.length > 0)
        .sort((a, b) => b.hits.length - a.hits.length || a.order - b.order)
        .slice(0, KEYWORD_ORBIT.maxSongs);
}

function youtubeLink(title, artist) {
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${title} ${artist}`);
}

function escapeHtml(s) {
    return s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function showSongs() {
    const c = currentColor();
    const songs = matchSongs(c.name, kwPicked);

    document.getElementById('results-title').textContent = `${userName || 'Dear Seedling'}'s ${c.name.toLowerCase()} playlist`;
    document.getElementById('results-picks').innerHTML =
        kwPicked.map(w => `<span class="chip">${escapeHtml(w)}</span>`).join('');

    const list = document.getElementById('results-list');
    list.innerHTML = songs.length ? songs.map((s, i) => `
        <li class="song">
            <span class="song-num">${i + 1}</span>
            <span class="song-info">
                <span class="song-title">${escapeHtml(s.title)}</span>
                <span class="song-artist">${escapeHtml(s.artist)}</span>
                <span class="song-tags">${s.tags.map(t =>
                    `<span class="tag${s.hits.includes(t) ? ' is-hit' : ''}">${escapeHtml(t)}</span>`).join('')}</span>
            </span>
            <a class="song-link" href="${youtubeLink(s.title, s.artist)}" target="_blank" rel="noopener">▶ Listen</a>
        </li>`).join('')
        : '<li class="song-empty">No songs match those picks yet. Try a different mix!</li>';

    stopKeywordOrbit();
    document.getElementById('p4-pick').hidden = true;
    document.getElementById('p4-results').hidden = false;
}
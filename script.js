// --- Envelope Logic ---
const envelopeWrapper = document.getElementById('envelope-wrapper');
const envelopeOverlay = document.getElementById('envelope-overlay');
const mainContent = document.getElementById('main-content');
const openText = document.getElementById('open-text');

document.body.style.overflow = 'hidden';

envelopeWrapper.addEventListener('click', () => {
    if (envelopeWrapper.classList.contains('opening')) return;
    
    envelopeWrapper.classList.add('scale-up', 'opening');
    openText.textContent = 'جاري الفتح...';

    setTimeout(() => {
        envelopeOverlay.classList.add('fade-out');
        document.body.style.overflow = 'auto';
        
        setTimeout(() => {
            envelopeOverlay.style.display = 'none';
            mainContent.classList.remove('hidden');
            initMainContent();
        }, 800);
    }, 2200);
});

// --- Floating Hearts Generator ---
function createHearts(container, count) {
    for (let i = 0; i < count; i++) {
        const heart = document.createElement('i');
        heart.className = 'fas fa-heart heart-float';
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.fontSize = `${10 + Math.random() * 10}px`;
        heart.style.animationDuration = `${8 + Math.random() * 8}s`;
        heart.style.animationDelay = `${Math.random() * 3}s`;
        container.appendChild(heart);
    }
}
createHearts(document.getElementById('hearts-container'), 8);

// --- Main Content Init ---
function initMainContent() {
    createHearts(document.getElementById('hearts-bg'), 12);
    startCountdown();
    initVisualizer();
    loadLocalStorage();
    attachEventListeners();
}

// --- Countdown Timer ---
function startCountdown() {
    const weddingDate = new Date('2025-06-15T19:00:00').getTime();
    const update = () => {
        const now = new Date().getTime();
        const distance = weddingDate - now;
        document.getElementById('cd-days').textContent = String(Math.floor(distance / (1000 * 60 * 60 * 24))).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, '0');
    };
    update();
    setInterval(update, 1000);
}

// --- Visualizer ---
let isPlaying = false;
let visualizerInterval;
function initVisualizer() {
    const visualizer = document.getElementById('visualizer');
    for (let i = 0; i < 28; i++) {
        const bar = document.createElement('div');
        bar.className = 'bar';
        visualizer.appendChild(bar);
    }
}

document.getElementById('play-btn').addEventListener('click', function() {
    isPlaying = !isPlaying;
    this.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
    const bars = document.querySelectorAll('.bar');
    
    if (isPlaying) {
        visualizerInterval = setInterval(() => {
            bars.forEach(bar => {
                bar.style.height = `${15 + Math.random() * 45}px`;
            });
        }, 150);
    } else {
        clearInterval(visualizerInterval);
        bars.forEach(bar => bar.style.height = '8px');
    }
});

// --- Toast Notification ---
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// --- Local Storage ---
let rsvps = [];
let wishes = [];

function loadLocalStorage() {
    const storedRsvps = localStorage.getItem('wedding-rsvps');
    if (storedRsvps) rsvps = JSON.parse(storedRsvps);
    const storedWishes = localStorage.getItem('wedding-wishes');
    if (storedWishes) wishes = JSON.parse(storedWishes);
    renderRsvps();
    renderWishes();
}

// --- Event Listeners ---
function attachEventListeners() {
    // WhatsApp Share
    document.getElementById('whatsapp-btn').addEventListener('click', () => {
        const text = 'You are invited to Sophia & Alexander\'s wedding! 🤍\nSaturday, June 15, 2025 - 7:00 PM\nVenue: Rosewood Garden Estate';
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    });

    // Add to Calendar
    document.getElementById('calendar-btn').addEventListener('click', () => {
        const icsContent = [
            'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding//Sophia//EN', 'CALSCALE:GREGORIAN',
            'BEGIN:VEVENT', `UID:${Date.now()}@wedding`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
            'DTSTART:20250615T190000', 'DTEND:20250616T000000', 'SUMMARY:Sophia & Alexander\'s Wedding',
            'DESCRIPTION:Join us to celebrate our special day!', 'LOCATION:Rosewood Garden Estate, Beverly Hills',
            'END:VEVENT', 'END:VCALENDAR'
        ].join('\r\n');
        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'Wedding-Invitation.ics';
        link.click();
        showToast('Calendar event downloaded! 📅');
    });

    // Song Form
    document.getElementById('song-form').addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Your song has been added to our playlist! 🎵');
        document.getElementById('song-title-input').value = '';
        document.getElementById('song-artist-input').value = '';
    });

    // RSVP Form
    let selectedStatus = '';
    document.querySelectorAll('.radio-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.radio-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            selectedStatus = this.dataset.value;
        });
    });

    document.getElementById('rsvp-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('rsvp-name').value.trim();
        if (!name || !selectedStatus) {
            showToast('Please fill in your name and select attendance', 'error');
            return;
        }
        rsvps.unshift({ name, status: selectedStatus });
        localStorage.setItem('wedding-rsvps', JSON.stringify(rsvps));
        renderRsvps();
        document.getElementById('rsvp-name').value = '';
        document.querySelectorAll('.radio-btn').forEach(b => b.classList.remove('active'));
        selectedStatus = '';
        showToast('Thank you for your response! 💍');
    });

    // Wish Form
    document.getElementById('wish-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('wish-name').value.trim();
        const message = document.getElementById('wish-message').value.trim();
        if (!name || !message) {
            showToast('Please fill in your name and message', 'error');
            return;
        }
        wishes.unshift({ name, message, date: new Date().toISOString() });
        localStorage.setItem('wedding-wishes', JSON.stringify(wishes));
        renderWishes();
        document.getElementById('wish-name').value = '';
        document.getElementById('wish-message').value = '';
        showToast('Thank you for your wishes! 💌');
    });
}

// --- Render Functions ---
function renderRsvps() {
    const list = document.getElementById('rsvp-list');
    const items = document.getElementById('rsvp-items');
    const count = document.getElementById('rsvp-count');
    count.textContent = rsvps.length;
    
    if (rsvps.length > 0) {
        list.classList.remove('hidden');
        items.innerHTML = rsvps.slice(0, 6).map(r => `
            <div class="rsvp-item">
                <div class="rsvp-avatar"><i class="fas fa-heart"></i></div>
                <p class="rsvp-name">${r.name}</p>
                <span class="rsvp-badge ${r.status === 'declined' ? 'declined' : ''}">${r.status === 'attending' ? 'Attending' : 'Declined'}</span>
            </div>
        `).join('');
    }
}

function renderWishes() {
    const list = document.getElementById('wish-list');
    const items = document.getElementById('wish-items');
    const count = document.getElementById('wish-count');
    count.textContent = wishes.length;
    
    if (wishes.length > 0) {
        list.classList.remove('hidden');
        items.innerHTML = wishes.slice(0, 8).map(w => `
            <div class="wish-item">
                <div class="wish-quote"><i class="fas fa-quote-left"></i></div>
                <div class="wish-content">
                    <p class="wish-name">${w.name}</p>
                    <p class="wish-message">${w.message}</p>
                    <p class="wish-date">${new Date(w.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
            </div>
        `).join('');
    }
}
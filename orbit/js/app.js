// js/app.js
import { db } from './db.js';
import { Tracker } from './tracker.js';
import { ui } from './ui.js';

// Elements
const views = document.querySelectorAll('.view');
const navBtns = document.querySelectorAll('.nav-btn');
const timerDisplay = document.getElementById('main-timer');
const videoPreview = document.getElementById('screen-preview');
const placeholder = document.getElementById('video-placeholder');
const saveDialog = document.getElementById('save-modal');

let currentTracker = null;

async function init() {
    await db.init();
    
    // Check Auth
    const user = await db.getUser();
    if (user) {
        loadUser(user);
    } else {
        document.getElementById('onboarding-modal').classList.add('active');
    }

    refreshData();
    setupEventListeners();
}

function setupEventListeners() {
    // Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            views.forEach(v => v.classList.add('hidden'));
            document.getElementById(`view-${btn.dataset.view}`).classList.remove('hidden');
        });
    });

    // Onboarding
    const avatarInput = document.getElementById('avatar-input');
    avatarInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if(file) {
            const url = URL.createObjectURL(file);
            document.querySelector('#avatar-preview-area').innerHTML = `<img src="${url}">`;
        }
    });

    document.getElementById('onboarding-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('username-input').value;
        const file = document.getElementById('avatar-input').files[0];
        
        // Save to DB
        await db.saveUser(name, file);
        document.getElementById('onboarding-modal').classList.remove('active');
        document.getElementById('app').classList.remove('hidden');
        loadUser({ name, image: file });
    });

    // Tracker Controls
    currentTracker = new Tracker(
        (ms) => { // onTick
            timerDisplay.innerText = currentTracker.formatTime(ms);
        },
        (duration) => { // onStop
            document.getElementById('btn-start-capture').classList.remove('hidden');
            document.getElementById('btn-stop-capture').classList.add('hidden');
            placeholder.classList.remove('hidden');
            
            // Show Save Dialog
            document.getElementById('save-duration').innerText = currentTracker.formatTime(duration);
            saveDialog.showModal();
            
            // Handle Save
            saveDialog.onclose = async () => {
                if (saveDialog.returnValue === 'save') {
                    const tag = document.getElementById('session-tag').value;
                    await db.saveSession({
                        date: new Date(),
                        duration: duration,
                        category: tag
                    });
                    refreshData();
                }
                timerDisplay.innerText = "00:00:00";
            };
        }
    );

    document.getElementById('btn-start-capture').addEventListener('click', async () => {
        const isPomo = document.getElementById('pomodoro-toggle').checked;
        const success = await currentTracker.startCapture(videoPreview, isPomo);
        if (success) {
            document.getElementById('btn-start-capture').classList.add('hidden');
            document.getElementById('btn-stop-capture').classList.remove('hidden');
            placeholder.classList.add('hidden');
        }
    });

    document.getElementById('btn-stop-capture').addEventListener('click', () => {
        currentTracker.stopCapture();
    });

    // Demo Data Generator
    document.getElementById('generate-demo-data').addEventListener('click', async () => {
        const categories = ['Coding', 'Study', 'Entertainment', 'Browsing'];
        for(let i=0; i<20; i++) {
            const randomDur = Math.floor(Math.random() * 7200000); // 0-2 hours
            const randomCat = categories[Math.floor(Math.random() * categories.length)];
            const randomDay = new Date();
            randomDay.setDate(randomDay.getDate() - Math.floor(Math.random() * 30));
            
            await db.saveSession({
                date: randomDay,
                duration: randomDur,
                category: randomCat
            });
        }
        refreshData();
        alert("Demo data generated!");
    });

    // Settings
    document.getElementById('btn-delete-all').addEventListener('click', async () => {
        if(confirm("Are you sure? This cannot be undone.")) {
            await db.clearAll();
            location.reload();
        }
    });

    // AI Test
    document.getElementById('btn-test-ai').addEventListener('click', async () => {
        const endpoint = document.getElementById('api-endpoint').value;
        const resultBox = document.getElementById('ai-result');
        const sessions = await db.getAllSessions();

        if(!endpoint) return alert("Please provide an endpoint");

        resultBox.innerText = "Analyzing...";
        resultBox.classList.remove('hidden');

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessions })
            });
            const data = await res.json();
            resultBox.innerText = data.summary;
        } catch(e) {
            resultBox.innerText = "Error connecting to AI: " + e.message;
        }
    });
}

function loadUser(user) {
    document.getElementById('sidebar-name').innerText = user.name;
    if (user.image) {
        const url = URL.createObjectURL(user.image);
        document.getElementById('sidebar-avatar').src = url;
    }
    document.getElementById('app').classList.remove('hidden');
    document.getElementById('onboarding-modal').classList.remove('active');
}

async function refreshData() {
    const sessions = await db.getAllSessions();
    ui.renderCharts(sessions);
}

// Start
init();
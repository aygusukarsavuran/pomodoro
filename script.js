const CIRCLE_RADIUS = 120;
const CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const TIMER_MODES = {
    focus: 25 * 60,
    'short-break': 5 * 60,
    'long-break': 15 * 60
};

const COLORS = {
    focus: '#6366f1',      // Indigo
    'short-break': '#10b981', // Emerald
    'long-break': '#f59e0b'   // Amber
};

class PomodoroTimer {
    constructor() {
        this.timeLeft = TIMER_MODES.focus;
        this.currentMode = 'focus';
        this.isRunning = false;
        this.timerInterval = null;
        this.totalTime = TIMER_MODES.focus;

        // DOM Elements
        this.timeDisplay = document.getElementById('time-left');
        this.statusDisplay = document.getElementById('timer-status');
        this.circle = document.querySelector('.timer-ring-circle');
        this.startBtn = document.getElementById('start-pause-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.modeBtns = document.querySelectorAll('.mode-btn');
        this.themeToggleBtn = document.getElementById('theme-toggle');

        // Task Elements
        this.taskInput = document.getElementById('task-input');
        this.addTaskBtn = document.getElementById('add-task-btn');
        this.taskList = document.getElementById('task-list');

        this.init();
    }

    init() {
        // Setup Circle
        this.circle.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
        this.circle.style.strokeDashoffset = 0;

        // Event Listeners
        this.startBtn.addEventListener('click', () => this.toggleTimer());
        this.resetBtn.addEventListener('click', () => this.resetTimer());

        this.modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode));
        });

        // Theme Toggle
        this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());

        // Task Listeners
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Initial Display
        this.updateDisplay();
    }

    toggleTimer() {
        if (this.isRunning) {
            this.pauseTimer();
        } else {
            this.startTimer();
        }
    }

    startTimer() {
        this.isRunning = true;
        this.startBtn.textContent = 'Pause';
        this.startBtn.style.background = 'rgba(255, 255, 255, 0.1)';
        // Note: You might want to keep the primary color but change opacity or text, 
        // but for now let's keep it simple or revert to specific design choice.
        // Let's stick to the button text change for clarity, maybe darken it slightly.
        this.startBtn.style.opacity = '0.9';

        this.timerInterval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();
            this.updateCircle();

            if (this.timeLeft <= 0) {
                this.completeTimer();
            }
        }, 1000);
    }

    pauseTimer() {
        this.isRunning = false;
        this.startBtn.textContent = 'Start';
        this.startBtn.style.opacity = '1';
        clearInterval(this.timerInterval);
    }

    resetTimer() {
        this.pauseTimer();
        this.timeLeft = TIMER_MODES[this.currentMode];
        this.totalTime = TIMER_MODES[this.currentMode];
        this.updateDisplay();
        this.updateCircle();
    }

    switchMode(mode) {
        this.currentMode = mode;
        this.timeLeft = TIMER_MODES[mode];
        this.totalTime = TIMER_MODES[mode];

        // Update UI
        this.modeBtns.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-mode="${mode}"]`).classList.add('active');

        // Update Color Theme
        const newColor = COLORS[mode];
        document.documentElement.style.setProperty('--primary-color', newColor);
        document.querySelector('.blob-1').style.background = newColor;

        this.statusDisplay.textContent = mode === 'focus' ? 'Ready to Focus' : 'Time for a Break';

        this.resetTimer();
    }

    completeTimer() {
        this.pauseTimer();
        this.playNotificationSound();
        alert('Timer Completed!');
        this.resetTimer();
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        this.timeDisplay.textContent = timeString;
        document.title = `${timeString} - Focus Flow`;
    }

    updateCircle() {
        const offset = CIRCUMFERENCE - (this.timeLeft / this.totalTime) * CIRCUMFERENCE;
        this.circle.style.strokeDashoffset = offset;
    }

    playNotificationSound() {
        // Simple AudioContext beep
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

        oscillator.start();
        setTimeout(() => {
            oscillator.stop();
        }, 500); // 0.5 seconds
    }

    toggleTheme() {
        document.body.classList.toggle('light-theme');
        const isLight = document.body.classList.contains('light-theme');
        const icon = this.themeToggleBtn.querySelector('i');

        if (isLight) {
            icon.classList.replace('bx-moon', 'bx-sun');
        } else {
            icon.classList.replace('bx-sun', 'bx-moon');
        }
    }

    // --- Task Management ---

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text) return;

        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <span>${text}</span>
            <div class="task-actions">
                <button class="task-action-btn check" title="Complete"><i class='bx bx-check'></i></button>
                <button class="task-action-btn delete" title="Delete"><i class='bx bx-trash'></i></button>
            </div>
        `;

        // Add listeners to new buttons
        li.querySelector('.check').addEventListener('click', () => {
            li.classList.toggle('completed');
        });

        li.querySelector('.delete').addEventListener('click', () => {
            li.remove();
        });

        this.taskList.prepend(li);
        this.taskInput.value = '';
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});

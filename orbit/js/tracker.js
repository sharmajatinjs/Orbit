// js/tracker.js
export class Tracker {
    constructor(onTick, onStop) {
        this.mediaStream = null;
        this.mediaRecorder = null;
        this.startTime = null;
        this.timerInterval = null;
        this.onTick = onTick; // Callback to update UI timer
        this.onStop = onStop; // Callback when session ends
        this.isPomodoro = false;
        this.pomodoroLimit = 25 * 60 * 1000;
    }

    async startCapture(videoElement, usePomodoro = false) {
        try {
            // Privacy: Ask browser for permission
            this.mediaStream = await navigator.mediaDevices.getDisplayMedia({
                video: { cursor: "always" },
                audio: false
            });

            videoElement.srcObject = this.mediaStream;
            this.isPomodoro = usePomodoro;
            this.startTime = Date.now();
            
            // Listen for the browser's "Stop Sharing" floating bar interaction
            this.mediaStream.getVideoTracks()[0].onended = () => {
                this.stopCapture();
            };

            this.startTimer();
            return true;
        } catch (err) {
            console.error("Error starting capture:", err);
            return false;
        }
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            const elapsed = Date.now() - this.startTime;
            
            // Pomodoro check
            if (this.isPomodoro && elapsed >= this.pomodoroLimit) {
                this.notify("Pomodoro Complete! Take a break.");
                this.stopCapture();
            }

            this.onTick(elapsed);
        }, 1000);
    }

    stopCapture() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
        }
        
        clearInterval(this.timerInterval);
        
        const duration = Date.now() - this.startTime;
        this.onStop(duration);
        
        // Reset state
        this.mediaStream = null;
        this.startTime = null;
    }

    notify(msg) {
        if (Notification.permission === "granted") {
            new Notification("Orbit Focus", { body: msg });
        } else if (Notification.permission !== "denied") {
            Notification.requestPermission().then(permission => {
                if (permission === "granted") new Notification("Orbit Focus", { body: msg });
            });
        } else {
            alert(msg);
        }
    }

    formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const h = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
        const s = (totalSeconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    }
}
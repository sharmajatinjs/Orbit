// js/ui.js
export const ui = {
    renderCharts(sessions) {
        this.renderDistribution(sessions);
        this.renderContribution(sessions);
        this.renderStats(sessions);
    },

    renderStats(sessions) {
        // Calculate totals
        const today = new Date().toDateString();
        const todaySessions = sessions.filter(s => new Date(s.date).toDateString() === today);
        const totalMs = todaySessions.reduce((acc, curr) => acc + curr.duration, 0);
        
        // Update Daily Total
        const hours = (totalMs / (1000 * 60 * 60)).toFixed(1);
        document.getElementById('daily-total').innerText = `${hours}h`;

        // Update Goal (Target 1000 hours)
        const totalAllTime = sessions.reduce((acc, curr) => acc + curr.duration, 0);
        const totalAllHours = totalAllTime / (1000 * 60 * 60);
        const percent = Math.min((totalAllHours / 1000) * 100, 100).toFixed(2);
        document.getElementById('goal-progress').style.width = `${percent}%`;

        // Top Category
        if (sessions.length > 0) {
            const counts = {};
            sessions.forEach(s => counts[s.category] = (counts[s.category] || 0) + s.duration);
            const top = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
            document.getElementById('top-category').innerText = top;
        }
    },

    renderDistribution(sessions) {
        const container = document.getElementById('category-chart');
        container.innerHTML = '';
        
        const counts = {};
        sessions.forEach(s => counts[s.category] = (counts[s.category] || 0) + s.duration);
        
        const max = Math.max(...Object.values(counts), 1); // Avoid div by zero

        for (const [cat, dur] of Object.entries(counts)) {
            const height = (dur / max) * 100;
            const group = document.createElement('div');
            group.className = 'bar-group';
            group.innerHTML = `
                <div class="bar" style="height: ${height}%"></div>
                <span class="bar-label">${cat}</span>
            `;
            container.appendChild(group);
        }
    },

    renderContribution(sessions) {
        const grid = document.getElementById('contribution-grid');
        grid.innerHTML = '';

        // Generate last 30 days
        const days = [];
        for (let i = 29; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(d.toDateString());
        }

        days.forEach(dayStr => {
            // Find sessions for this day
            const daySessions = sessions.filter(s => new Date(s.date).toDateString() === dayStr);
            const totalDur = daySessions.reduce((acc, curr) => acc + curr.duration, 0);
            const hours = totalDur / (1000 * 60 * 60);

            let level = 0;
            if (hours > 0) level = 1;
            if (hours > 2) level = 2;
            if (hours > 5) level = 3;

            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.dataset.level = level;
            cell.title = `${dayStr}: ${hours.toFixed(1)}h`;
            grid.appendChild(cell);
        });
    }
};
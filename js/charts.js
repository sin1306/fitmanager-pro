// Initializing Chart.js for Profile Screen

const ChartManager = {
    currentChart: null,

    renderChart: function(canvasId, type, data) {
        const ctx = document.getElementById(canvasId);
        if(!ctx) return;

        if (data.length === 0) {
            ctx.parentNode.innerHTML = '<div style="text-align:center; padding:40px; color:var(--text-muted);">측정 기록이 없습니다.<br>오늘 측정값을 입력해보세요.</div>';
            return;
        }

        if (this.currentChart) {
            this.currentChart.destroy();
        }

        const labels = data.map(d => {
            const date = new Date(d.date);
            return `${date.getMonth()+1}/${date.getDate()}`;
        });
        
        let datasetData = [];
        let labelName = '';
        let lineColor = '';

        if (type === 'weight') {
            datasetData = data.map(d => d.weight);
            labelName = '체중 (kg)';
            lineColor = '#4CAF50';
        } else if (type === 'muscle') {
            datasetData = data.map(d => d.muscle);
            labelName = '골격근량 (kg)';
            lineColor = '#2196F3';
        } else if (type === 'fat') {
            datasetData = data.map(d => d.fat);
            labelName = '체지방률 (%)';
            lineColor = '#E91E63';
        }

        const isDarkMode = document.body.classList.contains('dark-mode');

        let defaultOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    }
                },
                y: {
                    beginAtZero: false
                }
            }
        };

        if (isDarkMode) {
            defaultOptions.scales.x.ticks = { color: '#BBBBBB' };
            defaultOptions.scales.y.ticks = { color: '#BBBBBB' };
            defaultOptions.scales.x.grid = { display: true, color: 'rgba(255,255,255,0.1)' };
            
            if (!defaultOptions.scales.y.grid) defaultOptions.scales.y.grid = {};
            defaultOptions.scales.y.grid.color = 'rgba(255,255,255,0.1)';
            
            defaultOptions.plugins.tooltip.backgroundColor = '#1A2B4A';
        }

        this.currentChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: labelName,
                    data: datasetData,
                    borderColor: lineColor,
                    backgroundColor: lineColor + '33',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: lineColor,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: defaultOptions
        });
    }
};

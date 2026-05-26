// ======================== ADVANCED CHART.JS FUNCTIONS ========================

let monthlyChart, realTimeChart, trendChart;
let translations = {};
let currentLanguage = 'fr';

// Load translations
async function loadTranslations() {
    try {
        const response = await fetch('/static/translations.json');
        translations = await response.json();
        currentLanguage = localStorage.getItem('language') || 'fr';
    } catch (error) {
        console.error('Error loading translations:', error);
    }
}

function t(key) {
    return translations[currentLanguage]?.[key] || key;
}

// ======================== CHART CONFIGURATION ========================

const chartConfig = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: true,
            labels: {
                font: { size: 12, weight: 'bold' },
                padding: 15,
                usePointStyle: true
            }
        },
        tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            titleFont: { size: 14, weight: 'bold' },
            bodyFont: { size: 12 },
            borderColor: 'rgba(255, 255, 255, 0.3)',
            borderWidth: 1,
            cornerRadius: 8,
            displayColors: true,
            callbacks: {
                label: function(context) {
                    let label = context.dataset.label || '';
                    if (label) {
                        label += ': ';
                    }
                    if (context.parsed.y !== null) {
                        label += context.parsed.y.toFixed(2) + ' kWh';
                    }
                    return label;
                },
                afterLabel: function(context) {
                    // Show percentage change if available
                    if (context.datasetIndex === 0 && context.dataIndex > 0) {
                        const current = context.dataset.data[context.dataIndex];
                        const previous = context.dataset.data[context.dataIndex - 1];
                        const change = ((current - previous) / previous * 100).toFixed(1);
                        return `Change: ${change > 0 ? '+' : ''}${change}%`;
                    }
                    return '';
                }
            }
        }
    }
};

// ======================== MONTHLY CHART ========================

async function loadMonthlyChart() {
    console.log('Loading monthly chart...');
    try {
        const response = await fetch('/api/consumption/monthly');
        if (!response.ok) throw new Error('API Error: ' + response.status);
        const data = await response.json();

        const ctx = document.getElementById('monthlyChart');
        if (!ctx) {
            console.error('Monthly chart canvas not found');
            return;
        }

        // Destroy existing chart if it exists
        if (monthlyChart) {
            monthlyChart.destroy();
        }

        monthlyChart = new Chart(ctx.getContext('2d'), {
            type: 'bar',
            data: {
                labels: data.map(d => d.month),
                datasets: [{
                    label: t('monthly_consumption'),
                    data: data.map(d => d.consumption),
                    backgroundColor: [
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(54, 162, 235, 0.7)',
                        'rgba(255, 206, 86, 0.7)',
                        'rgba(75, 192, 192, 0.7)',
                        'rgba(153, 102, 255, 0.7)',
                        'rgba(255, 159, 64, 0.7)',
                        'rgba(201, 203, 207, 0.7)',
                        'rgba(255, 99, 132, 0.7)',
                        'rgba(54, 162, 235, 0.7)',
                        'rgba(255, 206, 86, 0.7)',
                        'rgba(75, 192, 192, 0.7)',
                        'rgba(153, 102, 255, 0.7)'
                    ],
                    borderColor: [
                        'rgb(255, 99, 132)',
                        'rgb(54, 162, 235)',
                        'rgb(255, 206, 86)',
                        'rgb(75, 192, 192)',
                        'rgb(153, 102, 255)',
                        'rgb(255, 159, 64)',
                        'rgb(201, 203, 207)',
                        'rgb(255, 99, 132)',
                        'rgb(54, 162, 235)',
                        'rgb(255, 206, 86)',
                        'rgb(75, 192, 192)',
                        'rgb(153, 102, 255)'
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    hoverBackgroundColor: 'rgba(75, 192, 192, 0.9)',
                    hoverBorderWidth: 3
                }]
            },
            options: {
                ...chartConfig,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: t('kWh')
                        },
                        grid: {
                            drawBorder: false,
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                },
                animation: {
                    duration: 800,
                    easing: 'easeInOutQuart'
                }
            }
        });

        // Add download button
        addChartDownloadButton('monthlyChart', 'monthly_consumption.png');
    } catch (error) {
        console.error('Error loading monthly chart:', error);
    }
}

// ======================== REAL-TIME CHART ========================

async function loadRealTimeChart() {
    console.log('Loading real-time chart...');
    try {
        const response = await fetch('/api/consumption/real_time');
        if (!response.ok) throw new Error('API Error: ' + response.status);
        const data = await response.json();

        const ctx = document.getElementById('realTimeChart');
        if (!ctx) {
            console.error('Real-time chart canvas not found');
            return;
        }

        if (realTimeChart) {
            realTimeChart.destroy();
        }

        realTimeChart = new Chart(ctx.getContext('2d'), {
            type: 'line',
            data: {
                labels: data.map(d => d.hour + 'h'),
                datasets: [{
                    label: t('real_time'),
                    data: data.map(d => d.consumption),
                    borderColor: 'rgb(255, 99, 132)',
                    backgroundColor: 'rgba(255, 99, 132, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 5,
                    pointBackgroundColor: 'rgb(255, 99, 132)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 7,
                    pointHoverBackgroundColor: 'rgb(255, 59, 92)',
                    pointHoverBorderWidth: 3
                }]
            },
            options: {
                ...chartConfig,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            drawBorder: false,
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            drawBorder: false,
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                }
            }
        });

        addChartDownloadButton('realTimeChart', 'real_time_consumption.png');
    } catch (error) {
        console.error('Error loading real-time chart:', error);
    }
}

// ======================== TREND CHART ========================

async function loadTrendChart() {
    console.log('Loading trend chart...');
    try {
        const response = await fetch('/api/trends');
        if (!response.ok) throw new Error('API Error: ' + response.status);
        const data = await response.json();

        const ctx = document.getElementById('trendChart');
        if (!ctx) {
            console.error('Trend chart canvas not found');
            return;
        }

        if (trendChart) {
            trendChart.destroy();
        }

        trendChart = new Chart(ctx.getContext('2d'), {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: t('trends'),
                    data: data.data,
                    borderColor: 'rgb(153, 102, 255)',
                    backgroundColor: 'rgba(153, 102, 255, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3,
                    pointRadius: 6,
                    pointBackgroundColor: 'rgb(153, 102, 255)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 8,
                    pointHoverBackgroundColor: 'rgb(120, 70, 210)',
                    pointHoverBorderWidth: 3
                }]
            },
            options: {
                ...chartConfig,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Cumulative kWh'
                        },
                        grid: {
                            drawBorder: false,
                            color: 'rgba(0, 0, 0, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            drawBorder: false,
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                }
            }
        });

        addChartDownloadButton('trendChart', 'trend_consumption.png');
    } catch (error) {
        console.error('Error loading trend chart:', error);
    }
}

// ======================== DOWNLOAD CHART AS IMAGE ========================

function addChartDownloadButton(canvasId, fileName) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    // Find or create download button
    const container = canvas.parentElement;
    let downloadBtn = container.querySelector('.chart-download-btn');
    
    if (!downloadBtn) {
        downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn btn-sm btn-outline-primary chart-download-btn';
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> ' + t('download');
        downloadBtn.style.marginTop = '10px';
        
        downloadBtn.addEventListener('click', function() {
            downloadChartAsImage(canvasId, fileName);
        });
        
        container.appendChild(downloadBtn);
    }
}

function downloadChartAsImage(canvasId, fileName) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    try {
        // Get the chart canvas
        const chartCanvas = canvas;
        const link = document.createElement('a');
        link.href = chartCanvas.toDataURL('image/png', 1.0);
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('Chart downloaded:', fileName);
        alert(t('success') + ': ' + fileName + ' ' + t('download'));
    } catch (error) {
        console.error('Error downloading chart:', error);
        alert(t('error') + ': ' + error.message);
    }
}

// ======================== AUTO-UPDATE CHARTS ========================

async function autoUpdateRealTimeChart() {
    console.log('Auto-updating real-time chart...');
    try {
        const response = await fetch('/api/consumption/real_time/update');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        
        if (realTimeChart) {
            realTimeChart.data.datasets[0].data = data.map(d => d.consumption);
            realTimeChart.update('none');
        }
    } catch (error) {
        console.error('Error auto-updating:', error);
    }
}

// ======================== EXPORT ALL DATA ========================

async function exportAllData() {
    try {
        const monthly = await fetch('/api/consumption/monthly').then(r => r.json());
        const realTime = await fetch('/api/consumption/real_time').then(r => r.json());
        const trends = await fetch('/api/trends').then(r => r.json());
        const points = await fetch('/api/points').then(r => r.json());
        const co2 = await fetch('/api/co2').then(r => r.json());

        const exportData = {
            export_date: new Date().toISOString(),
            monthly_consumption: monthly,
            real_time_consumption: realTime,
            trends: trends,
            gamification: points,
            co2_emissions: co2
        };

        const json = JSON.stringify(exportData, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ecoenergy_data_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log('Data exported successfully');
    } catch (error) {
        console.error('Error exporting data:', error);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    await loadTranslations();
    loadMonthlyChart();
    loadRealTimeChart();
    loadTrendChart();
    
    // Auto-refresh every 2 seconds
    setInterval(autoUpdateRealTimeChart, 2000);
});

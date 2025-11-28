function montreStatsJwe(nom, stats) {
    document.getElementById('playerName').innerText = nom;
    document.getElementById('playerStats').innerText = stats;
    document.getElementById('playerModal').style.display = 'flex';
}

function fermeModal() {
    document.getElementById('playerModal').style.display = 'none';
}
const evoCtx = document.getElementById('evolutionChart').getContext('2d');
new Chart(evoCtx, {
    type: 'line',
    data: {
        labels: ['Janvye', 'Fevriye', 'Mas', 'Avril', 'Me'],
        datasets: [{
            label: 'Gòl pa mwa',
            data: [2, 1, 3, 0, 2],
            backgroundColor: 'rgba(255, 206, 86, 0.2)',
            borderColor: 'rgba(255, 206, 86, 1)',
            borderWidth: 2,
            tension: 0.3
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { position: 'top' }
        }
    }
});
document.getElementById('teamFilter').addEventListener('change', function() {
    let selectedTeam = this.value;
    teamStatsChart.data.labels = ['Racing', 'Violette', 'Cavaly', 'FICA', 'Tempête', 'Baltimore'];

    if (selectedTeam !== "tout") {
        let index = teamStatsChart.data.labels.indexOf(selectedTeam);
        teamStatsChart.data.labels = [selectedTeam];
        teamStatsChart.data.datasets.forEach(dataset => {
            dataset.data = [dataset.data[index]];
        });
    } else {
        teamStatsChart.data.labels = ['Racing', 'Violette', 'Cavaly', 'FICA', 'Tempête', 'Baltimore'];
        teamStatsChart.data.datasets[0].data = [15, 12, 8, 6, 5, 3]; // refè done yo
        teamStatsChart.data.datasets[1].data = [10, 14, 7, 5, 4, 2];
    }
    teamStatsChart.update();
});
function updatePlayerStats(player, action) {
    // Mise à jour des statistiques pour un joueur spécifique
    if (player === 'Jean-Pierre Mondestin') {
        if (action === 'goal') {
            document.getElementById('playerGoals').innerText++;
        } else if (action === 'assist') {
            document.getElementById('playerAssists').innerText++;
        }
        // Ajoutez d'autres conditions selon les actions (fautes, tirs, etc.)
    }
}
function calculateAdvancedStats(actions) {
    const totalShots = actions.filter(action => action === 'Tir').length;
    const goals = actions.filter(action => action === 'But').length;
    const passes = actions.filter(action => action === 'Passe décisive').length;
    
    // Exemple simple de xG (but attendu) basé sur les tirs
    const xG = totalShots * 0.1; // En moyenne, un tir aurait 0.1 de chances de devenir un but
    
    // Affichage des statistiques avancées
    document.getElementById('advancedStats').innerHTML = `
        <p>Total de tirs : ${totalShots}</p>
        <p>Buts : ${goals}</p>
        <p>xG : ${xG}</p>
        <p>Passes réussies : ${passes}</p>
    `;
}
let playerChart = null;

function updateIndividualStats(playerName) {
    const stats = playerStats[playerName];
    document.getElementById('playerGoals').textContent = stats.goals;
    document.getElementById('playerAssists').textContent = stats.assists;
    document.getElementById('playerFouls').textContent = stats.fouls;
    document.getElementById('playerShots').textContent = stats.shots;

    updatePlayerChart(playerName, stats);
}

function updatePlayerChart(playerName, stats) {
    const data = {
        labels: ['Buts', 'Passes', 'Fautes', 'Tirs'],
        datasets: [{
            label: `Statistik pou ${playerName}`,
            data: [stats.goals, stats.assists, stats.fouls, stats.shots],
            backgroundColor: [
                'rgba(75, 192, 192, 0.6)',
                'rgba(255, 205, 86, 0.6)',
                'rgba(255, 99, 132, 0.6)',
                'rgba(153, 102, 255, 0.6)'
            ],
            borderWidth: 1
        }]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    precision: 0
                }
            }
        }
    };

    if (playerChart) {
        playerChart.destroy(); // retire ansyen grafik la anvan mete nouvo a
    }

    const ctx = document.getElementById('playerChart').getContext('2d');
    playerChart = new Chart(ctx, config);
}
let comparisonChart = null;

function updateComparisonChart() {
    const playerA = document.getElementById('playerCompareA').value;
    const playerB = document.getElementById('playerCompareB').value;

    if (!playerA || !playerB || playerA === playerB) {
        return; // evite konpare 1 sèl oswa 2 jwè ki menm
    }

    const statsA = playerStats[playerA];
    const statsB = playerStats[playerB];

    const data = {
        labels: ['Buts', 'Passes', 'Fautes', 'Tirs'],
        datasets: [
            {
                label: playerA,
                data: [statsA.goals, statsA.assists, statsA.fouls, statsA.shots],
                backgroundColor: 'rgba(54, 162, 235, 0.6)'
            },
            {
                label: playerB,
                data: [statsB.goals, statsB.assists, statsB.fouls, statsB.shots],
                backgroundColor: 'rgba(255, 99, 132, 0.6)'
            }
        ]
    };

    const config = {
        type: 'bar',
        data: data,
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    precision: 0
                }
            }
        }
    };

    if (comparisonChart) {
        comparisonChart.destroy();
    }

    const ctx = document.getElementById('comparisonChart').getContext('2d');
    comparisonChart = new Chart(ctx, config);
}

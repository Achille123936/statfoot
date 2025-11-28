/**
 * SCRIPT PRINCIPAL - STATFOOT HAITI
 * Gère toutes les fonctionnalités du site
 */

document.addEventListener('DOMContentLoaded', function() {
    // ========== CONSTANTES ==========
    const API_URL = 'api/';
    const CURRENT_SEASON = '2023-2024';
    
    // ========== FONCTIONS GÉNÉRALES ==========
    
    /**
     * Formatte une date en français
     * @param {string} dateString 
     * @returns {string}
     */
    function formatDate(dateString) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('fr-FR', options);
    }

    /**
     * Affiche un message d'erreur
     * @param {string} message 
     */
    function showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        document.body.prepend(errorDiv);
        setTimeout(() => errorDiv.remove(), 5000);
    }

    // ========== FONCTIONS POUR LA PAGE D'ACCUEIL ==========
    
    function loadHomepage() {
        if (!document.querySelector('.home-page')) return;
        
        // Charger les derniers résultats
        fetch(`${API_URL}matches?status=finished&_limit=3`)
            .then(response => response.json())
            .then(matches => {
                const container = document.querySelector('.last-results .match-cards');
                matches.forEach(match => {
                    container.appendChild(createMatchCard(match));
                });
            })
            .catch(error => showError("Erreur de chargement des matchs"));
        
        // Charger les prochains matchs
        fetch(`${API_URL}matches?status=scheduled&_limit=3`)
            .then(response => response.json())
            .then(matches => {
                const container = document.querySelector('.next-matches .match-cards');
                matches.forEach(match => {
                    container.appendChild(createMatchCard(match));
                });
            });
    }

    /**
     * Crée une carte de match
     * @param {Object} match 
     * @returns {HTMLElement}
     */
    function createMatchCard(match) {
        const card = document.createElement('div');
        card.className = 'match-card';
        
        card.innerHTML = `
            <div class="teams">
                <span class="team home-team">${match.home_team.name}</span>
                <span class="vs">vs</span>
                <span class="team away-team">${match.away_team.name}</span>
            </div>
            <div class="match-info">
                <span class="date">${formatDate(match.date)}</span>
                ${match.status === 'finished' ? 
                    `<span class="score">${match.home_score} - ${match.away_score}</span>` :
                    `<span class="time">${match.date.split('T')[1].substring(0,5)}</span>`
                }
            </div>
            <a href="match.html?id=${match.id}" class="btn">Détails</a>
        `;
        
        return card;
    }

    // ========== FONCTIONS POUR LA PAGE DES MATCHS ==========
    
    function loadMatchesPage() {
        if (!document.querySelector('.matches-page')) return;
        
        const monthSelect = document.getElementById('month-select');
        const yearSelect = document.getElementById('year-select');
        const matchesContainer = document.querySelector('.match-list');
        
        // Charger les matchs selon le mois/année sélectionné
        function loadMatches() {
            const month = monthSelect.value;
            const year = yearSelect.value;
            
            fetch(`${API_URL}matches?month=${month}&year=${year}`)
                .then(response => response.json())
                .then(matches => {
                    matchesContainer.innerHTML = '';
                    
                    if (matches.length === 0) {
                        matchesContainer.innerHTML = '<p>Aucun match programmé ce mois-ci</p>';
                        return;
                    }
                    
                    matches.forEach(match => {
                        matchesContainer.appendChild(createMatchListItem(match));
                    });
                });
        }
        
        // Écouteurs pour les changements de sélection
        monthSelect.addEventListener('change', loadMatches);
        yearSelect.addEventListener('change', loadMatches);
        
        // Charger les matchs du mois courant
        loadMatches();
    }

    // ========== FONCTIONS POUR LA PAGE CLASSEMENT ==========
    
    function loadStandings() {
        if (!document.querySelector('.standings-page')) return;
        
        fetch(`${API_URL}standings?season=${CURRENT_SEASON}`)
            .then(response => response.json())
            .then(standings => {
                const tableBody = document.querySelector('.standings-table tbody');
                tableBody.innerHTML = '';
                
                standings.forEach((team, index) => {
                    const row = document.createElement('tr');
                    
                    row.innerHTML = `
                        <td>${index + 1}</td>
                        <td class="team-name">
                            <img src="assets/logos/${team.logo}" alt="${team.name}">
                            ${team.name}
                        </td>
                        <td>${team.played}</td>
                        <td>${team.wins}</td>
                        <td>${team.draws}</td>
                        <td>${team.losses}</td>
                        <td>${team.goals_for}</td>
                        <td>${team.goals_against}</td>
                        <td>${team.goal_difference}</td>
                        <td class="points">${team.points}</td>
                    `;
                    
                    tableBody.appendChild(row);
                });
            });
    }

    // ========== FONCTIONS POUR LA PAGE STATISTIQUES ==========
    
    function loadStats() {
        if (!document.querySelector('.stats-page')) return;
        
        // Top buteurs
        fetch(`${API_URL}players?sort=-goals&_limit=5`)
            .then(response => response.json())
            .then(players => {
                const container = document.querySelector('.top-scorers');
                players.forEach(player => {
                    container.appendChild(createPlayerStatCard(player, 'goals', '⚽'));
                });
            });
        
        // Top passeurs
        fetch(`${API_URL}players?sort=-assists&_limit=5`)
            .then(response => response.json())
            .then(players => {
                const container = document.querySelector('.top-assists');
                players.forEach(player => {
                    container.appendChild(createPlayerStatCard(player, 'assists', '🅰️'));
                });
            });
    }

    // ========== FONCTIONS POUR LA PAGE ADMIN ==========
    
    function initAdminPage() {
        if (!document.querySelector('.admin-page')) return;
        
        // Gestion de la soumission du formulaire
        document.getElementById('add-match-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const matchData = {
                home_team_id: formData.get('home_team'),
                away_team_id: formData.get('away_team'),
                date: `${formData.get('match-date')}T${formData.get('match-time')}`,
                venue: formData.get('venue')
            };
            
            fetch(`${API_URL}matches`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
                },
                body: JSON.stringify(matchData)
            })
            .then(response => {
                if (response.ok) {
                    alert('Match ajouté avec succès!');
                    this.reset();
                } else {
                    throw new Error('Erreur lors de l\'ajout');
                }
            })
            .catch(error => {
                showError(error.message);
            });
        });
    }

    // ========== INITIALISATION ==========
    
    // Détecter la page courante et charger les données appropriées
    if (document.querySelector('.home-page')) {
        loadHomepage();
    } else if (document.querySelector('.matches-page')) {
        loadMatchesPage();
    } else if (document.querySelector('.standings-page')) {
        loadStandings();
    } else if (document.querySelector('.stats-page')) {
        loadStats();
    } else if (document.querySelector('.admin-page')) {
        initAdminPage();
    }
    
    // Gestion des transitions entre pages
    document.querySelectorAll('a[href^=""]').forEach(link => {
        link.addEventListener('click', function(e) {
            if (this.getAttribute('target') !== '_blank') {
                e.preventDefault();
                document.body.classList.add('page-transition-out');
                setTimeout(() => {
                    window.location.href = this.href;
                }, 300);
            }
        });
    });
});
// JS pou paj Endèks (index.js)
// Chaje dènye rezilta ak pwochen match
import { getLastResults, getNextMatches } from "./Api.js";

function renderLastResults(results) {
    const container = document.getElementById("last-results");
    container.innerHTML = "";
    results.forEach(match => {
        container.innerHTML += `
            <div class="match-card">
                <strong>${match.team1}</strong> vs <strong>${match.team2}</strong>
                <p>Rezilta: ${match.score}</p>
            </div>
        `;
    });
}

function renderNextMatches(matches) {
    const container = document.getElementById("next-matches");
    container.innerHTML = "";
    matches.forEach(match => {
        container.innerHTML += `
            <div class="match-card">
                <strong>${match.team1}</strong> vs <strong>${match.team2}</strong>
                <p>Dat: ${match.date}</p>
            </div>
        `;
    });
}

window.addEventListener('DOMContentLoaded', async () => {
    const lastResults = await getLastResults();
    renderLastResults(lastResults);
    const nextMatches = await getNextMatches();
    renderNextMatches(nextMatches);
});


// JS pou paj Kalandriye Match (matches.js)
import { getMatchCalendar } from "./Api.js";

let months = [];
let currentIndex = 0;

function renderCalendar(month) {
    document.getElementById('current-month').textContent = month;
    const calendar = getMatchCalendar()[month] || [];
    const container = document.getElementById('match-list');
    container.innerHTML = '';
    if (!calendar.length) {
        container.innerHTML = '<p>Pa gen match disponib pou mwa sa.</p>';
        return;
    }
    calendar.forEach(m => {
        container.innerHTML += `
            <div class="match-item">
                <strong>${m.team1}</strong> vs <strong>${m.team2}</strong>
                <p>${m.date}</p>
            </div>
        `;
    });
}

window.addEventListener('DOMContentLoaded', () => {
    months = Object.keys(getMatchCalendar());
    renderCalendar(months[currentIndex]);
    document.getElementById('prev-month').onclick = () => {
        currentIndex = (currentIndex - 1 + months.length) % months.length;
        renderCalendar(months[currentIndex]);
    };
    document.getElementById('next-month').onclick = () => {
        currentIndex = (currentIndex + 1) % months.length;
        renderCalendar(months[currentIndex]);
    };
});


// JS pou paj Jwè (joueurs.js)
import { getPlayers, getTeams } from "./Api.js";

function renderPlayers(list) {
    const container = document.getElementById('players-container');
    container.innerHTML = '';
    list.forEach(player => {
        const team = getTeams().find(t => t.id === player.teamId) || { name: 'Enkoni' };
        container.innerHTML += `
            <div class="player-card">
                <div class="player-photo">
                    <img src="assets/players/${player.photo}" alt="${player.name}">
                </div>
                <div class="player-info">
                    <h4>${player.name}</h4>
                    <p><i class="fas fa-tshirt"></i> ${team.name}</p>
                    <p><i class="fas fa-map-marker-alt"></i> ${player.position}</p>
                    <p><i class="fas fa-birthday-cake"></i> ${player.age} an</p>
                </div>
                <div class="player-stats">
                    <div class="stat"><span>${player.goals}</span><small>Gòl</small></div>
                    <div class="stat"><span>${player.assists}</span><small>Pas</small></div>
                </div>
                <a href="player-details.html?id=${player.id}" class="btn">Detay <i class="fas fa-arrow-right"></i></a>
            </div>
        `;
    });
}

window.addEventListener('DOMContentLoaded', async () => {
    const allPlayers = await getPlayers();
    renderPlayers(allPlayers);
    document.getElementById('search-btn').onclick = () => {
        const term = document.getElementById('player-search').value.toLowerCase();
        const teamFilter = document.getElementById('team-filter').value;
        const posFilter = document.getElementById('position-filter').value;
        const filtered = allPlayers.filter(p => {
            return p.name.toLowerCase().includes(term)
                && (teamFilter === '' || p.teamId.toString() === teamFilter)
                && (posFilter === '' || p.position === posFilter);
        });
        renderPlayers(filtered);
    };
});


// JS pou paj Estatistik (stats.js)
import { getStatsBySeason } from "./Api.js";
import Chart from 'chart.js/auto';

let goalsChart, teamChart;

function initGoalsChart(data) {
    const ctx = document.getElementById('goalsChart').getContext('2d');
    goalsChart = new Chart(ctx, data);
}

function initTeamChart(data) {
    const ctx = document.getElementById('teamStatsChart').getContext('2d');
    teamChart = new Chart(ctx, data);
}

window.addEventListener('DOMContentLoaded', async () => {
    const season = document.getElementById('season-select').value;
    const { goalsData, teamData } = await getStatsBySeason(season);
    initGoalsChart(goalsData);
    initTeamChart(teamData);
    document.getElementById('season-select').onchange = async (e) => {
        const s = e.target.value;
        const stats = await getStatsBySeason(s);
        goalsChart.data = stats.goalsData.data;
        goalsChart.update();
        teamChart.data = stats.teamData.data;
        teamChart.update();
    };
});


// JS pou paj Klasman (classement.js)
import { getRanking } from "./Api.js";

window.addEventListener('DOMContentLoaded', async () => {
    const ranking = await getRanking();
    const tbody = document.querySelector('.table-container tbody');
    tbody.innerHTML = '';
    ranking.forEach(row => {
        tbody.innerHTML += `
            <tr>
                <td>${row.position}</td>
                <td>${row.team}</td>
                <td>${row.played}</td>
                <td>${row.wins}</td>
                <td>${row.draws}</td>
                <td>${row.losses}</td>
                <td>${row.goalsFor}</td>
                <td>${row.goalsAgainst}</td>
                <td>${row.goalDiff}</td>
                <td>${row.points}</td>
            </tr>
        `;
    });
});


// Api.js (module pou fè fetch ak done)
export async function getLastResults() {
    // return fetch('/api/last').then(res => res.json());
    return [
        { team1: "Violette", team2: "Arcahaie", score: "2-1" },
        { team1: "Don Bosco", team2: "Baltimore", score: "1-1" }
    ];
}

export async function getNextMatches() {
    return [
        { team1: "FICA", team2: "Racing Club", date: "Samdi 27 Avril 2025" },
        { team1: "Tempête", team2: "AS Capoise", date: "Dimanch 28 Avril 2025" }
    ];
}

export function getMatchCalendar() {
    return {
        "Avril 2025": [
            { team1: "Violette", team2: "Don Bosco", date: "Dimanch 6 Avril" },
            { team1: "Baltimore", team2: "FICA", date: "Samdi 12 Avril" }
        ],
        "Mai 2025": [
            { team1: "Racing Club", team2: "Tempête", date: "Dimanch 4 Mai" }
        ]
    };
}

export async function getPlayers() {
    return [
        { id: 1, name: "Jean-Pierre Mondestin", teamId: 1, position: "Atakan", age: 28, goals: 8, assists: 3, photo: "player1.jpg" },
        { id: 2, name: "Ricardo Adé", teamId: 2, position: "Milyè", age: 25, goals: 4, assists: 7, photo: "player2.jpg" },
        { id: 3, name: "Jonel Désiré", teamId: 3, position: "Defansè", age: 30, goals: 1, assists: 2, photo: "player3.jpg" }
    ];
}

export function getTeams() {
    return [
        { id: 1, name: "Racing CH" },
        { id: 2, name: "Violette AC" },
        { id: 3, name: "AS Cavaly" }
    ];
}

export async function getStatsBySeason(season) {
    // Mock done pou egzample
    const goalsData = {
        data: {
            labels: ['J1','J2','J3','J4','J5','J6','J7'],
            datasets: [{ label: 'Gòl pa jounen', data: [12,8,10,9,11,7,13], tension: 0.3, borderWidth: 2 }]
        },
        type: 'line',
        options: { responsive: true }
    };
    const teamData = {
        data: {
            labels: ['Racing','Violette','Cavaly','FICA','Tempête','Baltimore'],
            datasets: [
                { label: 'Gòl', data: [15,12,8,6,5,3] },
                { label: 'Pas', data: [10,14,7,5,4,2] }
            ]
        },
        type: 'bar',
        options: { responsive: true }
    };
    return { goalsData, teamData };
}

export async function getRanking() {
    return [
        { position: 1, team: 'Racing CH', played: 10, wins: 7, draws: 2, losses: 1, goalsFor: 20, goalsAgainst: 8, goalDiff: 12, points: 23 },
        { position: 2, team: 'Violette AC', played: 10, wins: 6, draws: 3, losses: 1, goalsFor: 18, goalsAgainst: 10, goalDiff: 8, points: 21 }
    ];
}

export async function getDashboardStats() {
    return [
        { label: 'Total Match', value: 30 },
        { label: 'Total Ekip', value: 12 },
        { label: 'Total Jwè', value: 240 }
    ];
}

export async function getMatches() {
    return getLastResults();
}

// admin.js (fonksyonalite zòn administratè)
import { getDashboardStats, getMatches, getTeams, getPlayers as getAllPlayers } from "./Api.js";

document.addEventListener('DOMContentLoaded', async () => {
    // Logout
    document.getElementById('logout-btn').onclick = () => { window.location.href = 'index.html'; };

    // Menu nav
    document.querySelectorAll('.admin-menu a').forEach(link => {
        link.onclick = (e) => {
            e.preventDefault();
            document.querySelectorAll('.admin-menu a').forEach(a => a.classList.remove('active'));
            link.classList.add('active');
            document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(link.dataset.section + '-section').classList.add('active');
        };
    });

    // Chaje Dashboard stats
    const stats = await getDashboardStats();
    const grid = document.getElementById('dashboard-stats');
    stats.forEach(s => {
        grid.innerHTML += `<div class="stat-card"><h4>${s.value}</h4><p>${s.label}</p></div>`;
    });

    // Chaje Matches table
    const matches = await getMatches();
    const tbody = document.querySelector('#matches-table tbody');
    matches.forEach(m => {
        tbody.innerHTML += `<tr><td>${m.date||''}</td><td>${m.team1}</td><td>${m.team2}</td><td>${m.score||''}</td><td><button class="btn">Edit</button></td></tr>`;
    });

    // Modal Ajoute Match
    const modal = document.getElementById('match-modal');
    document.getElementById('add-match-btn').onclick = () => modal.classList.add('active');
    document.querySelector('.close-modal').onclick = () => modal.classList.remove('active');
});
<script>
    const form = document.getElementById("matchForm");
    const tableBody = document.querySelector("#rankingTable tbody");
    const resetBtn = document.getElementById("resetBtn");

    let rankings = JSON.parse(localStorage.getItem("rankings")) || {};

    renderTable();

    form.addEventListener("submit", function(e) {
        e.preventDefault();
        const team1 = document.getElementById("team1").value.trim();
        const score1 = parseInt(document.getElementById("score1").value);
        const team2 = document.getElementById("team2").value.trim();
        const score2 = parseInt(document.getElementById("score2").value);

        updateRankings(team1, score1, team2, score2);
        localStorage.setItem("rankings", JSON.stringify(rankings));
        renderTable();
        form.reset();
    });

    resetBtn.addEventListener("click", function () {
        if (confirm("Ou sèten ou vle efase klasman an?")) {
            rankings = {};
            localStorage.removeItem("rankings");
            renderTable();
        }
    });

    function updateRankings(t1, s1, t2, s2) {
        if (!rankings[t1]) rankings[t1] = { team: t1, MJ: 0, V: 0, N: 0, D: 0, BP: 0, BC: 0 };
        if (!rankings[t2]) rankings[t2] = { team: t2, MJ: 0, V: 0, N: 0, D: 0, BP: 0, BC: 0 };

        rankings[t1].MJ++;
        rankings[t2].MJ++;
        rankings[t1].BP += s1;
        rankings[t1].BC += s2;
        rankings[t2].BP += s2;
        rankings[t2].BC += s1;

        if (s1 > s2) {
            rankings[t1].V++;
            rankings[t2].D++;
        } else if (s1 < s2) {
            rankings[t2].V++;
            rankings[t1].D++;
        } else {
            rankings[t1].N++;
            rankings[t2].N++;
        }
    }

    function renderTable() {
        let rows = "";
        const sorted = Object.values(rankings).map(t => ({
            ...t,
            DB: t.BP - t.BC,
            Pts: t.V * 3 + t.N
        })).sort((a, b) => b.Pts - a.Pts || b.DB - a.DB);

        sorted.forEach((team, index) => {
            rows += `<tr>
                <td>${index + 1}</td>
                <td>${team.team}</td>
                <td>${team.MJ}</td>
                <td>${team.V}</td>
                <td>${team.N}</td>
                <td>${team.D}</td>
                <td>${team.BP}</td>
                <td>${team.BC}</td>
                <td>${team.DB}</td>
                <td>${team.Pts}</td>
            </tr>`;
        });

        tableBody.innerHTML = rows;
    }
</script>
document.addEventListener("DOMContentLoaded", () => {
    // Similasyon done match yo
    const matches = [
        { team1: "Ekip A", team2: "Ekip B", score1: 2, score2: 1 },
        { team1: "Ekip C", team2: "Ekip D", score1: 0, score2: 0 },
        { team1: "Ekip A", team2: "Ekip D", score1: 1, score2: 3 }
    ];

    const goals = matches.reduce((total, m) => total + m.score1 + m.score2, 0);
    const avgGoals = (goals / matches.length).toFixed(2);

    // Similasyon pi bon jwè
    const topScorer = { name: "Jean Pierre", goals: 5 };

    // Mete done yo sou paj la
    document.getElementById("total-goals").textContent = goals;
    document.getElementById("avg-goals").textContent = avgGoals;
    document.getElementById("top-scorer").textContent = `${topScorer.name} (${topScorer.goals} gòl)`;
});
function openModal(id) {
    document.getElementById('overlay').classList.add('active');
    document.getElementById(id).classList.add('active');
  }
  
  function closeModals() {
    document.getElementById('overlay').classList.remove('active');
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
  }
  function openModal(id) {
    document.getElementById(id).style.display = 'block';
    document.getElementById('overlay').style.display = 'block';
  }
  
  function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => modal.style.display = 'none');
    document.getElementById('overlay').style.display = 'none';
  }
  
  function generateMatchStats() {
    const teamA = {
      possession: parseInt(document.getElementById('teamA-possession').value) || 0,
      shots: parseInt(document.getElementById('teamA-shots').value) || 0,
      fouls: parseInt(document.getElementById('teamA-fouls').value) || 0,
    };
  
    const teamB = {
      possession: parseInt(document.getElementById('teamB-possession').value) || 0,
      shots: parseInt(document.getElementById('teamB-shots').value) || 0,
      fouls: parseInt(document.getElementById('teamB-fouls').value) || 0,
    };
  
    updateBar('possession', teamA.possession, teamB.possession);
    updateBar('shots', teamA.shots, teamB.shots);
    updateBar('fouls', teamA.fouls, teamB.fouls);
  }
  
  function updateBar(type, valA, valB) {
    const total = valA + valB || 1;
    const percentA = (valA / total) * 100;
    const percentB = (valB / total) * 100;
  
    document.getElementById(`bar-${type}-a`).style.width = percentA + '%';
    document.getElementById(`bar-${type}-b`).style.width = percentB + '%';
  
    document.getElementById(`bar-${type}-a`).textContent = `${Math.round(percentA)}%`;
    document.getElementById(`bar-${type}-b`).textContent = `${Math.round(percentB)}%`;
  }
  
  function addPlayerStatRow() {
    const container = document.getElementById('player-stat-list');
  
    const row = document.createElement('div');
    row.className = 'player-stat-row';
  
    row.innerHTML = `
      <input type="text" placeholder="Non Jwè">
      <input type="number" placeholder="Gòl">
      <input type="number" placeholder="Pas">
      <button onclick="this.parentElement.remove()">Retire</button>
    `;
  
    container.appendChild(row);
  }
  
  
  document.addEventListener('DOMContentLoaded', () => {
    const featureButtons = document.querySelectorAll('.team-features .btn-feature');

    featureButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                // Toggle active class
                targetSection.classList.toggle('active');

                // Scroll to section if now visible
                if (targetSection.classList.contains('active')) {
                    targetSection.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
});
document.getElementById('team-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const newTeam = {
        id: Date.now(),
        name: document.getElementById('team-name').value,
        city: document.getElementById('team-city').value,
        stadium: document.getElementById('team-stadium').value,
        founded: parseInt(document.getElementById('team-founded').value),
        coach: document.getElementById('team-coach').value,
        logo: document.getElementById('team-logo').value,
        matches_played: 0,
        wins: 0,
        draws: 0,
        losses: 0
    };

    let savedTeams = JSON.parse(localStorage.getItem('teams')) || [];
    savedTeams.push(newTeam);
    localStorage.setItem('teams', JSON.stringify(savedTeams));

    alert("Ekip la ajoute avèk siksè!");
    location.reload();
});
document.getElementById('scorerForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const name = document.getElementById('playerName').value.trim();
    const team = document.getElementById('playerTeam').value.trim();
    const goals = parseInt(document.getElementById('goalsScored').value);
    const matches = parseInt(document.getElementById('matchesPlayed').value);

    if (name && team && !isNaN(goals) && !isNaN(matches)) {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${name}</td>
            <td>${team}</td>
            <td>${goals}</td>
            <td>${matches}</td>
        `;
        document.querySelector('#scorers-table tbody').appendChild(row);

        // Reset form
        this.reset();
    }
});
document.getElementById('topScorerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const playerName = e.target.playerName.value;
    const teamName = e.target.teamName.value;
    const goals = e.target.goals.value;
    const scorerData = { playerName, teamName, goals };
    localStorage.setItem('topScorer', JSON.stringify(scorerData));
    alert('Done sove ak siksè!');
  });
  let playerCount = 0;

// Fonction pour ajouter une carte de joueur
function addPlayerStats() {
    playerCount++;

    // Créer une carte pour le joueur
    let playerCard = document.createElement("div");
    playerCard.classList.add("stat-card");

    playerCard.innerHTML = `
        <h3>Joueur ${playerCount}</h3>
        <div class="form-section">
            <label for="player${playerCount}-name">Nom du Joueur</label>
            <input type="text" id="player${playerCount}-name" name="player${playerCount}-name" required>
        </div>
        <div class="form-section">
            <label for="player${playerCount}-goals">Buts</label>
            <input type="number" id="player${playerCount}-goals" name="player${playerCount}-goals" min="0" value="0" required>
        </div>
        <div class="form-section">
            <label for="player${playerCount}-assists">Passes Décisives</label>
            <input type="number" id="player${playerCount}-assists" name="player${playerCount}-assists" min="0" value="0" required>
        </div>
        <div class="form-section">
            <label for="player${playerCount}-yellow-cards">Cartons Jaunes</label>
            <input type="number" id="player${playerCount}-yellow-cards" name="player${playerCount}-yellow-cards" min="0" value="0" required>
        </div>
        <div class="form-section">
            <label for="player${playerCount}-red-cards">Cartons Rouges</label>
            <input type="number" id="player${playerCount}-red-cards" name="player${playerCount}-red-cards" min="0" value="0" required>
        </div>
    `;

    // Ajouter la carte au conteneur
    document.getElementById("player-stats").appendChild(playerCard);

    // Mettre à jour le compteur de joueurs
    document.getElementById("player-count").textContent = `Joueurs ajoutés : ${playerCount}`;
}

// Soumettre les statistiques du match
document.getElementById("match-form").addEventListener("submit", function(event) {
    event.preventDefault();
    let stats = [];

    // Récupérer les données des joueurs
    for (let i = 1; i <= playerCount; i++) {
        let playerName = document.getElementById(`player${i}-name`).value;
        let playerGoals = document.getElementById(`player${i}-goals`).value;
        let playerAssists = document.getElementById(`player${i}-assists`).value;
        let playerYellowCards = document.getElementById(`player${i}-yellow-cards`).value;
        let playerRedCards = document.getElementById(`player${i}-red-cards`).value;

        stats.push({
            playerName,
            playerGoals,
            playerAssists,
            playerYellowCards,
            playerRedCards
        });
    }

    console.log("Statistiques soumises :", stats);
    alert("Les statistiques ont été soumises !");
});

// Réinitialiser le compteur et les cartes lorsque le formulaire est réinitialisé
document.getElementById("match-form").addEventListener("reset", function() {
    playerCount = 0;
    document.getElementById("player-count").textContent = `Joueurs ajoutés : 0`;
    document.getElementById("player-stats").innerHTML = "";  // Vider les cartes des joueurs
});

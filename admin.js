

Document.addEventListener(‘DOMContentLoaded’, () => {
    // Verifye sesyon an
    If ( !localStorage.getItem(‘admin_token’)) {
        Window.location.href = ‘admin_login.html’ ;
    }

    // Inisyalizasyon
    Const api = new API() ;
    Let currentSection = ‘dashboard’ ;

    // Fonksyon pou chaje done
    Async function loadData() {
        Try {
            // Chaje statistik
            If (currentSection === ‘dashboard’) {
                Const stats = await api.getStats() ;
                displayStats(stats) ;
            }
            
            // Chaje match
            If (currentSection === ‘matches’) {
                Const matches = await api.getMatches() ;
                displayMatches(matches) ;
            }
            
            // Chaje ekip
            If (currentSection === ‘teams’) {
                Const teams = await api.getTeams() ;
                displayTeams(teams) ;
            }
            
            // Chaje jwè
            If (currentSection === ‘players’) {
                Const players = await api.getPlayers() ;
                displayPlayers(players) ;
            }
        } catch (error) {
            showError(error.message) ;
        }
    }

    // Fonksyon pou montre statistik
    Function displayStats(stats) {
        Const container = document.getElementById(‘dashboard-stats’) ;
        Container.innerHTML = `
            <div class= »stat-card »>
                <h3>Match</h3>
                <p class= »stat-value »>${stats.matches}</p>
                <p>Total Match</p>
            </div>
            <div class= »stat-card »>
                <h3>Ekip</h3>
                <p class= »stat-value »>${stats.teams}</p>
                <p>Ekip Aktif</p>
            </div>
            <div class= »stat-card »>
                <h3>Jwè</h3>
                <p class= »stat-value »>${stats.players}</p>
                <p>Jwè Anrejistre</p>
            </div>
        ` ;
    }

    // Fonksyon pou montre match
    Function displayMatches(matches) {
        Const tbody = document.querySelector(‘#matches-table tbody’) ;
        Tbody.innerHTML = matches.map(match => `
            <tr>
                <td>${new Date(match.date).toLocaleDateString()}</td>
                <td>${match.home_team.name}</td>
                <td>${match.away_team.name}</td>
                <td>${match.home_score || ‘-‘} - ${match.away_score || ‘-‘}</td>
                <td>
                    <button class= »btn-edit » data-id= »${match.id} »><i class= »fas fa-edit »></i></button>
                    <button class= »btn-delete » data-id= »${match.id} »><i class= »fas fa-trash »></i></button>
                </td>
            </tr>
        `).join(‘’) ;
    }

    // Fonksyon pou dekonekte
    Document.getElementById(‘logout-btn’).addEventListener(‘click’, () => {
        localStorage.removeItem(‘admin_token’) ;
        window.location.href = ‘admin_login.html’ ;
    }) ;

    // Premye chajman
    loadData() ;
}) ;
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
// Simulateur de données GPS
setInterval(async () => {
    const players = await Player.find({});
    
    players.forEach(async player => {
      const distance = Math.floor(Math.random() * 500) + 7000; // 7-7.5km
      await PlayerStats.updateOne(
        { player: player._id, match: currentMatch },
        { $inc: { 'performance.distanceCovered': distance } }
      );
    });
  }, 60000); // Mise à jour toutes les minutes
  
  Let matches = [] ;
  Let stats = [] ;
  
  Document.getElementById(‘matchForm’).addEventListener(‘submit’, function€ {
      e.preventDefault() ;
  
      const match = {
          id : Date.now(), // ID inik
          team1 : document.getElementById(‘team1’).value,
          team2 : document.getElementById(‘team2’).value,
          date : document.getElementById(‘date’).value,
          time : document.getElementById(‘time’).value,
          stadium : document.getElementById(‘stadium’).value
      } ;
  
      Matches.push(match) ;
      displayMatches() ;
  
      // Clear form
      This.reset() ;
  }) ;
  
  Document.getElementById(‘statForm’).addEventListener(‘submit’, function€ {
      e.preventDefault() ;
  
      const stat = {
          matchId : parseInt(document.getElementById(‘matchId’).value),
          goalsTeam1 : parseInt(document.getElementById(‘goalsTeam1’).value),
          goalsTeam2 : parseInt(document.getElementById(‘goalsTeam2’).value),
          yellowCards : parseInt(document.getElementById(‘yellowCards’).value),
          redCards : parseInt(document.getElementById(‘redCards’).value)
      } ;
  
      Stats.push(stat) ;
  
      Alert(‘Statistik yo ajoute avèk siksè !’) ;
  
      // Clear form
      This.reset() ;
  }) ;
  
  Function displayMatches() {
      Const matchList = document.getElementById(‘matchList’) ;
      matchList.innerHTML = ‘’ ;
  
      matches.forEach(match => {
          const li = document.createElement(‘li’) ;
          li.innerHTML = `
              <strong>${match.team1}</strong> vs <strong>${match.team2}</strong> <br>
              Dat : ${match.date} – Lè : ${match.time} <br>
              Estad : ${match.stadium} <br>
              ID : ${match.id}
          ` ;
          matchList.appendChild(li) ;
      }) ;
  }
  Document.getElementById(‘form-ajoute-ekip’).addEventListener(‘submit’, function€ {
    e.preventDefault() ;

    const nomEkip = document.getElementById(‘nomEkip’).value ;
    const koulèEkip = document.getElementById(‘koulèEkip’).value ;
    const logoEkip = document.getElementById(‘logoEkip’).value ;

    const ekipList = document.getElementById(‘ekipList’) ;

    const newItem = document.createElement(‘li’) ;
    newItem.innerHTML = `
        <strong>${nomEkip}</strong> - Koulè : ${koulèEkip} <br>
        ${logoEkip ? `<img src= »${logoEkip} » alt= »Logo ${nomEkip} » style= »height :50px ; »>` : ‘’}
    ` ;
    Document.getElementById(‘form-ajoute-jwe’).addEventListener(‘submit’, function€ {
        e.preventDefault() ;
    
        const nomJwe = document.getElementById(‘nomJwe’).value ;
        const pozisyonJwe = document.getElementById(‘pozisyonJwe’).value ;
        const datNesansJwe = document.getElementById(‘datNesansJwe’).value ;
        const fotoJwe = document.getElementById(‘fotoJwe’).value ;
    
        const jweList = document.getElementById(‘jweList’) ;
    
        const newItem = document.createElement(‘li’) ;
        newItem.innerHTML = `
            <strong>${nomJwe}</strong> - Pozisyon : ${pozisyonJwe} – Dat Nesans : ${datNesansJwe} <br>
            ${fotoJwe ? `<img src= »${fotoJwe} » alt= »Foto ${nomJwe} » style= »height :50px ; »>` : ‘’}
        ` ;
    
        jweList.appendChild(newItem) ;
    
        // Netwaye fòm nan
        Document.getElementById(‘form-ajoute-jwe’).reset() ;
    }) ;
    // Ekspòte kòm PDF
Document.getElementById(‘exportPdf’).addEventListener(‘click’, function() {
    Const { jsPDF } = window.jspdf ;
    Const doc = new jsPDF() ;

    Doc.text(« Rapò Football », 10, 10) ;
    Doc.text(« Pi Bon Ekip : «  + document.getElementById(‘bestTeam’).innerText, 10, 20) ;
    Doc.text(« Top Scorer : «  + document.getElementById(‘topScorer’).innerText, 10, 30) ;
    Doc.text(« Total Match : «  + document.getElementById(‘totalMatch’).innerText, 10, 40) ;
    Doc.text(« Total Ekip : «  + document.getElementById(‘totalEkip’).innerText, 10, 50) ;
    Doc.text(« Total Jwè : «  + document.getElementById(‘totalJwe’).innerText, 10, 60) ;

    Doc.save(« Rapò_Football.pdf ») ;
}) ;

// Ekspòte kòm Excel
Document.getElementById(‘exportExcel’).addEventListener(‘click’, function() {
    Const wb = XLSX.utils.book_new() ;
    Const ws_data = [
        [« Kategori », « Valeur »],
        [« Pi Bon Ekip », document.getElementById(‘bestTeam’).innerText],
        [« Top Scorer », document.getElementById(‘topScorer’).innerText],
        [« Total Match », document.getElementById(‘totalMatch’).innerText],
        [« Total Ekip », document.getElementById(‘totalEkip’).innerText],
        [« Total Jwè », document.getElementById(‘totalJwe’).innerText]
    ] ;

    Const ws = XLSX.utils.aoa_to_sheet(ws_data) ;
    XLSX.utils.book_append_sheet(wb, ws, « Rapò Football ») ;
    XLSX.writeFile(wb, « Rapò_Football.xlsx ») ;
}) ;
document.getElementById('add-team-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const team = {
        name: document.getElementById('team-name').value,
        logo: document.getElementById('team-logo').value,
        coach: document.getElementById('team-coach').value,
        stadium: document.getElementById('team-stadium').value,
        city: document.getElementById('team-city').value,
    };
    console.log('Nouvo ekip:', team);
    // Ou ka ajoute fonksyon pou sove sa nan localStorage oubyen voye sou backend
});

document.getElementById('add-player-stat').addEventListener('submit', function(e) {
    e.preventDefault();
    const playerStat = {
        name: document.getElementById('player-name').value,
        goals: parseInt(document.getElementById('player-goals').value),
        team: document.getElementById('player-team').value,
        status: document.getElementById('medical-status').value,
        performance: document.getElementById('player-performance').value,
    };
    console.log('Statistik jwè:', playerStat);
});

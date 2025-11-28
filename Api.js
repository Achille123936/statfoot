Export class API {
    Constructor() {
        This.baseUrl = ‘http://localhost :3000/api’ ; // Chanje ak URL API ou a
        This.token = localStorage.getItem(‘admin_token’) ;
    }

    Async request(endpoint, method = ‘GET’, data = null) {
        Const options = {
            Method,
            Headers : {
                ‘Content-Type’ : ‘application/json’,
                ‘Authorization’ : `Bearer ${this.token}`
            }
        } ;

        If (data) {
            Options.body = JSON.stringify(data) ;
        }

        Const response = await fetch(`${this.baseUrl}${endpoint}`, options) ;
        
        If ( !response.ok) {
            Throw new Error(await response.text()) ;
        }

        Return response.json() ;
    }

    // Operasyon Match
    Async getMatches() {
        Return this.request(‘/matches’) ;
    }

    Async addMatch(matchData) {
        Return this.request(‘/matches’, ‘POST’, matchData) ;
    }

    Async updateMatch(id, matchData) {
        Return this.request(`/matches/${id}`, ‘PUT’, matchData) ;
    }

    Async deleteMatch(id) {
        Return this.request(`/matches/${id}`, ‘DELETE’) ;
    }

    // Operasyon Ekip
    Async getTeams() {
        Return this.request(‘/teams’) ;
    }

    // Operasyon Jwè
    Async getPlayers() {
        Return this.request(‘/players’) ;
    }

    // Statistik
    Async getStats() {
        Return this.request(‘/stats’) ;
    }
}
exports.calculateXG = (shotData) => {
    // Modèle simplifié xG basé sur:
    // - Distance au but
    // - Angle de tir
    // - Pied de frappe
    // - Pression défensive
    const distance = shotData.distance;
    const angle = shotData.angle;
    
    // Formule simplifiée (à remplacer par un modèle réel)
    let xG = 0.5 * (1 / (1 + Math.exp((distance/10) - 3))) * 
             (1 - (angle/180));
    
    return parseFloat(xG.toFixed(2));
  };
  
  exports.calculatePossession = (teamPasses, totalPasses) => {
    return totalPasses > 0 
      ? Math.round((teamPasses / totalPasses) * 100)
      : 50; // Default 50-50 if no data
  };
  
  // utils/statsCalculator.js
  Exports.calculateXG = (shotData) => {
    // Modèle simplifié xG basé sur :
    // - Distance au but
    // - Angle de tir
    // - Pied de frappe
    // - Pression défensive
    Const distance = shotData.distance ;
    Const angle = shotData.angle ;
    
    // Formule simplifiée (à remplacer par un modèle réel)
    Let xG = 0.5 * (1 / (1 + Math.exp((distance/10) – 3))) * 
             (1 – (angle/180)) ;
    
    Return parseFloat(xG.toFixed(2)) ;
  } ;
  
  Exports.calculatePossession = (teamPasses, totalPasses) => {
    Return totalPasses > 0 
      ? Math.round((teamPasses / totalPasses) * 100)
      : 50 ; // Default 50-50 if no data
  } ;
  
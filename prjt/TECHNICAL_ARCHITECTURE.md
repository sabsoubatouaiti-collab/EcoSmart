# 📐 Architecture Technique - EcoEnergy Pro IoT System

## Executive Summary

EcoEnergy Pro est une application web complète de suivi et d'optimisation de la consommation énergétique utilisant une architecture **3-Tier** moderne combinant Flask (backend), JSON (base de données), et technologies frontend avancées.

---

## 1. Architecture Générale

### 1.1 Diagramme de l'Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Frontend)                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ HTML5 | CSS3/Bootstrap | JavaScript/Chart.js           │  │
│  │ - SPA avec DOM dynamique                               │  │
│  │ - Responsive Design (Mobile-First)                     │  │
│  │ - Visualisations interactives                          │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓ HTTP/REST
┌─────────────────────────────────────────────────────────────┐
│                 APPLICATION LAYER (Backend)                  │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ Flask 2.3.3 - RESTful API                             │  │
│  │ - Authentication & Authorization                       │  │
│  │ - Data Validation & Sanitization                       │  │
│  │ - Business Logic                                       │  │
│  │ - IoT Integration                                      │  │
│  │ - Error Handling & Logging                             │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓ File I/O
┌─────────────────────────────────────────────────────────────┐
│                 PERSISTENCE LAYER (Database)                 │
│  ┌────────────────────────────────────────────────────────┐  │
│  │ JSON File-Based Storage                                │  │
│  │ - consumption.json (données énergétiques)              │  │
│  │ - users.json (comptes utilisateurs)                    │  │
│  │ - transactions ACID via verrouillage fichier           │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Architecture

### 2.1 Structure des Fichiers

```
static/
├── css/
│   └── style.css (670 lignes)
│       - Variables CSS personnalisées
│       - Design système moderne
│       - Dark mode avec media queries
│       - Animations et transitions
│
├── js/
│   ├── app.js (1000+ lignes)
│   │   - Gestion utilisateur
│   │   - Appels API
│   │   - État application
│   │
│   ├── charts-advanced.js (NEW - 400+ lignes)
│   │   - Chart.js avancé
│   │   - Hover interactif
│   │   - Export PNG
│   │   - Support multi-langue
│   │
│   └── form-validation.js (NEW - 300+ lignes)
│       - Validation temps réel
│       - Messages d'erreur dynamiques
│       - Indicateur de force mot de passe
│
└── translations.json
    - Strings multi-langues (FR/EN/AR)
    - 50+ traductions par langue
```

### 2.2 Flux de Données Frontend

```javascript
User Interaction
    ↓
Event Listener (click, input, blur)
    ↓
Form Validation (client-side)
    ↓
API Call (fetch) → Backend
    ↓
Response Handler
    ↓
DOM Update / localStorage
    ↓
Visual Feedback (charts, alerts)
```

### 2.3 Technologies Frontend

| Technologie | Version | Rôle |
|-------------|---------|------|
| Bootstrap | 5.3.0 | CSS Framework responsive |
| Chart.js | Latest | Visualisations interactives |
| Font Awesome | 6.4.0 | Icônes vectorielles |
| Animate.css | 4.1.1 | Animations CSS |
| localStorage | Native | Persistence côté client |

---

## 3. Backend Architecture

### 3.1 Routes API (RESTful)

#### Authentication Endpoints
```
POST   /api/auth/register      Register new user
POST   /api/auth/login         Login user
POST   /api/auth/logout        Logout user
POST   /api/auth/validate      Check email availability
```

#### Data Endpoints
```
GET    /api/consumption/monthly      Get monthly consumption
GET    /api/consumption/real_time    Get hourly data
GET    /api/consumption/real_time/update  Update real-time data
GET    /api/trends                   Get trends
GET    /api/points                   Get gamification data
GET    /api/advice                   Get AI advice
GET    /api/co2                      Get CO2 emissions
```

#### IoT Endpoints
```
POST   /api/iot-data                 Receive sensor data
GET    /api/iot-devices              List IoT devices
POST   /api/iot-data/clear           Clear IoT cache
```

#### Settings Endpoint
```
POST   /api/settings                 Save user preferences
```

### 3.2 Sécurité Backend

#### Protection contre les Vulnérabilités

| Vulnérabilité | Mitigations |
|---------------|-------------|
| **SQL Injection** | JSON-only, pas de queries SQL |
| **XSS** | Sanitization input, escaping output |
| **CSRF** | SameSite cookies, tokens (optionnel) |
| **Brute Force** | Rate limiting (Flask-Limiter) |
| **Password** | Hachage bcrypt (werkzeug.security) |
| **Session Hijacking** | HttpOnly + Secure cookies |
| **Path Traversal** | Validation chemin fichier |
| **DoS** | MAX_CONTENT_LENGTH limit |

#### Headers de Sécurité
```
X-Content-Type-Options: nosniff
X-Frame-Options: SAMEORIGIN
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000
```

### 3.3 Middlewares & Decorators

```python
@app.after_request
set_security_headers()          # Headers de sécurité

@handle_errors
try-catch wrapper               # Gestion d'erreurs globale

@require_login
authentification checker        # Protection routes

def sanitize_input()
validate & sanitize user input  # Nettoyage données
```

---

## 4. Base de Données (JSON)

### 4.1 Structure consumption.json

```json
{
  "monthly": [
    {
      "month": "Jan",
      "consumption": 450
    }
    // ... 11 autres mois
  ],
  "real_time": [
    {
      "hour": 0,
      "consumption": 10
    }
    // ... 23 autres heures
  ],
  "iot_devices": [
    {
      "device_id": "ESP32_001",
      "device_name": "Living Room Sensor",
      "consumption_value": 45.5,
      "timestamp": "2026-04-25T14:30:00"
    }
  ]
}
```

### 4.2 Structure users.json

```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "password_hash": "$2b$12$...",
    "registration_date": "2026-04-25T10:00:00",
    "settings": {
      "language": "fr",
      "theme": "dark"
    }
  }
]
```

### 4.3 Opérations CRUD

| Opération | Implémentation |
|-----------|-----------------|
| **Create** | Append à array + save |
| **Read** | Load JSON + filter/map |
| **Update** | Modify object + save |
| **Delete** | Filter array + save |

---

## 5. Intégration Frontend-Backend

### 5.1 Flux de Requête Authentifiée

```javascript
1. USER ACTION (click login button)
   ↓
2. FORM VALIDATION (client-side)
   ↓
3. API REQUEST
   POST /api/auth/login
   {
     "email": "user@example.com",
     "password": "secure123"
   }
   ↓
4. SERVER VALIDATION
   - Sanitize inputs
   - Load users.json
   - Check credentials
   - Hash password comparison
   ↓
5. SESSION CREATION
   - Generate session token
   - Store in Flask session
   - Set secure HttpOnly cookie
   ↓
6. RESPONSE
   {
     "success": true,
     "user": {
       "id": 1,
       "name": "John Doe",
       "email": "john@example.com",
       "language": "fr"
     }
   }
   ↓
7. CLIENT STORAGE
   - localStorage.setItem('ecoEnergyUser', JSON.stringify(user))
   - Update UI with user name
   - Enable protected features
```

### 5.2 Flux de Données en Temps Réel

```javascript
INTERVAL: 2 secondes
    ↓
GET /api/consumption/real_time/update
    ↓
Backend: simulate data variation
    - Ajouter random [-5, +5] kWh
    ↓
Return JSON array [24 heures]
    ↓
Frontend: update Chart.js
    - realTimeChart.data.datasets[0].data = newData
    - realTimeChart.update('none')
    ↓
Smooth animation sans flicker
```

### 5.3 Flux Multi-Langue

```javascript
1. Load /static/translations.json
2. Detect user language preference
   - localStorage.getItem('language')
   - OR user.settings.language
   - OR navigator.language
   - DEFAULT: 'fr'
3. Store currentLanguage variable
4. Create t(key) helper function:
   t('login') → translations[currentLanguage]['login']
5. Replace tous les strings avec t(key)
6. Persist choix via /api/settings
```

---

## 6. Calculs et Logique Métier

### 6.1 Génération de Conseils IA Avancée

```python
def get_advice():
    monthly_data = load_consumption_data()
    current = monthly_data[-1]['consumption']
    previous = monthly_data[-2]['consumption'] if len > 1 else current
    
    increase_pct = ((current - previous) / previous) * 100
    
    # Logic avancée
    if increase_pct > 20:
        return f"⚠️ +{increase_pct:.1f}% ce mois-ci! 
                 Vérifiez climatisation et appareils"
    elif avg > 600:
        return "💡 Haute consommation"
    else:
        return "✅ Excellente gestion"
```

### 6.2 Calcul des Points & Badges

```python
total_consumption = sum(monthly)
points = max(0, 10000 - total_consumption)

badges = []
if points > 8000:
    badges.append("Éco Champion")      # Excellent
elif points > 6000:
    badges.append("Éco Expert")        # Very Good
elif points > 4000:
    badges.append("Éco Avancé")        # Good
elif points > 2000:
    badges.append("Éco Débutant")      # Fair
```

### 6.3 Calcul CO2

```python
# Coefficient réel: 0.4 kg CO2 per kWh (moyenne France)
co2_kg = total_consumption * 0.4

# Équivalent voiture (0.2 kg CO2 par km)
km_equivalent = co2_kg / 0.2
```

---

## 7. Diagramme de Flux Complet

```
┌─────────────────────────────────────────────────────────────┐
│                      USER INTERACTION                        │
│                  (Web Browser ou Mobile)                      │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│            FORM VALIDATION (Client-Side JS)                  │
│   - Regex patterns                                           │
│   - Real-time error messages                                │
│   - Password strength indicator                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              HTTPS REQUEST (Fetch API)                       │
│   - Headers de sécurité                                      │
│   - JSON payload                                             │
│   - Cookies avec session                                     │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│         FLASK BACKEND (Python 3.x)                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 1. Route matching (URL dispatcher)                  │   │
│  │ 2. Security headers application                     │   │
│  │ 3. Input sanitization (regex + type check)          │   │
│  │ 4. Authentication (session/user validation)         │   │
│  │ 5. Business logic (calculs)                         │   │
│  │ 6. Data persistence (JSON file I/O)                 │   │
│  │ 7. Error handling & logging                         │   │
│  │ 8. JSON response generation                         │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│    DATA PERSISTENCE (File System)                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ data/consumption.json (12+ MB possible)              │   │
│  │ data/users.json (user records)                       │   │
│  │ Atomic writes + integrity checks                     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│      JSON RESPONSE (HTTP 200/400/401/500)                    │
│   {                                                          │
│     "success": true,                                        │
│     "data": {...},                                          │
│     "message": "success message"                            │
│   }                                                          │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│      FRONTEND RESPONSE HANDLING                              │
│  - Parse JSON response                                       │
│  - Update localStorage                                       │
│  - Refresh Charts.js visualizations                          │
│  - Display success/error messages                            │
│  - Redirect if needed                                        │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│      DOM UPDATE & RENDERING                                  │
│  - innerHTML updates                                         │
│  - Chart animations                                          │
│  - CSS transitions                                           │
│  - Modal open/close                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. Performances & Optimisations

### 8.1 Frontend

| Optimisation | Implémentation |
|-------------|-----------------|
| **Lazy Loading** | Charger charts à la demande |
| **Caching** | localStorage pour données statiques |
| **Minification** | Bundle JS/CSS (production) |
| **CDN** | Bootstrap, Font Awesome, Chart.js |
| **Service Workers** | PWA capabilities (optionnel) |

### 8.2 Backend

| Optimisation | Implémentation |
|-------------|-----------------|
| **JSON Indexing** | Cache users en mémoire (petit dataset) |
| **Compression** | gzip response bodies |
| **Rate Limiting** | Flask-Limiter (5 req/min par IP) |
| **Async I/O** | threading pour I/O bloquant |
| **Connection Pooling** | N/A (file-based DB) |

---

## 9. Scalabilité & Limitations

### 9.1 Limitations Actuelles

- **JSON Storage**: Max ~100 MB avant performance dégradation
- **Concurrence**: Problème de race condition fichier
- **Real-time**: Polling (2s), pas de WebSocket

### 9.2 Améliorations Production

```
JSON-based         →    PostgreSQL / MongoDB
Single File        →    Sharded Database
Polling (2s)       →    WebSocket (real-time)
File Sync Issues   →    ACID transactions
In-memory Cache    →    Redis
Single Instance    →    Load-balanced Cluster
```

---

## 10. Résumé Architecture

| Aspect | Implémentation |
|--------|-----------------|
| **Pattern** | MVC (Flask) + RESTful API |
| **Frontend** | SPA (Single Page Application) |
| **Backend** | Microservices-like REST |
| **Database** | JSON File-Based |
| **Authentication** | Session-based (Flask) |
| **Security** | OWASP Top 10 mitigations |
| **Scalability** | Low (JSON) → Medium (PostgreSQL) |
| **Deployment** | Docker-ready, Cloud-compatible |

---

## Conclusion

L'architecture EcoEnergy Pro est conçue pour **simplicité** et **facilité d'apprentissage** tout en incorporant les **meilleures pratiques de sécurité** et les **patterns modernes de développement web**.

La transition vers une base de données relationnelle (PostgreSQL) et un message broker (Redis) est straightforward et peut être faite sans changements majeurs à la couche API.

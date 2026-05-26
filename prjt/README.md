# Energy Consumption Dashboard

Un prototype d'application utilisant IA et IoT simulé pour surveiller et optimiser la consommation d'énergie à domicile.

## Fonctionnalités

- **Visualisation** : Dashboard avec graphiques de consommation mensuelle, temps réel et tendances (mises à jour automatiques).
- **IA Conseiller** : Conseils personnalisés générés dynamiquement basés sur les données.
- **Gamification** : Système de points et badges pour encourager l'éco-consommation.
- **Impact Environnemental** : Calcul des émissions CO2 basées sur la consommation.
- **Paramètres Utilisateur** : Modal pour configurer localisation, type de maison, taille.
- **Export de Données** : Téléchargement des données de consommation en JSON.
- **Mode Sombre/Clair** : Bascule pour une meilleure UX.
- **Animations** : Effets visuels avec Animate.css pour une interface premium.
- **Interface Mobile-First** : Design responsive et moderne avec animations.

## Stack Technique

- **Backend** : Python Flask
- **Frontend** : HTML, CSS (Bootstrap, Animate.css), JavaScript (Chart.js)
- **Data** : JSON simulé (remplaçable par de vraies données IoT)
- **IA** : Logique simulée (intégrable avec OpenAI API)

## Installation

1. Installer Python 3.x
2. `pip install -r requirements.txt`
3. `python app.py`
4. Ouvrir http://127.0.0.1:5000/

## Quick Start - Utilisation

1. **Créer un compte** : Cliquez sur "Connexion" → "S'inscrire"
   - Email: votre@email.com
   - Mot de passe: au moins 6 caractères

2. **Se connecter** : Utilisez vos identifiants
   - **Test Credentials** (hardcoded):
   - Email: `demo@ecoenergy.com`
   - Password: `demo123`

3. **Voir le dashboard** : 
   - Graphique mensuel (barre)
   - Consommation temps réel (ligne)
   - Tendances (cumulative)
   - Conseils IA

4. **Paramètres** : Cliquez sur ⚙️ pour configurer préférences

5. **Mode sombre** : Cliquez sur 🌙 pour changer de thème

6. **Déconnexion** : Cliquez sur "Déconnexion" quand connecté

## Pour la Production

- Intégrer vraie API OpenAI pour les conseils (ajouter clé API dans app.py).
- Connecter à vrais capteurs IoT.
- Ajouter base de données pour utilisateurs et historique.
- Implémenter authentification utilisateur.

## Améliorations Récentes

- ✅ **API Routes Corrigées** : Routes spécifiques pour monthly, real_time, trends.
- ✅ **Authentification** : Login/Register/Logout complets avec localStorage.
- ✅ **Mode sombre/clair** : Bascule entre thèmes.
- ✅ **Mises à jour temps réel simulées** : Données actualisées automatiquement.
- ✅ **Conseils IA dynamiques** : Conseils aléatoires ou via OpenAI API.
- ✅ **Système de badges** : Points et récompenses pour économies.
- ✅ **Graphique de tendances** : Historique cumulatif de consommation.
- ✅ **Calcul CO2** : Émissions estimées et équivalent km voiture.
- ✅ **Paramètres utilisateur** : Configuration locale, type maison, taille.
- ✅ **Export de données** : Téléchargement JSON des données.
- ✅ **Animations et UX** : Interface moderne avec feedback visuels.
- ✅ **IoT Integration** : Endpoints pour recevoir données IoT (ESP32, Arduino).
- ✅ **Logout Functionality** : Déconnexion avec bouton dans navbar.
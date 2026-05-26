#!/bin/bash
# EcoEnergy Pro v2.0 - Quick Start Script

echo "🚀 EcoEnergy Pro v2.0 - Installation Rapide"
echo "============================================"

# 1. Vérifier Python
echo "1️⃣ Vérification Python..."
python3 --version || { echo "❌ Python non trouvé!"; exit 1; }

# 2. Installer dépendances
echo "2️⃣ Installation dépendances..."
pip install -r requirements.txt

# 3. Créer .env
echo "3️⃣ Création fichier .env..."
if [ ! -f .env ]; then
    cat > .env << EOF
SECRET_KEY=$(python3 -c 'import secrets; print(secrets.token_hex(32))')
FLASK_ENV=development
EOF
    echo "✅ .env créé avec SECRET_KEY aléatoire"
else
    echo "⚠️ .env existe déjà, skipped"
fi

# 4. Vérifier data directory
echo "4️⃣ Vérification répertoire data..."
mkdir -p data
if [ ! -f data/consumption.json ]; then
    echo "❌ data/consumption.json manquant!"
    echo "   Assurez-vous que le fichier existe"
else
    echo "✅ data/consumption.json trouvé"
fi

# 5. Remplacer app.py
echo "5️⃣ Préparation backends..."
if [ -f app.py ] && [ ! -f app_original.py ]; then
    mv app.py app_original.py
    echo "✅ app.py sauvegardé en app_original.py"
fi

if [ -f app_secure.py ]; then
    cp app_secure.py app.py
    echo "✅ app_secure.py copié en app.py"
fi

# 6. Résumé
echo ""
echo "======================================"
echo "✅ Installation Complète!"
echo "======================================"
echo ""
echo "Pour démarrer:"
echo "  python app.py"
echo ""
echo "Puis ouvrir:"
echo "  http://localhost:5000"
echo ""
echo "Documentation:"
echo "  - INDEX.md → Vue d'ensemble"
echo "  - IMPROVEMENTS_SUMMARY.md → Quoi de neuf"
echo "  - IMPLEMENTATION_GUIDE.md → Comment utiliser"
echo "  - TECHNICAL_ARCHITECTURE.md → Architecture"
echo ""

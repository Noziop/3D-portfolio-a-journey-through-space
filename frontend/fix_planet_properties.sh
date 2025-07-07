#!/bin/bash
# Script de correction définitive pour les propriétés des planètes

PLANETS_DIR="./src/domains/planets/components"
TYPES_DIR="$PLANETS_DIR/types"

echo "🚀 Correction définitive des problèmes d'accès aux propriétés des planètes..."

# Backup de sécurité
cp -r "$PLANETS_DIR" "${PLANETS_DIR}.backup.$(date +%s)"

echo "📝 Phase 1: Correction des imports dans tous les fichiers..."

# S'assurer que tous les fichiers ont l'import correct
for file in "$TYPES_DIR"/*.js "$PLANETS_DIR"/*.js; do
    if [ -f "$file" ]; then
        # Supprimer les anciens imports
        sed -i '/import.*PlanetConfig.*from.*["\x27][\.\/]*PlanetConfig["\x27]/d' "$file"
        
        # Ajouter le bon import s'il n'existe pas
        if ! grep -q "PlanetsConfig" "$file"; then
            sed -i "1i import { PlanetsConfig } from '@planets/models/planets.config';" "$file"
        fi
    fi
done

echo "🔧 Phase 2: Ajout de méthodes utilitaires dans Planet.js..."

# Ajouter les méthodes manquantes dans Planet.js
cat >> "$PLANETS_DIR/Planet.js" << 'EOF'

  /**
   * Méthode utilitaire pour accéder aux propriétés de configuration de manière sécurisée
   */
  getConfigProperty(path, fallback = null) {
    try {
      const config = PlanetsConfig.typeSpecific[this.type];
      if (!config) return fallback;
      
      return path.split('.').reduce((obj, key) => obj?.[key], config) ?? fallback;
    } catch (error) {
      console.warn(`Erreur accès config ${this.type}.${path}:`, error);
      return fallback;
    }
  }

  /**
   * Récupère les couleurs de manière sécurisée
   */
  getColors() {
    return this.getConfigProperty('colors', {
      base: '#888888',
      atmosphere: 0xaaaaaa
    });
  }

  /**
   * Récupère les paramètres d'atmosphère
   */
  getAtmosphereParams() {
    return this.getConfigProperty('atmosphereParams', {
      color: 0xaaaaaa,
      opacity: 0.2,
      size: 1.025
    });
  }

  /**
   * Méthode hashString sécurisée
   */
  hashString(str = '') {
    if (typeof str !== 'string') str = String(str);
    
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  /**
   * Récupère une taille aléatoire pour ce type de planète
   */
  getRandomSizeForType(type = this.type) {
    const sizeConfig = PlanetsConfig.sizes?.[type];
    
    if (!sizeConfig) {
      console.warn(`Taille non définie pour ${type}, utilisation d'earthLike`);
      const fallback = PlanetsConfig.sizes?.earthLike || { min: 18, max: 25 };
      return fallback.min + Math.random() * (fallback.max - fallback.min);
    }
    
    return sizeConfig.min + Math.random() * (sizeConfig.max - sizeConfig.min);
  }
EOF

echo "🎨 Phase 3: Correction des fichiers de types de planètes..."

# Fonction pour corriger un fichier de planète
fix_planet_file() {
    local file="$1"
    local planet_type="$2"
    
    if [ ! -f "$file" ]; then return; fi
    
    echo "Correction de $(basename "$file")..."
    
    # Remplacer les anciennes références par des appels aux méthodes utilitaires
    sed -i "s/PlanetConfig\.COLORS\.[A-Z_]*\.BASE/this.getColors().base || '#888888'/g" "$file"
    sed -i "s/PlanetConfig\.COLORS\.[A-Z_]*\.ATMOSPHERE/this.getAtmosphereParams().color || 0xaaaaaa/g" "$file"
    
    # Corriger les erreurs spécifiques de couleurs Three.js
    sed -i "s/color: 'gasGiant'/color: 0xd0bb88/g" "$file"
    sed -i 's/color: "gasGiant"/color: 0xd0bb88/g' "$file"
    
    # Corriger les accès undefined
    sed -i "s/this\.hashString(\([^)]*\))/this.hashString(\1 || 'default')/g" "$file"
    
    # Remplacer les constantes par des valeurs directes
    sed -i 's/PlanetConfig\.GENERATION\.PRIORITY\.HIGH/2/g' "$file"
    sed -i 's/PlanetConfig\.GENERATION\.PRIORITY\.NORMAL/1/g' "$file"
    sed -i 's/PlanetConfig\.GENERATION\.PRIORITY\.LOW/0/g' "$file"
    sed -i 's/PlanetConfig\.GENERATION\.DELAY\.MEDIUM/1500/g' "$file"
}

# Corriger chaque type de planète
fix_planet_file "$TYPES_DIR/EarthLikePlanet.js" "earthLike"
fix_planet_file "$TYPES_DIR/GasGiantPlanet.js" "gasGiant"
fix_planet_file "$TYPES_DIR/IceWorldPlanet.js" "iceWorld"
fix_planet_file "$TYPES_DIR/LavaWorldPlanet.js" "lavaWorld"
fix_planet_file "$TYPES_DIR/ToxicPlanet.js" "toxic"
fix_planet_file "$TYPES_DIR/DesertPlanet.js" "desert"
fix_planet_file "$TYPES_DIR/OceanicPlanet.js" "oceanic"
fix_planet_file "$TYPES_DIR/VolcanicPlanet.js" "volcanic"
fix_planet_file "$TYPES_DIR/CrystallinePlanet.js" "crystalline"
fix_planet_file "$TYPES_DIR/RingedPlanet.js" "ringed"
fix_planet_file "$TYPES_DIR/BinaryPlanet.js" "binary"
fix_planet_file "$TYPES_DIR/ArtificialPlanet.js" "artificial"

echo "🔧 Phase 4: Correction du constructeur Planet.js..."

# Corriger le constructeur pour utiliser la nouvelle méthode
sed -i 's/this\.size = size || PlanetsConfig\.sizes(type);/this.size = size || this.getRandomSizeForType(type);/g' "$PLANETS_DIR/Planet.js"

echo "🛠️ Phase 5: Correction de PlanetFactory.js..."

# Corriger PlanetFactory pour utiliser la bonne syntaxe
sed -i 's/PlanetsConfig\.sizes(\([^)]*\))/PlanetFactory.getRandomSizeForType(\1)/g' "$PLANETS_DIR/PlanetFactory.js"

# Ajouter la méthode statique dans PlanetFactory si elle n'existe pas
if ! grep -q "static getRandomSizeForType" "$PLANETS_DIR/PlanetFactory.js"; then
    cat >> "$PLANETS_DIR/PlanetFactory.js" << 'EOF'

  /**
   * Obtient une taille aléatoire pour un type de planète
   */
  static getRandomSizeForType(type) {
    const sizeConfig = PlanetsConfig.sizes?.[type];
    
    if (!sizeConfig) {
      console.warn(`Taille non définie pour ${type}, utilisation d'earthLike`);
      const fallback = PlanetsConfig.sizes?.earthLike || { min: 18, max: 25 };
      return fallback.min + Math.random() * (fallback.max - fallback.min);
    }
    
    return sizeConfig.min + Math.random() * (sizeConfig.max - sizeConfig.min);
  }
EOF
fi

echo "✅ Correction terminée ! Test avec npm run dev recommandé."

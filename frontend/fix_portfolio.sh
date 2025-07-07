#!/bin/bash
# Migration finale : PlanetConfig → PlanetsConfig

echo "🚀 Migration finale vers PlanetsConfig..."

# 1. Corriger Planet.js - remplacer toutes les références GENERATION
sed -i 's|PlanetConfig\.GENERATION\.GEOMETRY_RESOLUTION\.PLACEHOLDER|{ segments: 8 }|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.GEOMETRY_RESOLUTION\.BASIC|{ segments: 16 }|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.GEOMETRY_RESOLUTION\.STANDARD|{ segments: 24 }|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.GEOMETRY_RESOLUTION\.DETAILED|{ segments: 32 }|g' src/domains/planets/components/Planet.js

sed -i 's|PlanetConfig\.GENERATION\.TEXTURE_RESOLUTION\.BASIC|{ width: 256, height: 128 }|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.TEXTURE_RESOLUTION\.DETAILED|{ width: 1024, height: 512 }|g' src/domains/planets/components/Planet.js

sed -i 's|PlanetConfig\.GENERATION\.PRIORITY\.NORMAL|2|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.PRIORITY\.LOW|1|g' src/domains/planets/components/Planet.js

sed -i 's|PlanetConfig\.GENERATION\.DELAY\.PLACEHOLDER_TO_BASIC|800|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.DELAY\.BASIC_TO_TEXTURED|1500|g' src/domains/planets/components/Planet.js
sed -i 's|PlanetConfig\.GENERATION\.DELAY\.TEXTURED_TO_DETAILED|2500|g' src/domains/planets/components/Planet.js

# 2. Supprimer l'import et export dans config/index.js
sed -i '/import PlanetConfig from/d' src/domains/config/index.js
sed -i '/PlanetConfig,.*\/\/ Ajouté pour inclure/d' src/domains/config/index.js

# 3. Nettoyer le commentaire dans VolcanicPlanet
sed -i 's|PlanetConfig|PlanetsConfig|g' src/domains/planets/components/types/VolcanicPlanet.js

# 4. Optionnel : supprimer complètement PlanetConfig.js
echo "⚠️  Voulez-vous supprimer définitivement PlanetConfig.js ? (y/n)"
read -r response
if [[ "$response" =~ ^[Yy]$ ]]; then
    mv src/domains/planets/components/PlanetConfig.js src/domains/planets/components/PlanetConfig.js.backup
    echo "✅ PlanetConfig.js sauvegardé et supprimé"
fi

echo "✅ Migration finale terminée !"

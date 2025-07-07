#!/bin/bash
# Audit complet du portfolio spatial
# Analyse chaque fichier pour détecter les problèmes de migration DDD

PORTFOLIO_DIR="/volume1/Dev/projects/portfolio/frontend"
AUDIT_REPORT="audit_report_$(date +%Y%m%d_%H%M%S).md"

# Couleurs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "# 🔍 Rapport d'Audit - Portfolio Spatial" > "$AUDIT_REPORT"
echo "**Date:** $(date)" >> "$AUDIT_REPORT"
echo "" >> "$AUDIT_REPORT"

# Fonction d'audit pour un fichier JavaScript
audit_js_file() {
    local file="$1"
    local filename=$(basename "$file")
    local relative_path="${file#$PORTFOLIO_DIR/}"
    
    echo -e "${BLUE}🔍 Audit: $relative_path${NC}"
    echo "## 📁 $relative_path" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
    
    # 1. Vérifier les imports
    echo "### 📥 Imports" >> "$AUDIT_REPORT"
    local old_imports=$(grep -n "import.*PlanetConfig.*from" "$file" 2>/dev/null || true)
    if [[ -n "$old_imports" ]]; then
        echo "❌ **Ancien import détecté:**" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo "$old_imports" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo -e "${RED}  ❌ Import obsolète: $old_imports${NC}"
    else
        echo "✅ Imports DDD corrects" >> "$AUDIT_REPORT"
    fi
    
    # 2. Détecter les méthodes appelées
    echo "" >> "$AUDIT_REPORT"
    echo "### 🔧 Méthodes Appelées" >> "$AUDIT_REPORT"
    
    # Rechercher les appels de méthodes problématiques
    local size_calls=$(grep -n "\.sizes(" "$file" 2>/dev/null || true)
    if [[ -n "$size_calls" ]]; then
        echo "❌ **Appel de fonction sur objet sizes:**" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo "$size_calls" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo -e "${RED}  ❌ sizes() appelé comme fonction: $size_calls${NC}"
    fi
    
    # Rechercher les références aux anciennes constantes
    local old_colors=$(grep -n "PlanetConfig\.COLORS\." "$file" 2>/dev/null || true)
    if [[ -n "$old_colors" ]]; then
        echo "❌ **Références aux anciennes couleurs:**" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo "$old_colors" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo -e "${RED}  ❌ Ancienne config couleur: $old_colors${NC}"
    fi
    
    # 3. Détecter les méthodes undefined/manquantes
    echo "" >> "$AUDIT_REPORT"
    echo "### ⚠️ Méthodes Potentiellement Manquantes" >> "$AUDIT_REPORT"
    
    # Rechercher les appels à hashString
    local hash_calls=$(grep -n "\.hashString\|this\.hashString" "$file" 2>/dev/null || true)
    if [[ -n "$hash_calls" ]]; then
        # Vérifier si hashString est définie dans le fichier
        local hash_def=$(grep -n "hashString(" "$file" 2>/dev/null || true)
        if [[ -z "$hash_def" ]]; then
            echo "❌ **hashString appelée mais non définie:**" >> "$AUDIT_REPORT"
            echo '```' >> "$AUDIT_REPORT"
            echo "$hash_calls" >> "$AUDIT_REPORT"
            echo '```' >> "$AUDIT_REPORT"
            echo -e "${RED}  ❌ hashString() non définie: $hash_calls${NC}"
        else
            echo "✅ hashString définie et utilisée" >> "$AUDIT_REPORT"
        fi
    fi
    
    # 4. Détecter les couleurs Three.js invalides
    echo "" >> "$AUDIT_REPORT"
    echo "### 🎨 Couleurs Three.js" >> "$AUDIT_REPORT"
    
    local invalid_colors=$(grep -n "color: ['\"]gasGiant['\"]" "$file" 2>/dev/null || true)
    if [[ -n "$invalid_colors" ]]; then
        echo "❌ **Couleur Three.js invalide:**" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo "$invalid_colors" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo -e "${RED}  ❌ Couleur invalide 'gasGiant': $invalid_colors${NC}"
    fi
    
    # 5. Analyser les accès aux propriétés
    echo "" >> "$AUDIT_REPORT"
    echo "### 🔗 Accès aux Propriétés" >> "$AUDIT_REPORT"
    
    # Détecter les accès aux propriétés qui pourraient être undefined
    local undefined_access=$(grep -n "\.TOXIC\|\.EARTH_LIKE\|\.RINGED\|\.BINARY_ORBIT" "$file" 2>/dev/null || true)
    if [[ -n "$undefined_access" ]]; then
        echo "❌ **Accès à propriétés potentiellement undefined:**" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo "$undefined_access" >> "$AUDIT_REPORT"
        echo '```' >> "$AUDIT_REPORT"
        echo -e "${RED}  ❌ Propriétés undefined: $undefined_access${NC}"
    fi
    
    # 6. Vérifier la syntaxe Node.js (si node est disponible)
    if command -v node &> /dev/null; then
        echo "" >> "$AUDIT_REPORT"
        echo "### ✅ Syntaxe JavaScript" >> "$AUDIT_REPORT"
        
        if node -c "$file" 2>/dev/null; then
            echo "✅ Syntaxe JavaScript valide" >> "$AUDIT_REPORT"
        else
            echo "❌ **Erreur de syntaxe JavaScript:**" >> "$AUDIT_REPORT"
            echo '```' >> "$AUDIT_REPORT"
            node -c "$file" 2>&1 >> "$AUDIT_REPORT" || true
            echo '```' >> "$AUDIT_REPORT"
            echo -e "${RED}  ❌ Erreur syntaxe: $filename${NC}"
        fi
    fi
    
    echo "" >> "$AUDIT_REPORT"
    echo "---" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
}

# Fonction d'audit pour un fichier Vue
audit_vue_file() {
    local file="$1"
    local filename=$(basename "$file")
    local relative_path="${file#$PORTFOLIO_DIR/}"
    
    echo -e "${BLUE}🔍 Audit Vue: $relative_path${NC}"
    echo "## 📄 $relative_path (Vue)" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
    
    # Extraire la partie script du fichier Vue
    local temp_js="/tmp/vue_script_$$.js"
    sed -n '/<script[^>]*>/,/<\/script>/p' "$file" | sed '1d;$d' > "$temp_js"
    
    if [[ -s "$temp_js" ]]; then
        # Audit de la partie JavaScript
        audit_js_file "$temp_js"
    else
        echo "⚠️ Aucun script JavaScript détecté" >> "$AUDIT_REPORT"
    fi
    
    # Nettoyer
    rm -f "$temp_js"
    
    echo "" >> "$AUDIT_REPORT"
    echo "---" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
}

# Fonction pour résumer les problèmes trouvés
generate_summary() {
    echo "# 📊 Résumé des Problèmes" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
    
    local total_old_imports=$(grep -r "import.*PlanetConfig.*from" "$PORTFOLIO_DIR/src" 2>/dev/null | wc -l)
    local total_size_calls=$(grep -r "\.sizes(" "$PORTFOLIO_DIR/src" 2>/dev/null | wc -l)
    local total_old_colors=$(grep -r "PlanetConfig\.COLORS\." "$PORTFOLIO_DIR/src" 2>/dev/null | wc -l)
    local total_invalid_colors=$(grep -r "color: ['\"]gasGiant['\"]" "$PORTFOLIO_DIR/src" 2>/dev/null | wc -l)
    
    echo "| Problème | Occurrences |" >> "$AUDIT_REPORT"
    echo "|----------|-------------|" >> "$AUDIT_REPORT"
    echo "| Imports obsolètes PlanetConfig | $total_old_imports |" >> "$AUDIT_REPORT"
    echo "| Appels .sizes() comme fonction | $total_size_calls |" >> "$AUDIT_REPORT"
    echo "| Références PlanetConfig.COLORS | $total_old_colors |" >> "$AUDIT_REPORT"
    echo "| Couleurs Three.js invalides | $total_invalid_colors |" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
    
    # Plan de correction
    echo "# 🔧 Plan de Correction Recommandé" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
    echo "## Priorité 1 - Critique" >> "$AUDIT_REPORT"
    echo "- [ ] Corriger tous les imports PlanetConfig → PlanetsConfig" >> "$AUDIT_REPORT"
    echo "- [ ] Remplacer .sizes() par .sizes[]" >> "$AUDIT_REPORT"
    echo "- [ ] Ajouter méthode hashString() dans Planet.js" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
    echo "## Priorité 2 - Important" >> "$AUDIT_REPORT"
    echo "- [ ] Migrer toutes les références PlanetConfig.COLORS" >> "$AUDIT_REPORT"
    echo "- [ ] Corriger les couleurs Three.js invalides" >> "$AUDIT_REPORT"
    echo "- [ ] Ajouter fallbacks pour propriétés undefined" >> "$AUDIT_REPORT"
    echo "" >> "$AUDIT_REPORT"
}

# Lancer l'audit
echo -e "${GREEN}🚀 Démarrage de l'audit complet...${NC}"

cd "$PORTFOLIO_DIR"

# Auditer tous les fichiers JavaScript dans domains/planets
echo -e "${YELLOW}📂 Audit des composants planètes...${NC}"
find "src/domains/planets" -name "*.js" -type f | while read -r file; do
    audit_js_file "$file"
done

# Auditer les fichiers Vue
echo -e "${YELLOW}📂 Audit des fichiers Vue...${NC}"
find "src" -name "*.vue" -type f | while read -r file; do
    audit_vue_file "$file"
done

# Auditer les autres fichiers JavaScript critiques
echo -e "${YELLOW}📂 Audit des contrôleurs et services...${NC}"
find "src/controllers" "src/services" -name "*.js" -type f 2>/dev/null | while read -r file; do
    audit_js_file "$file"
done

# Générer le résumé
generate_summary

echo -e "${GREEN}✅ Audit terminé !${NC}"
echo -e "${BLUE}📄 Rapport généré: $AUDIT_REPORT${NC}"
echo ""
echo -e "${YELLOW}📋 Ouverture du rapport...${NC}"

# Afficher les 50 premières lignes du rapport
head -n 50 "$AUDIT_REPORT"
echo ""
echo -e "${BLUE}... (voir $AUDIT_REPORT pour le rapport complet)${NC}"

#!/bin/bash
# Script de reconstruction du projet frontend
# Ce script permet de sauvegarder l'état actuel et de reconstruire le projet de manière ciblée

# Couleurs pour une meilleure lisibilité
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Fonction pour afficher une section
display_section() {
    echo -e "\n${BLUE}${BOLD}=== $1 ===${NC}\n"
}

# Fonction pour afficher un message d'information
info() {
    echo -e "${CYAN}ℹ️  $1${NC}"
}

# Fonction pour afficher un succès
success() {
    echo -e "${GREEN}✅ $1${NC}"
}

# Fonction pour afficher un avertissement
warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

# Fonction pour afficher une erreur
error() {
    echo -e "${RED}❌ $1${NC}"
}

# Fonction pour demander confirmation (oui/non)
confirm() {
    local response
    while true; do
        echo -en "${YELLOW}${BOLD}$1 (oui/non)${NC} "
        read -r response
        case $response in
            [Oo][Uu][Ii]|[Yy][Ee][Ss]|[Oo]|[Yy] ) return 0;;
            [Nn][Oo][Nn]|[Nn] ) return 1;;
            * ) warning "Veuillez répondre par 'oui' ou 'non'";;
        esac
    done
}

# Fonction pour afficher la structure d'un répertoire de manière simplifiée
show_directory_structure() {
    local dir="$1"
    local max_depth="$2"
    local indent="$3"

    echo -e "${CYAN}$dir/${NC}"

    # Lister les fichiers
    find "$dir" -mindepth 1 -maxdepth 1 -type f ! -name "node_modules" ! -name ".git" ! -name "dist" | sort | while read -r file; do
        local filename=$(basename "$file")
        echo -e "${indent}${CYAN}├── $filename${NC}"
    done

    # Lister et parcourir les sous-répertoires
    if [ "$max_depth" -gt 1 ]; then
        find "$dir" -mindepth 1 -maxdepth 1 -type d ! -name "node_modules" ! -name ".git" ! -name "dist" | sort | while read -r subdir; do
            local dirname=$(basename "$subdir")
            echo -e "${indent}${CYAN}├── $dirname/${NC}"

            if [ "$max_depth" -gt 2 ]; then
                # Lister le contenu du sous-répertoire avec une indentation supplémentaire
                find "$subdir" -mindepth 1 -maxdepth 1 | sort | while read -r item; do
                    local itemname=$(basename "$item")
                    if [ -d "$item" ]; then
                        echo -e "${indent}${CYAN}│   ├── $itemname/${NC}"
                    else
                        echo -e "${indent}${CYAN}│   ├── $itemname${NC}"
                    fi
                done | head -n 10  # Limiter à 10 éléments par sous-répertoire

                # Indiquer s'il y a plus d'éléments
                local count=$(find "$subdir" -mindepth 1 -maxdepth 1 | wc -l)
                if [ "$count" -gt 10 ]; then
                    echo -e "${indent}${CYAN}│   ├── ... ($((count-10)) éléments de plus)${NC}"
                fi
            fi
        done
    fi
}

# Fonction pour vérifier si une commande existe
check_command() {
    if ! command -v "$1" &> /dev/null; then
        warning "La commande '$1' n'est pas installée."
        return 1
    fi
    return 0
}

# Fonction pour sélectionner des éléments dans une liste
select_from_list() {
    local title="$1"
    shift
    local options=("$@")
    local selected=()
    local all_selected=false

    if [ ${#options[@]} -eq 0 ]; then
        warning "Aucun élément à sélectionner." >&2
        return
    fi

    echo -e "${PURPLE}${BOLD}$title${NC}" >&2
    echo -e "${YELLOW}${BOLD}INSTRUCTIONS : ${NC}" >&2
    echo -e "${YELLOW}1. Entrez les NUMÉROS des éléments séparés par des virgules (ex: 1,3,5)${NC}" >&2
    echo -e "${YELLOW}2. Les éléments déjà sélectionnés seront désélectionnés si entrés à nouveau${NC}" >&2
    echo >&2
    echo -e "${CYAN}Options disponibles:${NC}" >&2

    for i in "${!options[@]}"; do
        echo -e "  ${CYAN}$((i+1)). ${options[$i]}${NC}" >&2
    done

    echo -e "${CYAN}Commandes spéciales: ${NC}" >&2
    echo -e "  ${CYAN}a - Sélectionner tout${NC}" >&2
    echo -e "  ${CYAN}c - Effacer la sélection${NC}" >&2
    echo -e "  ${CYAN}d - Terminé (confirmer la sélection)${NC}" >&2
    echo >&2

    while true; do
        if [ $all_selected = true ]; then
            echo -e "${GREEN}Tous les éléments sont sélectionnés.${NC}" >&2
        elif [ ${#selected[@]} -eq 0 ]; then
            echo -e "${YELLOW}Aucun élément sélectionné.${NC}" >&2
        else
            echo -e "${GREEN}Éléments sélectionnés: ${selected[*]}${NC}" >&2
        fi

        echo -en "${YELLOW}Entrez les numéros (séparés par virgules), 'a' (tout), 'c' (effacer) ou 'd' (terminer): ${NC}" >&2
        read -r choice

        case $choice in
            [Aa])
                all_selected=true
                selected=("${options[@]}")
                echo -e "${GREEN}Tous les éléments ont été sélectionnés.${NC}" >&2
                ;;
            [Cc])
                all_selected=false
                selected=()
                echo -e "${YELLOW}La sélection a été effacée.${NC}" >&2
                ;;
            [Dd])
                # Ajouter une confirmation avant de terminer
                if [ ${#selected[@]} -eq 0 ]; then
                    echo -e "${YELLOW}Aucun élément n'est sélectionné. Êtes-vous sûr de vouloir continuer sans sélection?${NC}" >&2
                else
                    echo -e "${GREEN}Vous avez sélectionné: ${selected[*]}${NC}" >&2
                fi
                echo -en "${YELLOW}Confirmer la sélection? (o/n): ${NC}" >&2
                read -r confirm
                if [[ "$confirm" =~ ^[OoYy]$ ]]; then
                    break
                else
                    echo -e "${YELLOW}Retour à la sélection.${NC}" >&2
                fi
                ;;
            *)
                # Vérifier si l'entrée contient des virgules pour sélection multiple
                if [[ $choice == *","* ]]; then
                    # Traiter chaque numéro séparé par une virgule
                    IFS=',' read -ra NUMS <<< "$choice"
                    for num in "${NUMS[@]}"; do
                        # Enlever les espaces éventuels
                        num=$(echo "$num" | tr -d ' ')
                        if [[ $num =~ ^[0-9]+$ ]] && [ "$num" -ge 1 ] && [ "$num" -le ${#options[@]} ]; then
                            local item="${options[$((num-1))]}"

                            # Vérifier si l'élément est déjà sélectionné
                            local found=false
                            for i in "${!selected[@]}"; do
                                if [ "${selected[$i]}" = "$item" ]; then
                                    found=true
                                    unset 'selected[$i]'
                                    selected=("${selected[@]}")  # Reindexer le tableau
                                    echo -e "${YELLOW}Élément déselectionné: $item${NC}" >&2
                                    break
                                fi
                            done

                            if [ "$found" = false ]; then
                                selected+=("$item")
                                echo -e "${GREEN}Élément sélectionné: $item${NC}" >&2
                            fi
                        else
                            warning "Choix invalide: $num. Veuillez entrer un nombre entre 1 et ${#options[@]}." >&2
                        fi
                    done
                elif [[ $choice =~ ^[0-9]+$ ]] && [ "$choice" -ge 1 ] && [ "$choice" -le ${#options[@]} ]; then
                    local item="${options[$((choice-1))]}"

                    # Vérifier si l'élément est déjà sélectionné
                    local found=false
                    for i in "${!selected[@]}"; do
                        if [ "${selected[$i]}" = "$item" ]; then
                            found=true
                            unset 'selected[$i]'
                            selected=("${selected[@]}")  # Reindexer le tableau
                            echo -e "${YELLOW}Élément déselectionné: $item${NC}" >&2
                            break
                        fi
                    done

                    if [ "$found" = false ]; then
                        selected+=("$item")
                        echo -e "${GREEN}Élément sélectionné: $item${NC}" >&2
                    fi
                else
                    warning "Choix invalide. Veuillez entrer un nombre entre 1 et ${#options[@]}, 'a', 'c' ou 'd'." >&2
                fi
                ;;
        esac
    done

    # Retourner les éléments sélectionnés
    for item in "${selected[@]}"; do
        echo "$item"
    done
}

# Chemin absolu vers le répertoire frontend
FRONTEND_DIR="/volume1/Dev/projects/portfolio/frontend"
# Chemin absolu vers le répertoire parent pour les sauvegardes
PARENT_BACKUP_DIR="/volume1/Dev/projects/portfolio/backup"

display_section "Script de reconstruction du projet portfolio frontend"
info "Ce script va vous permettre de sauvegarder et reconstruire votre projet de manière ciblée."
info "Répertoire du projet: $FRONTEND_DIR"

# Vérifier que le répertoire frontend existe
if [ ! -d "$FRONTEND_DIR" ]; then
    error "Le répertoire frontend n'existe pas: $FRONTEND_DIR"
    exit 1
fi

# Vérifier si rsync est installé
if ! check_command "rsync"; then
    error "La commande 'rsync' est nécessaire pour ce script. Veuillez l'installer."
    exit 1
fi

# Demander quel type de sauvegarde effectuer
display_section "Type de sauvegarde"

if confirm "Voulez-vous sauvegarder l'intégralité du répertoire frontend?"; then
    BACKUP_TYPE="full"
    info "Sauvegarde complète sélectionnée."
else
    BACKUP_TYPE="partial"
    info "Sauvegarde partielle sélectionnée."

    # Afficher la structure du répertoire
    info "Structure du répertoire frontend:"
    show_directory_structure "$FRONTEND_DIR" 2 ""

    # Demander quels sous-répertoires sauvegarder
    info "Sélectionnez les sous-répertoires à sauvegarder"

    # Lister les sous-répertoires
    SUBDIRS=()
    while IFS= read -r dir; do
        # Ignorer node_modules, dist et .git
        if [[ "$dir" != *"node_modules"* && "$dir" != *"dist"* && "$dir" != *".git"* ]]; then
            SUBDIRS+=("$dir")
        fi
    done < <(find "$FRONTEND_DIR" -maxdepth 1 -type d -not -path "$FRONTEND_DIR" | sort)

    # Ajouter des fichiers importants à la racine
    ROOT_FILES=()
    while IFS= read -r file; do
        ROOT_FILES+=("$file")
    done < <(find "$FRONTEND_DIR" -maxdepth 1 -type f | sort)

    # Combiner sous-répertoires et fichiers racine
    ALL_ITEMS=("${SUBDIRS[@]}" "${ROOT_FILES[@]}")

    # Convertir les chemins absolus en chemins relatifs
    RELATIVE_ITEMS=()
    for item in "${ALL_ITEMS[@]}"; do
        rel_item="${item#$FRONTEND_DIR/}"
        RELATIVE_ITEMS+=("$rel_item")
    done

    # Laisser l'utilisateur sélectionner les éléments à sauvegarder
    SELECTED_ITEMS=()
    mapfile -t SELECTED_ITEMS < <(select_from_list "Sélectionnez les éléments à sauvegarder" "${RELATIVE_ITEMS[@]}")

    if [ ${#SELECTED_ITEMS[@]} -eq 0 ]; then
        warning "Aucun élément sélectionné pour la sauvegarde."
        exit 0
    fi

    info "Éléments sélectionnés pour la sauvegarde: ${SELECTED_ITEMS[*]}"
fi

# Créer un répertoire de sauvegarde avec la date actuelle
BACKUP_DIR="$PARENT_BACKUP_DIR/$(date +%Y-%m-%d_%H-%M-%S)"
info "Création du répertoire de sauvegarde: $BACKUP_DIR"

# Vérifier si le répertoire parent de sauvegarde existe, sinon le créer
if [ ! -d "$PARENT_BACKUP_DIR" ]; then
    mkdir -p "$PARENT_BACKUP_DIR"
fi

mkdir -p "$BACKUP_DIR"

# Effectuer la sauvegarde
display_section "Sauvegarde en cours"

if [ "$BACKUP_TYPE" = "full" ]; then
    info "Sauvegarde complète du contenu..."
    rsync -av --progress "$FRONTEND_DIR/" "$BACKUP_DIR/" --exclude='node_modules' --exclude='.git' --exclude='dist'
    if [ $? -eq 0 ]; then
        success "Sauvegarde complète terminée dans: $BACKUP_DIR"
    else
        error "La sauvegarde complète a échoué."
        exit 1
    fi
else
    info "Sauvegarde partielle des éléments sélectionnés..."

    # Créer la structure de répertoires dans la destination
    mkdir -p "$BACKUP_DIR"

    # Copier chaque élément sélectionné
    for item in "${SELECTED_ITEMS[@]}"; do
        src_path="$FRONTEND_DIR/$item"
        dst_path="$BACKUP_DIR/$item"

        # Créer le répertoire parent si nécessaire
        dst_dir=$(dirname "$dst_path")
        mkdir -p "$dst_dir"

        if [ -d "$src_path" ]; then
            info "Copie du répertoire: $item"
            rsync -av --progress "$src_path/" "$dst_path/" --exclude='node_modules' --exclude='.git' --exclude='dist'
        elif [ -f "$src_path" ]; then
            info "Copie du fichier: $item"
            cp -v "$src_path" "$dst_path"
        else
            warning "Élément non trouvé: $item"
        fi
    done

    success "Sauvegarde partielle terminée dans: $BACKUP_DIR"
fi

# Demander si on veut un "fresh start"
display_section "Fresh Start"

if confirm "Voulez-vous un démarrage propre (supprimer tout le contenu actuel du frontend)?"; then
    info "Suppression du contenu actuel du frontend..."
    # Préserver le script de reconstruction et le dossier .git
    find "$FRONTEND_DIR" -mindepth 1 -not -path "$FRONTEND_DIR/rebuild_project.sh" -not -path "$FRONTEND_DIR/.git*" -exec rm -rf {} \; 2>/dev/null || true
    success "Contenu du frontend supprimé (sauf rebuild_project.sh et .git)"

    # Demander quels fichiers récupérer du backup
    display_section "Récupération depuis la sauvegarde"

    if confirm "Voulez-vous récupérer des fichiers depuis la sauvegarde que vous venez de créer?"; then
        # Lister les fichiers dans la sauvegarde
        BACKUP_ITEMS=()
        while IFS= read -r item; do
            # Obtenir le chemin relatif par rapport au répertoire de sauvegarde
            rel_item="${item#$BACKUP_DIR/}"
            if [[ -n "$rel_item" && "$rel_item" != "." ]]; then
                BACKUP_ITEMS+=("$rel_item")
            fi
        done < <(find "$BACKUP_DIR" -mindepth 1 -maxdepth 2 | sort)

        # Laisser l'utilisateur sélectionner les éléments à restaurer
        RESTORE_ITEMS=()
        mapfile -t RESTORE_ITEMS < <(select_from_list "Sélectionnez les éléments à restaurer depuis la sauvegarde" "${BACKUP_ITEMS[@]}")

        if [ ${#RESTORE_ITEMS[@]} -eq 0 ]; then
            info "Aucun élément sélectionné pour la restauration."
        else
            info "Éléments sélectionnés pour la restauration: ${RESTORE_ITEMS[*]}"

            # Restaurer chaque élément sélectionné
            for item in "${RESTORE_ITEMS[@]}"; do
                src_path="$BACKUP_DIR/$item"
                dst_path="$FRONTEND_DIR/$item"

                # Créer le répertoire parent si nécessaire
                dst_dir=$(dirname "$dst_path")
                mkdir -p "$dst_dir"

                if [ -d "$src_path" ]; then
                    info "Restauration du répertoire: $item"
                    rsync -av --progress "$src_path/" "$dst_path/"
                elif [ -f "$src_path" ]; then
                    info "Restauration du fichier: $item"
                    cp -v "$src_path" "$dst_path"
                else
                    warning "Élément non trouvé dans la sauvegarde: $item"
                fi
            done

            success "Restauration terminée"
        fi
    fi
fi

# Demander si on veut reconstruire le projet
display_section "Reconstruction du projet"

if ! confirm "Voulez-vous procéder à la reconstruction du projet?"; then
    success "Sauvegarde effectuée avec succès dans: $BACKUP_DIR"
    info "La reconstruction du projet n'a pas été demandée. Vous pouvez récupérer la sauvegarde si nécessaire."
    exit 0
fi

# Demander si on veut récupérer des fichiers/dossiers existants
if confirm "Voulez-vous récupérer des fichiers/dossiers existants?"; then
    # Afficher la structure du répertoire
    info "Structure du répertoire frontend:"
    show_directory_structure "$FRONTEND_DIR" 2 ""

    # Lister les sous-répertoires importants
    IMPORTANT_DIRS=()

    # Parcourir tous les sous-répertoires de premier niveau
    while IFS= read -r dir; do
        dir_name="${dir#$FRONTEND_DIR/}"
        if [[ "$dir_name" != "node_modules" && "$dir_name" != "dist" && "$dir_name" != ".git" ]]; then
            IMPORTANT_DIRS+=("$dir_name")
        fi
    done < <(find "$FRONTEND_DIR" -maxdepth 1 -type d -not -path "$FRONTEND_DIR" | sort)

    # Ajouter des fichiers importants
    IMPORTANT_FILES=("package.json" "vite.config.js" "tsconfig.json" "index.html" ".env" "README.md")

    # Filtrer pour ne garder que les fichiers qui existent
    EXISTING_FILES=()
    for file in "${IMPORTANT_FILES[@]}"; do
        if [ -f "$FRONTEND_DIR/$file" ]; then
            EXISTING_FILES+=("$file")
        fi
    done

    # Combiner les deux listes
    ALL_ITEMS=("${IMPORTANT_DIRS[@]}" "${EXISTING_FILES[@]}")

    # Laisser l'utilisateur sélectionner les éléments à conserver
    SELECTED_ITEMS=($(select_from_list "Sélectionnez les éléments à conserver" "${ALL_ITEMS[@]}"))

    if [ ${#SELECTED_ITEMS[@]} -eq 0 ]; then
        warning "Aucun élément sélectionné pour la conservation."
    else
        info "Éléments sélectionnés pour la conservation: ${SELECTED_ITEMS[*]}"
    fi

    # Créer un répertoire temporaire pour stocker les fichiers sélectionnés
    TEMP_DIR="$PARENT_BACKUP_DIR/temp_restore"
    mkdir -p "$TEMP_DIR"

    # Copier les éléments sélectionnés
    for item in "${SELECTED_ITEMS[@]}"; do
        src_path="$FRONTEND_DIR/$item"
        dst_path="$TEMP_DIR/$item"

        if [ -e "$src_path" ]; then
            # Créer le répertoire parent si nécessaire
            dst_dir=$(dirname "$dst_path")
            mkdir -p "$dst_dir"

            # Copier l'élément
            if [ -d "$src_path" ]; then
                info "Conservation du répertoire: $item"
                rsync -a "$src_path/" "$dst_path/" --exclude='node_modules' --exclude='.git' --exclude='dist'
            else
                info "Conservation du fichier: $item"
                cp -v "$src_path" "$dst_path"
            fi
        else
            warning "Élément non trouvé: $item"
        fi
    done

    # Demander s'il y a d'autres fichiers/dossiers spécifiques à conserver
    if confirm "Y a-t-il d'autres fichiers/dossiers spécifiques que vous souhaitez conserver?"; then
        info "Entrez les chemins relatifs des fichiers/dossiers séparés par des espaces:"
        read -r AUTRES_ITEMS

        for item in $AUTRES_ITEMS; do
            src_path="$FRONTEND_DIR/$item"
            dst_path="$TEMP_DIR/$item"

            if [ -e "$src_path" ]; then
                # Créer le répertoire parent
                dst_dir=$(dirname "$dst_path")
                mkdir -p "$dst_dir"

                # Copier l'élément
                if [ -d "$src_path" ]; then
                    info "Conservation du répertoire: $item"
                    rsync -a "$src_path/" "$dst_path/" --exclude='node_modules' --exclude='.git' --exclude='dist'
                else
                    info "Conservation du fichier: $item"
                    cp -v "$src_path" "$dst_path"
                fi

                success "$item a été conservé"
            else
                error "$item n'existe pas"
            fi
        done
    fi

    # Nettoyer le répertoire du projet (sauf le script)
    info "Nettoyage du répertoire du projet..."
    find "$FRONTEND_DIR" -mindepth 1 -not -path "$FRONTEND_DIR/rebuild_project.sh" -not -path "$FRONTEND_DIR/.git*" -exec rm -rf {} \; 2>/dev/null || true

    # Restaurer les fichiers sélectionnés
    info "Restauration des fichiers sélectionnés..."
    if [ "$(ls -A "$TEMP_DIR" 2>/dev/null)" ]; then
        rsync -a "$TEMP_DIR/" "$FRONTEND_DIR/"
        success "Fichiers restaurés avec succès"
    else
        warning "Aucun fichier à restaurer"
    fi

    # Nettoyer le répertoire temporaire
    rm -rf "$TEMP_DIR"

    # Demander si on veut créer un nouveau projet
    if confirm "Voulez-vous créer un nouveau squelette de projet?"; then
        info "Création d'un nouveau projet Vue avec Vite..."
        # Se déplacer vers le répertoire frontend
        cd "$FRONTEND_DIR" || { error "Impossible d'accéder au répertoire frontend"; exit 1; }

        # Création d'un nouveau projet avec npm
        npm create vite@latest . -- --template vue

        success "Structure de base du projet créée"
        info "Installation des dépendances..."
        npm install
    fi
else
    # Nettoyer le répertoire du projet (sauf le script)
    info "Nettoyage complet du répertoire du projet..."
    find "$FRONTEND_DIR" -mindepth 1 -not -path "$FRONTEND_DIR/rebuild_project.sh" -not -path "$FRONTEND_DIR/.git*" -exec rm -rf {} \; 2>/dev/null || true

    # Se déplacer vers le répertoire frontend
    cd "$FRONTEND_DIR" || { error "Impossible d'accéder au répertoire frontend"; exit 1; }

    # Créer un squelette d'application Vite/Vue
    info "Création d'un nouveau projet Vue avec Vite..."
    # Création d'un nouveau projet avec npm
    npm create vite@latest . -- --template vue

    success "Structure de base du projet créée"
    info "Installation des dépendances..."
    npm install

    # Créer une structure de base pour notre application
    info "Création d'une structure de dossiers pour l'application..."
    mkdir -p "$FRONTEND_DIR/src/components/shared"
    mkdir -p "$FRONTEND_DIR/src/components/layout"
    mkdir -p "$FRONTEND_DIR/src/views"
    mkdir -p "$FRONTEND_DIR/src/store"
    mkdir -p "$FRONTEND_DIR/src/services"
    mkdir -p "$FRONTEND_DIR/src/utils"
    mkdir -p "$FRONTEND_DIR/src/domains"

    success "Structure de dossiers créée"
fi

# Afficher un résumé de ce qui a été fait
display_section "Résumé des opérations"
success "Le projet a été reconstruit avec succès."
info "Une sauvegarde a été créée dans: $BACKUP_DIR"
info "Pour revenir à la version précédente, utilisez:"
echo -e "${CYAN}rsync -a --progress $BACKUP_DIR/ $FRONTEND_DIR/${NC}"

# Afficher les options pour la suite
display_section "Que voulez-vous faire maintenant?"
echo -e "1. ${CYAN}Démarrer le serveur de développement (npm run dev)${NC}"
echo -e "2. ${CYAN}Ouvrir le projet dans VS Code (code .)${NC}"
echo -e "3. ${CYAN}Rien, quitter le script${NC}"

echo -en "${YELLOW}Votre choix (1-3): ${NC}"
read -r NEXT_ACTION

case $NEXT_ACTION in
    1)
        info "Démarrage du serveur de développement..."
        cd "$FRONTEND_DIR" && npm run dev
        ;;
    2)
        if command -v code &> /dev/null; then
            info "Ouverture du projet dans VS Code..."
            code "$FRONTEND_DIR"
        else
            error "VS Code n'est pas installé ou n'est pas dans le PATH."
        fi
        ;;
    *)
        info "Fin du script. Au revoir!"
        ;;
esac

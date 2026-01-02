console.log("⚡ EventSphere - Système de gestion événementielle");

// Classes de base
class EventItem {
    id: number;
    title: string;
    description: string;
    date: Date;
    location: string;
    category: string;
    maxCapacity: number;
    registrations: string[] = [];

    constructor(title: string, description: string, date: Date, location: string, category: string, maxCapacity: number) {
        this.id = Date.now();
        this.title = title;
        this.description = description;
        this.date = date;
        this.location = location;
        this.category = category;
        this.maxCapacity = maxCapacity;
    }

    isPast(): boolean {
        return this.date < new Date();
    }

    getFormattedDate(): string {
        return this.date.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    canRegister(): boolean {
        return this.registrations.length < this.maxCapacity && !this.isPast();
    }

    getAvailableSpaces(): number {
        return this.maxCapacity - this.registrations.length;
    }
}

// Service de gestion
class EventService {
    private events: EventItem[] = [];

    createEvent(title: string, description: string, date: Date, location: string, category: string, maxCapacity: number): EventItem {
        const event = new EventItem(title, description, date, location, category, maxCapacity);
        this.events.push(event);
        this.saveToLocalStorage();
        return event;
    }

    getAllEvents(): EventItem[] {
        this.loadFromLocalStorage();
        return this.events;
    }

    getEventById(id: number): EventItem | undefined {
        return this.events.find(e => e.id === id);
    }

    deleteEvent(eventId: number): boolean {
        const index = this.events.findIndex(e => e.id === eventId);
        if (index !== -1) {
            this.events.splice(index, 1);
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    registerToEvent(eventId: number, userEmail: string): boolean {
        const event = this.events.find(e => e.id === eventId);
        if (event) {
            const canRegister = event.canRegister();
            const alreadyRegistered = event.registrations.some(reg => reg === userEmail);
            
            if (canRegister && !alreadyRegistered) {
                event.registrations.push(userEmail);
                this.saveToLocalStorage();
                return true;
            }
        }
        return false;
    }

    private saveToLocalStorage(): void {
        localStorage.setItem('events', JSON.stringify(this.events));
    }

    private loadFromLocalStorage(): void {
        const stored = localStorage.getItem('events');
        if (stored) {
            const parsed = JSON.parse(stored);
            this.events = parsed.map((data: any) => {
                const event = new EventItem(
                    data.title,
                    data.description,
                    new Date(data.date),
                    data.location,
                    data.category,
                    data.maxCapacity
                );
                event.id = data.id;
                event.registrations = data.registrations || [];
                return event;
            });
        }
    }
}

// Helper pour l'interface
class UIHelper {
    static showNotification(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }

    static formatCategory(category: string): string {
        const categoryMap: Record<string, string> = {
            'conférence': 'CONFÉRENCE',
            'sport': 'SPORT',
            'atelier': 'ATELIER',
            'autre': 'AUTRE'
        };
        return categoryMap[category] || category.toUpperCase();
    }
}

// Application principale
class EventApp {
    private eventService = new EventService();
    private events: EventItem[] = [];
    private isDarkMode = true; // Toujours en mode sombre pour cette version

    constructor() {
        this.init();
    }

    private init(): void {
        document.addEventListener('DOMContentLoaded', () => {
            this.initializeDemoData();
            this.renderApp();
            this.setupEventListeners();
        });
    }

    private initializeDemoData(): void {
        const events = this.eventService.getAllEvents();
        if (events.length === 0) {
            const today = new Date();
            
            this.eventService.createEvent(
                'Conférence IA Quantique',
                'Exploration des frontières de l\'intelligence artificielle quantique et ses applications futures',
                new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5, 18, 30),
                'Centre d\'Innovation Technologique',
                'conférence',
                120
            );
            
            this.eventService.createEvent(
                'Hackathon Cyber Sécurité',
                '48 heures de codage intensif pour développer des solutions de sécurité innovantes',
                new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2, 9, 0),
                'Campus Digital Hub',
                'atelier',
                50
            );
            
            this.eventService.createEvent(
                'Tournoi e-Sport Inter-Écoles',
                'Compétition de jeux vidéo entre les meilleures écoles d\'ingénieurs',
                new Date(today.getFullYear(), today.getMonth(), today.getDate() + 10, 14, 0),
                'Arena Gaming Center',
                'sport',
                80
            );
        }
    }

    private renderApp(): void {
        this.events = this.eventService.getAllEvents();
        
        // Background effects
        document.body.insertAdjacentHTML('afterbegin', `
            <div class="background-effects">
                <div class="grid-pattern"></div>
            </div>
        `);

        const appContainer = document.getElementById('app')!;
        appContainer.innerHTML = this.generateAppHTML();
    }

    private generateAppHTML(): string {
        return `
            <div class="app-container">
                <!-- Header -->
                <header class="header">
                    <div class="header-content">
                        <div class="logo">
                            <div class="logo-icon">
                                <i class="fas fa-bolt"></i>
                            </div>
                            <div class="logo-text">
                                <h1>EventSphere</h1>
                                <p>Système de gestion événementielle v2.0</p>
                            </div>
                        </div>
                        <div class="header-controls">
                            <button id="themeToggle" class="theme-toggle">
                                <i class="fas fa-moon"></i>
                            </button>
                            <button id="createEventBtn" class="btn-create">
                                <i class="fas fa-plus"></i>
                                Nouvel Événement
                            </button>
                        </div>
                    </div>
                </header>

                <!-- Dashboard -->
                <div class="dashboard">
                    <!-- Sidebar -->
                    <aside class="sidebar">
                        <!-- Filtres -->
                        <div class="sidebar-section">
                            <h3 class="sidebar-title">
                                <i class="fas fa-sliders-h"></i>
                                Filtres
                            </h3>
                            <div class="filter-group">
                                <label class="filter-label">Catégorie</label>
                                <div class="select-wrapper">
                                    <select id="categoryFilter" class="form-select">
                                        <option value="">TOUTES CATÉGORIES</option>
                                        <option value="conférence">Conférence</option>
                                        <option value="sport">Sport</option>
                                        <option value="atelier">Atelier</option>
                                        <option value="autre">Autre</option>
                                    </select>
                                </div>
                            </div>
                            <div class="filter-group">
                                <label class="filter-label">Statut</label>
                                <div class="select-wrapper">
                                    <select id="dateFilter" class="form-select">
                                        <option value="all">TOUS</option>
                                        <option value="upcoming">À VENIR</option>
                                        <option value="past">TERMINÉS</option>
                                    </select>
                                </div>
                            </div>
                            <button id="applyFilters" class="btn-primary">
                                <i class="fas fa-filter"></i>
                                APPLIQUER FILTRES
                            </button>
                        </div>

                        <!-- Statistiques -->
                        <div class="sidebar-section">
                            <h3 class="sidebar-title">
                                <i class="fas fa-chart-network"></i>
                                Statistiques
                            </h3>
                            <div class="stats-grid">
                                <div class="stat-card">
                                    <div class="stat-value">${this.events.length}</div>
                                    <div class="stat-label">Événements</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">${this.events.filter(e => !e.isPast()).length}</div>
                                    <div class="stat-label">À Venir</div>
                                </div>
                                <div class="stat-card">
                                    <div class="stat-value">${this.events.reduce((sum, e) => sum + e.registrations.length, 0)}</div>
                                    <div class="stat-label">Inscriptions</div>
                                </div>
                            </div>
                        </div>
                    </aside>

                    <!-- Main Content -->
                    <main class="content">
                        <div class="content-header">
                            <h2 class="section-title">
                                <i class="fas fa-calendar-star"></i>
                                Événements Actifs
                            </h2>
                            <div class="search-box">
                                <input type="text" id="searchInput" class="search-input" placeholder="Recherche avancée...">
                            </div>
                        </div>

                        <div id="eventsContainer" class="events-grid">
                            ${this.renderEvents()}
                        </div>
                    </main>
                </div>
            </div>

            <!-- Modals -->
            ${this.generateModals()}
        `;
    }

    private renderEvents(): string {
        if (this.events.length === 0) {
            return `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        <i class="fas fa-calendar-plus"></i>
                    </div>
                    <h3>Aucun événement programmé</h3>
                    <p>Créez votre premier événement pour commencer</p>
                    <button id="createFirstEvent" class="btn-create" style="margin-top: 20px;">
                        <i class="fas fa-rocket"></i>
                        Créer mon premier événement
                    </button>
                </div>
            `;
        }

        return this.events.map(event => {
            const isPast = event.isPast();
            const spotsAvailable = event.getAvailableSpaces();
            const registrationPercentage = (event.registrations.length / event.maxCapacity) * 100;
            const canRegister = event.canRegister();
            
            return `
                <div class="event-card ${isPast ? 'past' : ''}">
                    <div class="event-header">
                        <div class="event-category">${UIHelper.formatCategory(event.category)}</div>
                    </div>
                    <div class="event-content">
                        <h3 class="event-title">${event.title}</h3>
                        <p class="event-description">${event.description}</p>
                        
                        <div class="event-meta">
                            <div class="meta-item">
                                <div class="meta-icon">
                                    <i class="fas fa-clock"></i>
                                </div>
                                <div class="meta-text">${event.getFormattedDate()}</div>
                            </div>
                            <div class="meta-item">
                                <div class="meta-icon">
                                    <i class="fas fa-map-pin"></i>
                                </div>
                                <div class="meta-text">${event.location}</div>
                            </div>
                        </div>

                        <div class="capacity-container">
                            <div class="capacity-info">
                                <span>${event.registrations.length}/${event.maxCapacity}</span>
                                <span>${spotsAvailable} places restantes</span>
                            </div>
                            <div class="capacity-bar">
                                <div class="capacity-fill" style="width: ${registrationPercentage}%"></div>
                            </div>
                        </div>

                        <div class="event-actions">
                            ${canRegister ? `
                                <button class="btn-register register-btn" data-id="${event.id}">
                                    <i class="fas fa-user-astronaut"></i>
                                    S'INSCRIRE
                                </button>
                            ` : `
                                <button class="btn-register" disabled>
                                    <i class="fas ${isPast ? 'fa-history' : 'fa-lock'}"></i>
                                    ${isPast ? 'TERMINÉ' : 'COMPLET'}
                                </button>
                            `}
                            <button class="btn-details details-btn" data-id="${event.id}">
                                <i class="fas fa-expand-alt"></i>
                                DÉTAILS
                            </button>
                            <button class="btn-delete delete-btn" data-id="${event.id}">
                                <i class="fas fa-trash-alt"></i>
                                SUPPRIMER
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    private generateModals(): string {
        return `
            <!-- Modal création -->
            <div id="createEventModal" class="modal-overlay" style="display: none;">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">
                            <i class="fas fa-plus-circle"></i>
                            Nouvel Événement
                        </h3>
                    </div>
                    <div class="modal-body">
                        <form id="eventForm">
                            <div class="form-group">
                                <label class="form-label">TITRE DE L'ÉVÉNEMENT</label>
                                <input type="text" id="eventTitle" class="form-input" placeholder="Nom de votre événement" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">DESCRIPTION</label>
                                <textarea id="eventDescription" class="form-input" rows="4" placeholder="Description détaillée..." required></textarea>
                            </div>
                            <div class="form-group">
                                <label class="form-label">DATE & HEURE</label>
                                <input type="datetime-local" id="eventDate" class="form-input" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">LIEU</label>
                                <input type="text" id="eventLocation" class="form-input" placeholder="Localisation exacte" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">CATÉGORIE</label>
                                <select id="eventCategory" class="form-input" required>
                                    <option value="">SÉLECTIONNER</option>
                                    <option value="conférence">Conférence</option>
                                    <option value="sport">Sport</option>
                                    <option value="atelier">Atelier</option>
                                    <option value="autre">Autre</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">CAPACITÉ MAXIMALE</label>
                                <input type="number" id="eventCapacity" class="form-input" placeholder="0" min="1" required>
                            </div>
                            <div class="modal-actions">
                                <button type="submit" class="btn-primary">
                                    <i class="fas fa-check-double"></i>
                                    CRÉER ÉVÉNEMENT
                                </button>
                                <button type="button" id="cancelCreate" class="btn-secondary">
                                    <i class="fas fa-times"></i>
                                    ANNULER
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <!-- Modal inscription -->
            <div id="registrationModal" class="modal-overlay" style="display: none;">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title" id="registrationTitle">
                            <i class="fas fa-user-plus"></i>
                            Inscription
                        </h3>
                    </div>
                    <div class="modal-body" id="registrationContent">
                        <!-- Contenu dynamique -->
                    </div>
                </div>
            </div>

            <!-- Modal détails -->
            <div id="detailsModal" class="modal-overlay" style="display: none;">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title" id="detailsTitle">
                            <i class="fas fa-info-circle"></i>
                            Détails
                        </h3>
                    </div>
                    <div class="modal-body" id="detailsContent">
                        <!-- Contenu dynamique -->
                    </div>
                </div>
            </div>
        `;
    }

    private setupEventListeners(): void {
        // Theme toggle (désactivé car toujours sombre)
        document.getElementById('themeToggle')?.addEventListener('click', () => {
            UIHelper.showNotification('Mode sombre activé en permanence', 'info');
        });

        // Create event button
        document.getElementById('createEventBtn')?.addEventListener('click', () => {
            this.showCreateEventModal();
        });

        // Create first event button
        document.getElementById('createFirstEvent')?.addEventListener('click', () => {
            this.showCreateEventModal();
        });

        // Form submission
        document.getElementById('eventForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreateEvent();
        });

        // Cancel buttons
        document.getElementById('cancelCreate')?.addEventListener('click', () => {
            document.getElementById('createEventModal')!.style.display = 'none';
        });

        // Apply filters
        document.getElementById('applyFilters')?.addEventListener('click', () => {
            this.applyFilters();
        });

        // Search
        document.getElementById('searchInput')?.addEventListener('input', (e) => {
            this.handleSearch((e.target as HTMLInputElement).value);
        });

        // Event delegation
        document.addEventListener('click', (e) => {
            const target = e.target as HTMLElement;
            const button = target.closest('button');
            
            if (!button) return;

            if (button.classList.contains('register-btn')) {
                const eventId = button.dataset.id;
                if (eventId) this.showRegistrationModal(parseInt(eventId));
            }
            
            if (button.classList.contains('details-btn')) {
                const eventId = button.dataset.id;
                if (eventId) this.showEventDetails(parseInt(eventId));
            }

            if (button.classList.contains('delete-btn')) {
                const eventId = button.dataset.id;
                if (eventId) this.handleDeleteEvent(parseInt(eventId));
            }
        });

        // Close modals on outside click
        document.addEventListener('click', (e) => {
            if ((e.target as HTMLElement).classList.contains('modal-overlay')) {
                (e.target as HTMLElement).style.display = 'none';
            }
        });
    }

    private showCreateEventModal(): void {
        const modal = document.getElementById('createEventModal')!;
        modal.style.display = 'flex';
        
        const dateInput = document.getElementById('eventDate') as HTMLInputElement;
        const now = new Date();
        const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 16);
        dateInput.min = localDateTime;
        dateInput.value = localDateTime;
    }

    private handleCreateEvent(): void {
        const title = (document.getElementById('eventTitle') as HTMLInputElement).value;
        const description = (document.getElementById('eventDescription') as HTMLTextAreaElement).value;
        const date = new Date((document.getElementById('eventDate') as HTMLInputElement).value);
        const location = (document.getElementById('eventLocation') as HTMLInputElement).value;
        const category = (document.getElementById('eventCategory') as HTMLSelectElement).value;
        const capacity = parseInt((document.getElementById('eventCapacity') as HTMLInputElement).value);

        if (!title || !description || !location || !category || !capacity) {
            UIHelper.showNotification('Tous les champs sont requis', 'error');
            return;
        }

        if (date < new Date()) {
            UIHelper.showNotification('La date doit être dans le futur', 'error');
            return;
        }

        if (capacity < 1) {
            UIHelper.showNotification('Capacité minimale: 1 personne', 'error');
            return;
        }

        this.eventService.createEvent(title, description, date, location, category, capacity);
        document.getElementById('createEventModal')!.style.display = 'none';
        this.renderApp();
        this.setupEventListeners();
        UIHelper.showNotification('Événement créé avec succès', 'success');
    }

    private handleDeleteEvent(eventId: number): void {
        if (confirm('Supprimer définitivement cet événement ?')) {
            if (this.eventService.deleteEvent(eventId)) {
                this.renderApp();
                this.setupEventListeners();
                UIHelper.showNotification('Événement supprimé', 'success');
            }
        }
    }

    private showRegistrationModal(eventId: number): void {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const modal = document.getElementById('registrationModal')!;
        const title = document.getElementById('registrationTitle')!;
        const content = document.getElementById('registrationContent')!;

        title.innerHTML = `<i class="fas fa-user-plus"></i> Inscription : ${event.title}`;
        content.innerHTML = `
            <form id="registerForm">
                <div class="form-group">
                    <label class="form-label">NOM COMPLET</label>
                    <input type="text" id="userName" class="form-input" placeholder="Votre nom" required>
                </div>
                <div class="form-group">
                    <label class="form-label">EMAIL INSTITUTIONNEL</label>
                    <input type="email" id="userEmail" class="form-input" placeholder="prenom.nom@institution.edu" required>
                    <small style="color: var(--text-secondary); font-size: 12px; display: block; margin-top: 8px;">
                        <i class="fas fa-info-circle"></i> Domaines acceptés: .edu, .ac., .univ, .school
                    </small>
                </div>
                <div class="form-group">
                    <div style="background: rgba(0, 212, 255, 0.1); padding: 20px; border-radius: 12px; border: 1px solid rgba(0, 212, 255, 0.2); margin: 10px 0;">
                        <p style="font-weight: 600; margin-bottom: 10px; color: var(--primary);">
                            <i class="fas fa-clipboard-check"></i> RÉCAPITULATIF
                        </p>
                        <p><i class="fas fa-calendar"></i> ${event.getFormattedDate()}</p>
                        <p><i class="fas fa-map-marker-alt"></i> ${event.location}</p>
                        <p><i class="fas fa-ticket-alt"></i> ${event.getAvailableSpaces()} places disponibles</p>
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="submit" class="btn-primary">
                        <i class="fas fa-check-double"></i>
                        CONFIRMER L'INSCRIPTION
                    </button>
                    <button type="button" id="cancelRegister" class="btn-secondary">
                        <i class="fas fa-times"></i>
                        ANNULER
                    </button>
                </div>
            </form>
        `;

        modal.style.display = 'flex';

        document.getElementById('registerForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegistration(event);
        });

        document.getElementById('cancelRegister')?.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    private handleRegistration(event: EventItem): void {
        const name = (document.getElementById('userName') as HTMLInputElement).value;
        const email = (document.getElementById('userEmail') as HTMLInputElement).value;

        if (!name || !email) {
            UIHelper.showNotification('Veuillez remplir tous les champs', 'error');
            return;
        }

        const institutionalDomains = ['.edu', '.ac.', '.univ', '.universite', '.school', '.college'];
        const isInstitutional = institutionalDomains.some(domain => email.toLowerCase().includes(domain));
        
        if (!isInstitutional) {
            UIHelper.showNotification('Email institutionnel requis', 'error');
            return;
        }

        if (this.eventService.registerToEvent(event.id, email)) {
            document.getElementById('registrationModal')!.style.display = 'none';
            this.renderApp();
            this.setupEventListeners();
            UIHelper.showNotification('Inscription confirmée !', 'success');
        } else {
            UIHelper.showNotification('Inscription impossible', 'error');
        }
    }

    private showEventDetails(eventId: number): void {
        const event = this.eventService.getEventById(eventId);
        if (!event) return;

        const modal = document.getElementById('detailsModal')!;
        const title = document.getElementById('detailsTitle')!;
        const content = document.getElementById('detailsContent')!;

        title.textContent = event.title;
        content.innerHTML = `
            <div style="margin-bottom: 24px;">
                <p style="font-size: 15px; line-height: 1.6; color: var(--text-primary); margin-bottom: 20px;">${event.description}</p>
            </div>

            <div style="background: rgba(0, 212, 255, 0.05); border-radius: 12px; padding: 24px; margin-bottom: 24px; border: 1px solid rgba(0, 212, 255, 0.1);">
                <h4 style="font-size: 16px; font-weight: 700; margin-bottom: 20px; color: var(--text-primary); display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-info-circle"></i> INFORMATIONS
                </h4>
                <div style="display: grid; gap: 16px;">
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <div style="width: 44px; height: 44px; background: rgba(0, 212, 255, 0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--primary);">
                            <i class="fas fa-calendar-alt"></i>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Date</div>
                            <div style="font-weight: 600;">${event.getFormattedDate()}</div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <div style="width: 44px; height: 44px; background: rgba(0, 212, 255, 0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--primary);">
                            <i class="fas fa-map-marked-alt"></i>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Lieu</div>
                            <div style="font-weight: 600;">${event.location}</div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <div style="width: 44px; height: 44px; background: rgba(0, 212, 255, 0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--primary);">
                            <i class="fas fa-tags"></i>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Catégorie</div>
                            <div style="font-weight: 600;">${UIHelper.formatCategory(event.category)}</div>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <div style="width: 44px; height: 44px; background: rgba(0, 212, 255, 0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--primary);">
                            <i class="fas fa-users"></i>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Capacité</div>
                            <div style="font-weight: 600;">${event.registrations.length}/${event.maxCapacity} inscrits</div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="modal-actions">
                <button id="closeDetails" class="btn-primary">
                    <i class="fas fa-times"></i>
                    FERMER
                </button>
            </div>
        `;

        modal.style.display = 'flex';

        document.getElementById('closeDetails')?.addEventListener('click', () => {
            modal.style.display = 'none';
        });
    }

    private applyFilters(): void {
        const categoryFilter = (document.getElementById('categoryFilter') as HTMLSelectElement).value;
        const dateFilter = (document.getElementById('dateFilter') as HTMLSelectElement).value;

        let filtered = this.eventService.getAllEvents();

        if (categoryFilter) {
            filtered = filtered.filter(e => e.category === categoryFilter);
        }

        if (dateFilter === 'upcoming') {
            filtered = filtered.filter(e => !e.isPast());
        } else if (dateFilter === 'past') {
            filtered = filtered.filter(e => e.isPast());
        }

        this.events = filtered;
        this.renderFilteredEvents();
    }

    private handleSearch(query: string): void {
        const allEvents = this.eventService.getAllEvents();
        this.events = allEvents.filter(e => 
            e.title.toLowerCase().includes(query.toLowerCase()) ||
            e.description.toLowerCase().includes(query.toLowerCase()) ||
            e.location.toLowerCase().includes(query.toLowerCase())
        );
        this.renderFilteredEvents();
    }

    private renderFilteredEvents(): void {
        const container = document.getElementById('eventsContainer')!;
        container.innerHTML = this.renderEvents();
        
        // Update stats
        const statCards = document.querySelectorAll('.stat-card');
        if (statCards[0]) {
            statCards[0].querySelector('.stat-value')!.textContent = this.events.length.toString();
        }
        if (statCards[1]) {
            statCards[1].querySelector('.stat-value')!.textContent = this.events.filter(e => !e.isPast()).length.toString();
        }
        if (statCards[2]) {
            statCards[2].querySelector('.stat-value')!.textContent = this.events.reduce((sum, e) => sum + e.registrations.length, 0).toString();
        }
        
        this.setupEventListeners();
    }
}

// Démarrer l'application
console.log("⚡ EventSphere v2.0 - Initialisation...");
new EventApp();
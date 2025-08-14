/**
 * Simple Hash-based Router
 * Handles navigation between different views
 */

class Router {
    constructor() {
        this.routes = new Map();
        this.currentView = null;
        this.init();
    }

    /**
     * Initialize the router
     */
    init() {
        // Bind event listeners
        window.addEventListener('hashchange', this.handleRouteChange.bind(this));
        window.addEventListener('load', this.handleRouteChange.bind(this));

        // Set default route
        if (!window.location.hash) {
            window.location.hash = '#home';
        }
    }

    /**
     * Register a route
     */
    route(path, callback) {
        this.routes.set(path, callback);
    }

    /**
     * Handle route changes
     */
    handleRouteChange() {
        const hash = window.location.hash || '#home';
        const path = hash.slice(1); // Remove the # symbol
        
        this.navigate(path, false); // false means don't update URL
    }

    /**
     * Navigate to a specific route
     */
    navigate(path, updateUrl = true) {
        if (updateUrl) {
            window.location.hash = `#${path}`;
        }

        // Hide all views
        const views = document.querySelectorAll('.view');
        views.forEach(view => view.classList.remove('active'));

        // Update navigation links
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${path}`) {
                link.classList.remove('active');
            }
        });

        // Show the target view
        const targetView = document.getElementById(path);
        if (targetView) {
            targetView.classList.add('active');
            this.currentView = path;
        } else {
            // Fallback to home if route not found
            console.warn(`Route "${path}" not found, redirecting to home`);
            this.navigate('home', false);
        }

        // Update navigation active state
        const activeNavLink = document.querySelector(`[href="#${path}"]`);
        if (activeNavLink) {
            activeNavLink.classList.add('active');
        }

        // Execute route callback if exists
        const callback = this.routes.get(path);
        if (callback && typeof callback === 'function') {
            callback();
        }
    }

    /**
     * Get current route
     */
    getCurrentRoute() {
        return this.currentView;
    }

    /**
     * Check if a route is active
     */
    isActive(route) {
        return this.currentView === route;
    }
}

// Create global router instance
const router = new Router();


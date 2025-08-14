/**
 * Main Application Logic
 * Handles all UI interactions and business logic
 */

class RentalApp {
    constructor() {
        this.currentUser = null;
        this.filters = {};
        this.sortBy = 'newest';
        this.debounceTimer = null;
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.bindEvents();
        this.setupRoutes();
        this.loadInitialData();
        this.setupMobileNavigation();
    }

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Search and filter events
        document.getElementById('searchInput').addEventListener('input', this.handleSearch.bind(this));
        document.getElementById('searchBtn').addEventListener('click', this.handleSearch.bind(this));
        document.getElementById('locationFilter').addEventListener('input', this.handleFilterChange.bind(this));
        document.getElementById('priceMin').addEventListener('input', this.handleFilterChange.bind(this));
        document.getElementById('priceMax').addEventListener('input', this.handleFilterChange.bind(this));
        document.getElementById('bedroomsFilter').addEventListener('change', this.handleFilterChange.bind(this));
        document.getElementById('propertyTypeFilter').addEventListener('change', this.handleFilterChange.bind(this));
        document.getElementById('sortSelect').addEventListener('change', this.handleSortChange.bind(this));

        // Modal events
        document.getElementById('loginBtn').addEventListener('click', this.showLoginModal.bind(this));
        document.getElementById('closeLoginModal').addEventListener('click', this.hideLoginModal.bind(this));
        document.getElementById('closePropertyModal').addEventListener('click', this.hidePropertyModal.bind(this));
        document.getElementById('closeBookingModal').addEventListener('click', this.hideBookingModal.bind(this));

        // Form submissions
        document.getElementById('loginForm').addEventListener('submit', this.handleLogin.bind(this));
        document.getElementById('propertyForm').addEventListener('submit', this.handlePropertySubmit.bind(this));
        document.getElementById('bookingForm').addEventListener('submit', this.handleBookingSubmit.bind(this));

        // Admin events
        document.getElementById('addPropertyBtn').addEventListener('click', this.showAddPropertyModal.bind(this));
        document.getElementById('reloadDataBtn').addEventListener('click', this.reloadSampleData.bind(this));
        
        // Image upload events
        document.getElementById('propertyImages').addEventListener('change', this.handleImageUpload.bind(this));

        // Modal backdrop clicks
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                }
            });
        });

        // Keyboard events
        document.addEventListener('keydown', this.handleKeyboard.bind(this));
    }

    /**
     * Setup route handlers
     */
    setupRoutes() {
        router.route('home', () => this.loadListings());
        router.route('favorites', () => this.loadFavorites());
        router.route('admin', () => this.loadAdminPanel());
        router.route('detail', () => this.loadListingDetail());
    }

    /**
     * Setup mobile navigation
     */
    setupMobileNavigation() {
        const navToggle = document.querySelector('.nav-toggle');
        const navMenu = document.querySelector('.nav-menu');

        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
            });
        });
    }

    /**
     * Load initial data
     */
    async loadInitialData() {
        await this.loadListings();
    }

    /**
     * Handle search input with debouncing
     */
    handleSearch() {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
            this.applyFilters();
        }, 300);
    }

    /**
     * Handle filter changes
     */
    handleFilterChange() {
        this.applyFilters();
    }

    /**
     * Handle sort changes
     */
    handleSortChange() {
        this.sortBy = document.getElementById('sortSelect').value;
        this.applyFilters();
    }

    /**
     * Apply all filters and search
     */
    async applyFilters() {
        this.filters = {
            search: document.getElementById('searchInput').value,
            location: document.getElementById('locationFilter').value,
            priceMin: document.getElementById('priceMin').value,
            priceMax: document.getElementById('priceMax').value,
            bedrooms: document.getElementById('bedroomsFilter').value,
            propertyType: document.getElementById('propertyTypeFilter').value
        };

        await this.loadListings();
    }

    /**
     * Load and display listings
     */
    async loadListings() {
        const listingsGrid = document.getElementById('listingsGrid');
        listingsGrid.innerHTML = '<div class="loading">Loading properties...</div>';

        try {
            const result = await api.getProperties(this.filters, this.sortBy);
            
            if (result.success) {
                this.displayListings(result.data, listingsGrid);
            } else {
                listingsGrid.innerHTML = '<div class="error">Failed to load properties</div>';
            }
        } catch (error) {
            listingsGrid.innerHTML = '<div class="error">An error occurred while loading properties</div>';
        }
    }

    /**
     * Display listings in the grid
     */
    async displayListings(properties, container) {
        if (properties.length === 0) {
            container.innerHTML = '<div class="no-results">No properties found matching your criteria</div>';
            return;
        }

        container.innerHTML = '';
        
        for (const property of properties) {
            const isFavorited = await this.checkFavoriteStatus(property.id);
            const listingCard = this.createListingCard(property, isFavorited);
            container.appendChild(listingCard);
        }
    }

    /**
     * Create a listing card element
     */
    createListingCard(property, isFavorited) {
        const card = document.createElement('div');
        card.className = 'listing-card';
        card.setAttribute('data-property-id', property.id);
        
        card.innerHTML = `
            <img src="${property.images[0] || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="%23f1f5f9"/><text x="150" y="100" text-anchor="middle" fill="%2364748b">No Image</text></svg>'}" 
                 alt="${property.title}" 
                 class="listing-image"
                 onerror="this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 300 200\"><rect width=\"300\" height=\"200\" fill=\"%23f1f5f9\"/><text x=\"150\" y=\"100\" text-anchor=\"middle\" fill=\"%2364748b\">Image Error</text></svg>'">
            <div class="listing-content">
                <div class="listing-header">
                    <div class="listing-title-section">
                        <h3 class="listing-title">${property.title}</h3>
                        ${property.propertyId ? `<div class="listing-id">ID: ${property.propertyId}</div>` : ''}
                    </div>
                    <button class="favorite-btn ${isFavorited ? 'favorited' : ''}" 
                            aria-label="${isFavorited ? 'Remove from favorites' : 'Add to favorites'}"
                            data-property-id="${property.id}">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFavorited ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                    </button>
                </div>
                <div class="listing-price">$${property.price.toLocaleString()}/month</div>
                <div class="listing-location">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                    ${property.location}
                </div>
                <div class="listing-beds">${property.bedrooms} bedroom${property.bedrooms !== 1 ? 's' : ''} • ${property.propertyType}</div>
                ${property.phone ? `<div class="listing-phone">📞 ${property.phone}</div>` : ''}
            </div>
        `;

        // Add event listeners
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.favorite-btn')) {
                this.showListingDetail(property.id);
            }
        });

        const favoriteBtn = card.querySelector('.favorite-btn');
        favoriteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFavorite(property.id, favoriteBtn);
        });

        return card;
    }

    /**
     * Check if a property is favorited
     */
    async checkFavoriteStatus(propertyId) {
        try {
            const result = await api.isFavorited(propertyId);
            return result.success ? result.data : false;
        } catch (error) {
            return false;
        }
    }

    /**
     * Toggle favorite status
     */
    async toggleFavorite(propertyId, button) {
        try {
            const result = await api.toggleFavorite(propertyId);
            
            if (result.success) {
                button.classList.toggle('favorited');
                const isFavorited = result.data.isFavorited;
                button.setAttribute('aria-label', isFavorited ? 'Remove from favorites' : 'Add to favorites');
                
                // Update button icon
                const svg = button.querySelector('svg');
                svg.setAttribute('fill', isFavorited ? 'currentColor' : 'none');
            }
        } catch (error) {
            console.error('Failed to toggle favorite:', error);
        }
    }

    /**
     * Show listing detail view
     */
    showListingDetail(propertyId) {
        router.navigate(`detail?id=${propertyId}`);
    }

    /**
     * Load listing detail
     */
    async loadListingDetail() {
        const urlParams = new URLSearchParams(window.location.search);
        const propertyId = urlParams.get('id');
        
        if (!propertyId) {
            router.navigate('home');
            return;
        }

        const detailContainer = document.getElementById('listingDetail');
        detailContainer.innerHTML = '<div class="loading">Loading property details...</div>';

        try {
            const result = await api.getProperty(propertyId);
            
            if (result.success) {
                this.displayListingDetail(result.data);
            } else {
                detailContainer.innerHTML = '<div class="error">Property not found</div>';
            }
        } catch (error) {
            detailContainer.innerHTML = '<div class="error">Failed to load property details</div>';
        }
    }

    /**
     * Display listing detail
     */
    async displayListingDetail(property) {
        const detailContainer = document.getElementById('listingDetail');
        const isFavorited = await this.checkFavoriteStatus(property.id);
        
        detailContainer.innerHTML = `
            <div class="detail-images">
                <img src="${property.images[0] || ''}" alt="${property.title}" class="detail-image" id="detailImage">
                ${property.images.length > 1 ? `
                    <button class="image-nav prev" onclick="app.navigateImage(-1)" aria-label="Previous image">‹</button>
                    <button class="image-nav next" onclick="app.navigateImage(1)" aria-label="Next image">›</button>
                    <div class="image-counter">1 / ${property.images.length}</div>
                ` : ''}
            </div>
            <div class="detail-content">
                <div class="detail-header">
                    <h1 class="detail-title">${property.title}</h1>
                    <div class="detail-price">$${property.price.toLocaleString()}/month</div>
                </div>
                <div class="detail-location">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                    </svg>
                    ${property.location}
                </div>
                <div class="detail-description">${property.description}</div>
                
                <div class="detail-amenities">
                    <h4>Amenities</h4>
                    <div class="amenities-list">
                        ${property.amenities.map(amenity => `<span class="amenity-tag">${amenity}</span>`).join('')}
                    </div>
                </div>
                
                <div class="booking-section">
                    <h4>Interested in this property?</h4>
                    <button class="btn btn-primary" onclick="app.showBookingModal('${property.id}')">
                        Request Booking
                    </button>
                </div>
            </div>
        `;

        // Store current property for image navigation
        this.currentProperty = property;
        this.currentImageIndex = 0;
    }

    /**
     * Navigate between property images
     */
    navigateImage(direction) {
        if (!this.currentProperty || !this.currentProperty.images.length) return;
        
        this.currentImageIndex = (this.currentImageIndex + direction + this.currentProperty.images.length) % this.currentProperty.images.length;
        
        const image = document.getElementById('detailImage');
        const counter = document.querySelector('.image-counter');
        
        if (image) {
            image.src = this.currentProperty.images[this.currentImageIndex];
        }
        
        if (counter) {
            counter.textContent = `${this.currentImageIndex + 1} / ${this.currentProperty.images.length}`;
        }
    }

    /**
     * Load favorites
     */
    async loadFavorites() {
        const favoritesGrid = document.getElementById('favoritesGrid');
        favoritesGrid.innerHTML = '<div class="loading">Loading favorites...</div>';

        try {
            const result = await api.getFavorites();
            
            if (result.success) {
                if (result.data.length === 0) {
                    favoritesGrid.innerHTML = '<div class="no-results">No favorite properties yet. Start browsing to add some!</div>';
                } else {
                    this.displayListings(result.data, favoritesGrid);
                }
            } else {
                favoritesGrid.innerHTML = '<div class="error">Failed to load favorites</div>';
            }
        } catch (error) {
            favoritesGrid.innerHTML = '<div class="error">An error occurred while loading favorites</div>';
        }
    }

    /**
     * Load admin panel
     */
    async loadAdminPanel() {
        const adminContainer = document.getElementById('adminProperties');
        adminContainer.innerHTML = '<div class="loading">Loading properties...</div>';

        try {
            const result = await api.getProperties();
            
            if (result.success) {
                this.displayAdminProperties(result.data);
            } else {
                adminContainer.innerHTML = '<div class="error">Failed to load properties</div>';
            }
        } catch (error) {
            adminContainer.innerHTML = '<div class="error">An error occurred while loading properties</div>';
        }
    }

    /**
     * Display admin properties
     */
    displayAdminProperties(properties) {
        const adminContainer = document.getElementById('adminProperties');
        
        if (properties.length === 0) {
            adminContainer.innerHTML = '<div class="no-results">No properties found</div>';
            return;
        }

        adminContainer.innerHTML = properties.map(property => `
            <div class="admin-property-item">
                <div class="admin-property-info">
                    <h4>${property.title}</h4>
                    <p><strong>ID:</strong> ${property.propertyId || 'N/A'} • <strong>Phone:</strong> ${property.phone || 'N/A'}</p>
                    <p>${property.location} • $${property.price}/month • ${property.bedrooms} bed${property.bedrooms !== 1 ? 's' : ''}</p>
                    <p>Type: ${property.propertyType}</p>
                </div>
                <div class="admin-property-actions">
                    <button class="btn btn-secondary" onclick="app.editProperty('${property.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="app.deleteProperty('${property.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    /**
     * Show login modal
     */
    showLoginModal() {
        document.getElementById('loginModal').classList.add('active');
        document.getElementById('loginEmail').focus();
    }

    /**
     * Hide login modal
     */
    hideLoginModal() {
        document.getElementById('loginModal').classList.remove('active');
        document.getElementById('loginForm').reset();
    }

    /**
     * Handle login form submission
     */
    async handleLogin(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            const result = await api.login({ email, password });
            
            if (result.success) {
                this.currentUser = result.data.user;
                this.hideLoginModal();
                this.updateLoginButton();
                alert('Login successful! Welcome to RentalHub.');
            } else {
                alert('Login failed: ' + result.error);
            }
        } catch (error) {
            alert('An error occurred during login');
        }
    }

    /**
     * Update login button text
     */
    updateLoginButton() {
        const loginBtn = document.getElementById('loginBtn');
        if (this.currentUser) {
            loginBtn.textContent = `Welcome, ${this.currentUser.email}`;
            loginBtn.onclick = () => this.logout();
        } else {
            loginBtn.textContent = 'Login';
            loginBtn.onclick = () => this.showLoginModal();
        }
    }

    /**
     * Handle logout
     */
    async logout() {
        try {
            await api.logout();
            this.currentUser = null;
            this.updateLoginButton();
            alert('Logged out successfully');
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    /**
     * Show add property modal
     */
    showAddPropertyModal() {
        document.getElementById('propertyModalTitle').textContent = 'Add New Property';
        document.getElementById('propertyForm').reset();
        document.getElementById('propertyId').value = '';
        document.getElementById('propertyIdInput').value = '';
        document.getElementById('propertyPhone').value = '';
        
        // Clear image preview
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('fileInfo').textContent = 'No files selected';
        
        document.getElementById('propertyModal').classList.add('active');
    }

    /**
     * Show edit property modal
     */
    async editProperty(propertyId) {
        try {
            const result = await api.getProperty(propertyId);
            
            if (result.success) {
                const property = result.data;
                document.getElementById('propertyModalTitle').textContent = 'Edit Property';
                document.getElementById('propertyId').value = property.id;
                document.getElementById('propertyIdInput').value = property.propertyId || '';
                document.getElementById('propertyTitle').value = property.title;
                document.getElementById('propertyLocation').value = property.location;
                document.getElementById('propertyPhone').value = property.phone || '';
                document.getElementById('propertyPrice').value = property.price;
                document.getElementById('propertyBedrooms').value = property.bedrooms;
                document.getElementById('propertyType').value = property.propertyType;
                document.getElementById('propertyDescription').value = property.description;
                document.getElementById('propertyAmenities').value = property.amenities ? property.amenities.join(', ') : '';
                
                // Handle existing images
                const imagePreview = document.getElementById('imagePreview');
                imagePreview.innerHTML = '';
                if (property.images && property.images.length > 0) {
                    property.images.forEach((imageUrl, index) => {
                        const previewItem = document.createElement('div');
                        previewItem.className = 'preview-item';
                        previewItem.innerHTML = `
                            <img src="${imageUrl}" alt="Existing Image ${index + 1}">
                            <button type="button" class="remove-btn" onclick="this.parentElement.remove(); app.updateFileInfo();">×</button>
                        `;
                        imagePreview.appendChild(previewItem);
                    });
                    document.getElementById('fileInfo').textContent = `${property.images.length} image(s) loaded`;
                } else {
                    document.getElementById('fileInfo').textContent = 'No images';
                }
                
                document.getElementById('propertyModal').classList.add('active');
            }
        } catch (error) {
            alert('Failed to load property for editing');
        }
    }

    /**
     * Hide property modal
     */
    hidePropertyModal() {
        document.getElementById('propertyModal').classList.remove('active');
    }

    /**
     * Handle property form submission
     */
    async handlePropertySubmit(e) {
        e.preventDefault();
        
        const propertyId = document.getElementById('propertyId').value;
        const propertyData = {
            propertyId: document.getElementById('propertyIdInput').value,
            title: document.getElementById('propertyTitle').value,
            location: document.getElementById('propertyLocation').value,
            phone: document.getElementById('propertyPhone').value,
            price: parseInt(document.getElementById('propertyPrice').value),
            bedrooms: parseInt(document.getElementById('propertyBedrooms').value),
            propertyType: document.getElementById('propertyType').value,
            description: document.getElementById('propertyDescription').value,
            amenities: document.getElementById('propertyAmenities').value ? 
                document.getElementById('propertyAmenities').value.split(',').map(a => a.trim()).filter(a => a) : [],
            images: this.getImageDataUrls()
        };
        
        try {
            let result;
            if (propertyId) {
                result = await api.updateProperty(propertyId, propertyData);
            } else {
                result = await api.createProperty(propertyData);
            }
            
            if (result.success) {
                this.hidePropertyModal();
                this.loadAdminPanel();
                alert(propertyId ? 'Property updated successfully!' : 'Property added successfully!');
            } else {
                alert('Failed to save property: ' + result.error);
            }
        } catch (error) {
            alert('An error occurred while saving the property');
        }
    }

    /**
     * Delete property
     */
    async deleteProperty(propertyId) {
        if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
            return;
        }
        
        try {
            const result = await api.deleteProperty(propertyId);
            
            if (result.success) {
                this.loadAdminPanel();
                alert('Property deleted successfully!');
            } else {
                alert('Failed to delete property: ' + result.error);
            }
        } catch (error) {
            alert('An error occurred while deleting the property');
        }
    }

    /**
     * Show booking modal
     */
    showBookingModal(propertyId) {
        document.getElementById('bookingPropertyId').value = propertyId;
        document.getElementById('bookingForm').reset();
        document.getElementById('bookingModal').classList.add('active');
    }

    /**
     * Hide booking modal
     */
    hideBookingModal() {
        document.getElementById('bookingModal').classList.remove('active');
    }

    /**
     * Handle booking form submission
     */
    async handleBookingSubmit(e) {
        e.preventDefault();
        
        const bookingData = {
            propertyId: document.getElementById('bookingPropertyId').value,
            name: document.getElementById('bookingName').value,
            email: document.getElementById('bookingEmail').value,
            moveInDate: document.getElementById('bookingMoveIn').value,
            message: document.getElementById('bookingMessage').value
        };
        
        try {
            const result = await api.submitBooking(bookingData);
            
            if (result.success) {
                this.hideBookingModal();
                alert('Booking request submitted successfully! We\'ll get back to you soon.');
            } else {
                alert('Failed to submit booking: ' + result.error);
            }
        } catch (error) {
            alert('An error occurred while submitting the booking');
        }
    }

    /**
     * Handle keyboard events
     */
    handleKeyboard(e) {
        // Escape key to close modals
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    }

    /**
     * Handle image file uploads
     */
    handleImageUpload(event) {
        const files = event.target.files;
        const fileInfo = document.getElementById('fileInfo');
        const imagePreview = document.getElementById('imagePreview');
        
        if (files.length === 0) {
            fileInfo.textContent = 'No files selected';
            imagePreview.innerHTML = '';
            return;
        }
        
        // Update file info
        fileInfo.textContent = `${files.length} file(s) selected`;
        
        // Clear previous previews
        imagePreview.innerHTML = '';
        
        // Create previews for each selected image
        Array.from(files).forEach((file, index) => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const previewItem = document.createElement('div');
                    previewItem.className = 'preview-item';
                    previewItem.innerHTML = `
                        <img src="${e.target.result}" alt="Preview ${index + 1}">
                        <button type="button" class="remove-btn" onclick="this.parentElement.remove(); updateFileInfo();">×</button>
                    `;
                    imagePreview.appendChild(previewItem);
                };
                reader.readAsDataURL(file);
            }
        });
    }

    /**
     * Update file info when images are removed
     */
    updateFileInfo() {
        const imagePreview = document.getElementById('imagePreview');
        const fileInfo = document.getElementById('fileInfo');
        const remainingImages = imagePreview.children.length;
        
        if (remainingImages === 0) {
            fileInfo.textContent = 'No files selected';
        } else {
            fileInfo.textContent = `${remainingImages} file(s) selected`;
        }
    }

    /**
     * Get image data URLs from preview
     */
    getImageDataUrls() {
        const imagePreview = document.getElementById('imagePreview');
        const images = [];
        
        Array.from(imagePreview.children).forEach(previewItem => {
            const img = previewItem.querySelector('img');
            if (img && img.src) {
                images.push(img.src);
            }
        });
        
        return images;
    }

    /**
     * Reload sample data
     */
    async reloadSampleData() {
        if (confirm('This will clear all current data and reload the sample properties. Are you sure?')) {
            try {
                const result = await api.reloadSampleData();
                
                if (result.success) {
                    alert('Sample data reloaded successfully!');
                    this.loadAdminPanel();
                    this.loadListings();
                } else {
                    alert('Failed to reload sample data: ' + result.error);
                }
            } catch (error) {
                alert('An error occurred while reloading sample data');
            }
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new RentalApp();
});


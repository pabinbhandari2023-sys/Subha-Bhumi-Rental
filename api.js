/**
 * API Layer - Simulates backend operations using localStorage
 * All methods return Promises to mimic async requests
 */

class RentalAPI {
    constructor() {
        this.initializeData();
    }

    /**
     * Initialize sample data if localStorage is empty
     */
    initializeData() {
        if (!localStorage.getItem('rental_properties')) {
            this.loadSampleData();
        }

        if (!localStorage.getItem('rental_bookings')) {
            localStorage.setItem('rental_bookings', JSON.stringify([]));
        }

        if (!localStorage.getItem('rental_favorites')) {
            localStorage.setItem('rental_favorites', JSON.stringify([]));
        }
    }

    /**
     * Load sample data into localStorage
     */
    loadSampleData() {
        const sampleProperties = [
            {
                id: '1',
                propertyId: 'APT001',
                title: 'Modern Downtown Apartment',
                location: 'Downtown, City Center',
                phone: '+977-9764589177',
                price: 1800,
                bedrooms: 2,
                propertyType: 'apartment',
                description: 'Beautiful modern apartment in the heart of downtown. Features include hardwood floors, stainless steel appliances, and a private balcony with city views. Walking distance to restaurants, shopping, and public transportation.',
                amenities: ['Parking', 'Gym', 'Pool', 'Balcony', 'Hardwood Floors', 'Stainless Steel Appliances'],
                images: [
                    'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop'
                ],
                createdAt: new Date('2024-01-15').getTime()
            },
            {
                id: '2',
                propertyId: 'HSE002',
                title: 'Cozy Family House',
                location: 'Suburban Neighborhood',
                phone: '+977-9764589177',
                price: 2500,
                bedrooms: 3,
                propertyType: 'house',
                description: 'Spacious family home in a quiet suburban neighborhood. Features a large backyard, updated kitchen, and plenty of storage space. Great for families with children and pets.',
                amenities: ['Backyard', 'Garage', 'Updated Kitchen', 'Storage Space', 'Pet Friendly', 'Garden'],
                images: [
                    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&h=600&fit=crop'
                ],
                createdAt: new Date('2024-01-10').getTime()
            },
            {
                id: '3',
                propertyId: 'PEN003',
                title: 'Luxury Penthouse Suite',
                location: 'Uptown District',
                phone: '+977-9764589177',
                price: 4500,
                bedrooms: 2,
                propertyType: 'apartment',
                description: 'Exclusive penthouse suite with panoramic city views. Features high-end finishes, smart home technology, and access to premium amenities including a rooftop terrace and concierge service.',
                amenities: ['Rooftop Terrace', 'Concierge', 'Smart Home', 'High-End Finishes', 'City Views', 'Premium Location'],
                images: [
                    'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1560448075-bb485b067938?w=800&h=600&fit=crop'
                ],
                createdAt: new Date('2024-01-20').getTime()
            },
            {
                id: '4',
                propertyId: 'STU004',
                title: 'Charming Studio Loft',
                location: 'Arts District',
                phone: '+977-9764589177',
                price: 1200,
                bedrooms: 1,
                propertyType: 'apartment',
                description: 'Unique studio loft in the vibrant arts district. High ceilings, exposed brick walls, and an open floor plan perfect for creative professionals. Walking distance to galleries, cafes, and cultural venues.',
                amenities: ['High Ceilings', 'Exposed Brick', 'Open Floor Plan', 'Arts District Location', 'Walkable Neighborhood', 'Creative Space'],
                images: [
                    'https://images.unsplash.com/photo-1522708323590-d24dbb6b26a8?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop'
                ],
                createdAt: new Date('2024-01-05').getTime()
            },
            {
                id: '5',
                propertyId: 'VIL005',
                title: 'Spacious Family Villa',
                location: 'Gated Community',
                phone: '+977-9764589177',
                price: 3800,
                bedrooms: 4,
                propertyType: 'house',
                description: 'Luxurious family villa in an exclusive gated community. Features include a private pool, gourmet kitchen, home theater, and extensive outdoor living space. Perfect for large families who value privacy and luxury.',
                amenities: ['Private Pool', 'Gourmet Kitchen', 'Home Theater', 'Gated Community', 'Outdoor Living Space', 'Privacy'],
                images: [
                    'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
                    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop'
                ],
                createdAt: new Date('2024-01-25').getTime()
            }
        ];
        localStorage.setItem('rental_properties', JSON.stringify(sampleProperties));
    }

    /**
     * Clear localStorage and reload sample data
     */
    clearAndReloadData() {
        localStorage.removeItem('rental_properties');
        localStorage.removeItem('rental_bookings');
        localStorage.removeItem('rental_favorites');
        
        // Reload sample data
        this.loadSampleData();
        
        // Initialize other data
        localStorage.setItem('rental_bookings', JSON.stringify([]));
        localStorage.setItem('rental_favorites', JSON.stringify([]));
    }

    /**
     * Simulate network delay
     */
    async delay(ms = 300) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get all properties with optional filtering and sorting
     */
    async getProperties(filters = {}, sortBy = 'newest') {
        await this.delay();
        
        try {
            let properties = JSON.parse(localStorage.getItem('rental_properties') || '[]');
            
            // Apply filters
            if (filters.search) {
                const searchTerm = filters.search.toLowerCase();
                properties = properties.filter(property => 
                    (property.propertyId && property.propertyId.toLowerCase().includes(searchTerm)) ||
                    property.title.toLowerCase().includes(searchTerm) ||
                    property.location.toLowerCase().includes(searchTerm)
                );
            }

            if (filters.location) {
                const locationTerm = filters.location.toLowerCase();
                properties = properties.filter(property => 
                    property.location.toLowerCase().includes(locationTerm)
                );
            }

            if (filters.priceMin) {
                properties = properties.filter(property => 
                    property.price >= parseInt(filters.priceMin)
                );
            }

            if (filters.priceMax) {
                properties = properties.filter(property => 
                    property.price <= parseInt(filters.priceMax)
                );
            }

            if (filters.bedrooms) {
                if (filters.bedrooms === '3') {
                    properties = properties.filter(property => 
                        property.bedrooms >= 3
                    );
                } else {
                    properties = properties.filter(property => 
                        property.bedrooms === parseInt(filters.bedrooms)
                    );
                }
            }

            if (filters.propertyType) {
                properties = properties.filter(property => 
                    property.propertyType === filters.propertyType
                );
            }

            // Apply sorting
            switch (sortBy) {
                case 'price-low':
                    properties.sort((a, b) => a.price - b.price);
                    break;
                case 'price-high':
                    properties.sort((a, b) => b.price - a.price);
                    break;
                case 'newest':
                default:
                    properties.sort((a, b) => b.createdAt - a.createdAt);
                    break;
            }

            return { success: true, data: properties };
        } catch (error) {
            return { success: false, error: 'Failed to fetch properties' };
        }
    }

    /**
     * Get a single property by ID
     */
    async getProperty(id) {
        await this.delay();
        
        try {
            const properties = JSON.parse(localStorage.getItem('rental_properties') || '[]');
            const property = properties.find(p => p.id === id);
            
            if (property) {
                return { success: true, data: property };
            } else {
                return { success: false, error: 'Property not found' };
            }
        } catch (error) {
            return { success: false, error: 'Failed to fetch property' };
        }
    }

    /**
     * Create a new property
     */
    async createProperty(propertyData) {
        await this.delay();
        
        try {
            const properties = JSON.parse(localStorage.getItem('rental_properties') || '[]');
            
            // Check if Property ID already exists
            if (propertyData.propertyId) {
                const existingProperty = properties.find(p => p.propertyId === propertyData.propertyId);
                if (existingProperty) {
                    return { success: false, error: 'Property ID already exists. Please use a unique Property ID.' };
                }
            }
            
            const newProperty = {
                ...propertyData,
                id: Date.now().toString(),
                createdAt: Date.now()
            };
            
            properties.push(newProperty);
            localStorage.setItem('rental_properties', JSON.stringify(properties));
            
            return { success: true, data: newProperty };
        } catch (error) {
            return { success: false, error: 'Failed to create property' };
        }
    }

    /**
     * Update an existing property
     */
    async updateProperty(id, propertyData) {
        await this.delay();
        
        try {
            const properties = JSON.parse(localStorage.getItem('rental_properties') || '[]');
            const index = properties.findIndex(p => p.id === id);
            
            if (index !== -1) {
                // Check if Property ID already exists (excluding current property)
                if (propertyData.propertyId) {
                    const existingProperty = properties.find(p => p.propertyId === propertyData.propertyId && p.id !== id);
                    if (existingProperty) {
                        return { success: false, error: 'Property ID already exists. Please use a unique Property ID.' };
                    }
                }
                
                properties[index] = { ...properties[index], ...propertyData };
                localStorage.setItem('rental_properties', JSON.stringify(properties));
                return { success: true, data: properties[index] };
            } else {
                return { success: false, error: 'Property not found' };
            }
        } catch (error) {
            return { success: false, error: 'Failed to update property' };
        }
    }

    /**
     * Delete a property
     */
    async deleteProperty(id) {
        await this.delay();
        
        try {
            const properties = JSON.parse(localStorage.getItem('rental_properties') || '[]');
            const filteredProperties = properties.filter(p => p.id !== id);
            
            if (filteredProperties.length < properties.length) {
                localStorage.setItem('rental_properties', JSON.stringify(filteredProperties));
                
                // Also remove from favorites
                const favorites = JSON.parse(localStorage.getItem('rental_favorites') || '[]');
                const filteredFavorites = favorites.filter(f => f !== id);
                localStorage.setItem('rental_favorites', JSON.stringify(filteredFavorites));
                
                return { success: true };
            } else {
                return { success: false, error: 'Property not found' };
            }
        } catch (error) {
            return { success: false, error: 'Failed to delete property' };
        }
    }

    /**
     * Get user favorites
     */
    async getFavorites() {
        await this.delay();
        
        try {
            const favoriteIds = JSON.parse(localStorage.getItem('rental_favorites') || '[]');
            const properties = JSON.parse(localStorage.getItem('rental_properties') || '[]');
            
            const favoriteProperties = properties.filter(property => 
                favoriteIds.includes(property.id)
            );
            
            return { success: true, data: favoriteProperties };
        } catch (error) {
            return { success: false, error: 'Failed to fetch favorites' };
        }
    }

    /**
     * Toggle favorite status
     */
    async toggleFavorite(propertyId) {
        await this.delay();
        
        try {
            const favorites = JSON.parse(localStorage.getItem('rental_favorites') || '[]');
            const index = favorites.indexOf(propertyId);
            
            if (index !== -1) {
                favorites.splice(index, 1);
            } else {
                favorites.push(propertyId);
            }
            
            localStorage.setItem('rental_favorites', JSON.stringify(favorites));
            
            return { 
                success: true, 
                data: { 
                    isFavorited: index === -1,
                    favorites 
                } 
            };
        } catch (error) {
            return { success: false, error: 'Failed to toggle favorite' };
        }
    }

    /**
     * Check if property is favorited
     */
    async isFavorited(propertyId) {
        await this.delay();
        
        try {
            const favorites = JSON.parse(localStorage.getItem('rental_favorites') || '[]');
            return { success: true, data: favorites.includes(propertyId) };
        } catch (error) {
            return { success: false, error: 'Failed to check favorite status' };
        }
    }

    /**
     * Submit a booking request
     */
    async submitBooking(bookingData) {
        await this.delay();
        
        try {
            const bookings = JSON.parse(localStorage.getItem('rental_bookings') || '[]');
            const newBooking = {
                ...bookingData,
                id: Date.now().toString(),
                status: 'pending',
                createdAt: Date.now()
            };
            
            bookings.push(newBooking);
            localStorage.setItem('rental_bookings', JSON.stringify(bookings));
            
            return { success: true, data: newBooking };
        } catch (error) {
            return { success: false, error: 'Failed to submit booking' };
        }
    }

    /**
     * Get all bookings (for admin)
     */
    async getBookings() {
        await this.delay();
        
        try {
            const bookings = JSON.parse(localStorage.getItem('rental_bookings') || '[]');
            return { success: true, data: bookings };
        } catch (error) {
            return { success: false, error: 'Failed to fetch bookings' };
        }
    }

    /**
     * Simulate user authentication
     */
    async login(credentials) {
        await this.delay();
        
        // For demo purposes, accept any valid email/password
        if (credentials.email && credentials.password) {
            return { 
                success: true, 
                data: { 
                    user: { 
                        id: 'demo-user',
                        email: credentials.email,
                        role: 'user'
                    },
                    token: 'demo-token-' + Date.now()
                } 
            };
        } else {
            return { success: false, error: 'Invalid credentials' };
        }
    }

    /**
     * Simulate user logout
     */
    async logout() {
        await this.delay();
        return { success: true };
    }

    /**
     * Manually clear and reload sample data
     */
    async reloadSampleData() {
        await this.delay();
        try {
            this.clearAndReloadData();
            return { success: true, message: 'Sample data reloaded successfully' };
        } catch (error) {
            return { success: false, error: 'Failed to reload sample data' };
        }
    }
}

// Create global API instance
const api = new RentalAPI();


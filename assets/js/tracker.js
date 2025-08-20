/**
 * HimGo Bus Tracker - Leaflet Implementation (Free OpenStreetMap)
 * Handles Leaflet map, bus markers, and real-time updates
 */

class BusTracker {
    constructor() {
        this.map = null;
        this.buses = new Map();
        this.markers = new Map();
        this.socket = null;
        this.currentMapType = 'street';
        this.trafficLayer = null;
        this.userLocationMarker = null;
        this.isFullscreen = false;
        this.defaultCenter = [31.1048, 77.1734]; // Shimla, Himachal Pradesh
        this.defaultZoom = 12;
        this.mapLayers = {};
    }

    init() {
        this.initMap();
        this.initSocket();
        this.initEventListeners();
        this.loadInitialBusData();
        this.setupMapControls();
    }

    initMap() {
        // Initialize Leaflet map
        this.map = L.map('map', {
            center: this.defaultCenter,
            zoom: this.defaultZoom,
            zoomControl: false // We'll add custom controls
        });

        // Add different map layers
        this.setupMapLayers();
        
        // Add custom controls
        this.addCustomControls();
        
        // Try to get user's current location
        this.getUserLocation();
    }

    setupMapLayers() {
        // Street map (OpenStreetMap)
        this.mapLayers.street = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        });

        // Satellite view (using Esri World Imagery)
        this.mapLayers.satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri',
            maxZoom: 19
        });

        // Hybrid view (satellite with labels)
        this.mapLayers.hybrid = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri',
            maxZoom: 19
        });

        // Traffic layer (OpenStreetMap with traffic data)
        this.mapLayers.traffic = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
        });

        // Add default street layer
        this.mapLayers.street.addTo(this.map);
    }

    addCustomControls() {
        // Add custom zoom control
        const zoomControl = L.control.zoom({
            position: 'topleft'
        });
        zoomControl.addTo(this.map);

        // Add layer control for map types
        const baseMaps = {
            "Street": this.mapLayers.street,
            "Satellite": this.mapLayers.satellite,
            "Hybrid": this.mapLayers.hybrid
        };

        const overlayMaps = {
            "Traffic": this.mapLayers.traffic
        };

        const layerControl = L.control.layers(baseMaps, overlayMaps, {
            position: 'topright',
            collapsed: false
        });
        layerControl.addTo(this.map);
    }

    setupMapControls() {
        // Map type toggle
        this.toggleMapType = () => {
            const satelliteBtn = document.getElementById('satelliteBtn');
            if (this.currentMapType === 'street') {
                this.map.removeLayer(this.mapLayers.street);
                this.mapLayers.satellite.addTo(this.map);
                this.currentMapType = 'satellite';
                satelliteBtn.textContent = 'Street';
                satelliteBtn.classList.add('active');
            } else {
                this.map.removeLayer(this.mapLayers.satellite);
                this.mapLayers.street.addTo(this.map);
                this.currentMapType = 'street';
                satelliteBtn.textContent = 'Satellite';
                satelliteBtn.classList.remove('active');
            }
        };

        // Traffic toggle
        this.toggleTraffic = () => {
            const trafficBtn = document.getElementById('trafficBtn');
            if (trafficBtn.classList.contains('active')) {
                this.map.removeLayer(this.mapLayers.traffic);
                trafficBtn.classList.remove('active');
                trafficBtn.textContent = 'Traffic';
            } else {
                this.mapLayers.traffic.addTo(this.map);
                trafficBtn.classList.add('active');
                trafficBtn.textContent = 'Hide Traffic';
            }
        };

        // Fullscreen toggle
        this.toggleFullscreen = () => {
            if (!this.isFullscreen) {
                const mapContainer = document.getElementById('map');
                if (mapContainer.requestFullscreen) {
                    mapContainer.requestFullscreen();
                } else if (mapContainer.webkitRequestFullscreen) {
                    mapContainer.webkitRequestFullscreen();
                } else if (mapContainer.msRequestFullscreen) {
                    mapContainer.msRequestFullscreen();
                }
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                } else if (document.webkitExitFullscreen) {
                    document.webkitExitFullscreen();
                } else if (document.msExitFullscreen) {
                    document.msExitFullscreen();
                }
            }
        };

        // Fullscreen event listeners
        document.addEventListener('fullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('webkitfullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('msfullscreenchange', () => this.handleFullscreenChange());
    }

    handleFullscreenChange() {
        this.isFullscreen = !!document.fullscreenElement || !!document.webkitFullscreenElement || !!document.msFullscreenElement;
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        if (this.isFullscreen) {
            fullscreenBtn.textContent = '⛶ Exit Fullscreen';
            fullscreenBtn.classList.add('active');
        } else {
            fullscreenBtn.textContent = '⛶ Fullscreen';
            fullscreenBtn.classList.remove('active');
        }
    }

    getUserLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const userLocation = [position.coords.latitude, position.coords.longitude];
                    
                    // Center map on user location
                    this.map.setView(userLocation, 15);
                    
                    // Add user location marker
                    this.addUserLocationMarker(userLocation);
                    
                    // Get address information
                    this.getAddressFromCoordinates(userLocation);
                },
                (error) => {
                    console.log('Error getting location:', error);
                    this.showAlert('Unable to get your location. Using default location.', 'warning');
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        } else {
            this.showAlert('Geolocation is not supported by this browser.', 'warning');
        }
    }

    addUserLocationMarker(location) {
        if (this.userLocationMarker) {
            this.map.removeLayer(this.userLocationMarker);
        }

        // Create custom user location icon
        const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div style="background: #4285F4; border: 2px solid white; border-radius: 50%; width: 16px; height: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });

        this.userLocationMarker = L.marker(location, {
            icon: userIcon,
            title: 'Your Location'
        }).addTo(this.map);

        // Add click listener to show location info
        this.userLocationMarker.on('click', () => {
            this.showLocationInfo(location);
        });
    }

    getAddressFromCoordinates(location) {
        // Use OpenStreetMap Nominatim for reverse geocoding (free)
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${location[0]}&lon=${location[1]}&zoom=18&addressdetails=1`)
            .then(response => response.json())
            .then(data => {
                if (data.display_name) {
                    this.updateLocationInfo(location, data.display_name);
                }
            })
            .catch(error => {
                console.log('Error getting address:', error);
            });
    }

    showLocationInfo(location) {
        const locationInfo = document.getElementById('locationInfo');
        const locationDetails = document.getElementById('locationDetails');
        
        locationDetails.innerHTML = `
            <p><strong>Latitude:</strong> ${location[0].toFixed(6)}</p>
            <p><strong>Longitude:</strong> ${location[1].toFixed(6)}</p>
            <p><strong>Accuracy:</strong> High</p>
        `;
        
        locationInfo.classList.remove('hidden');
    }

    updateLocationInfo(location, address) {
        const locationInfo = document.getElementById('locationInfo');
        const locationDetails = document.getElementById('locationDetails');
        
        locationDetails.innerHTML = `
            <p><strong>Your Location:</strong></p>
            <p>${address}</p>
            <p><strong>Coordinates:</strong></p>
            <p>Lat: ${location[0].toFixed(6)}</p>
            <p>Lng: ${location[1].toFixed(6)}</p>
        `;
        
        locationInfo.classList.remove('hidden');
    }

    closeLocationInfo() {
        document.getElementById('locationInfo').classList.add('hidden');
    }

    centerOnUserLocation() {
        if (this.userLocationMarker) {
            this.map.setView(this.userLocationMarker.getLatLng(), 15);
        } else {
            this.getUserLocation();
        }
    }

    initSocket() {
        // Initialize Socket.io connection
        this.socket = io('http://localhost:3000'); // Replace with your backend URL
        
        this.socket.on('connect', () => {
            console.log('Connected to server');
            this.showAlert('Connected to live updates', 'success');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from server');
            this.showAlert('Connection lost. Trying to reconnect...', 'warning');
        });
        
        this.socket.on('bus-update', (busData) => {
            this.handleBusUpdate(busData);
        });
        
        this.socket.on('bus-location', (locationData) => {
            this.handleBusLocationUpdate(locationData);
        });
    }

    initEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchBus');
        searchInput.addEventListener('input', (e) => {
            this.filterBuses(e.target.value);
        });

        // Map click to add custom markers
        this.map.on('click', (event) => {
            this.addCustomMarker(event.latlng);
        });
    }

    addCustomMarker(latLng) {
        // Create custom marker icon
        const customIcon = L.divIcon({
            className: 'custom-marker',
            html: '<div style="background: #FF6B6B; border: 2px solid white; border-radius: 50%; width: 12px; height: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
            iconSize: [12, 12],
            iconAnchor: [6, 6]
        });

        const marker = L.marker(latLng, {
            icon: customIcon,
            title: 'Custom Location'
        }).addTo(this.map);

        // Add popup
        const popup = L.popup({
            className: 'custom-popup'
        }).setContent(`
            <div class="p-2">
                <h4 class="font-semibold">Custom Location</h4>
                <p>Lat: ${latLng.lat.toFixed(6)}</p>
                <p>Lng: ${latLng.lng.toFixed(6)}</p>
            </div>
        `);

        marker.bindPopup(popup);
    }

    loadInitialBusData() {
        // Load initial bus data from API
        fetch('/api/bus-data')
            .then(response => response.json())
            .then(data => {
                this.hideLoadingState();
                if (data.buses && data.buses.length > 0) {
                    data.buses.forEach(bus => {
                        this.handleBusUpdate(bus);
                    });
                } else {
                    this.showNoBusesState();
                }
            })
            .catch(error => {
                console.error('Error loading bus data:', error);
                this.hideLoadingState();
                this.showAlert('Failed to load bus data. Using sample data.', 'warning');
                this.loadSampleData();
            });
    }

    loadSampleData() {
        // Sample bus data for demonstration
        const sampleBuses = [
            {
                id: 'HR01',
                route: 'Shimla - Manali',
                seats: 45,
                available: 12,
                status: 'running',
                location: { lat: 31.1048, lng: 77.1734 },
                eta: '15 min',
                speed: '45 km/h'
            },
            {
                id: 'HR02',
                route: 'Shimla - Dharamshala',
                seats: 40,
                available: 8,
                status: 'running',
                location: { lat: 31.1048, lng: 77.1734 },
                eta: '25 min',
                speed: '38 km/h'
            }
        ];

        sampleBuses.forEach(bus => {
            this.handleBusUpdate(bus);
        });
    }

    handleBusUpdate(busData) {
        if (this.buses.has(busData.id)) {
            this.updateBusMarker(busData);
        } else {
            this.createBusMarker(busData);
        }
        
        this.buses.set(busData.id, busData);
        this.updateBusList(Array.from(this.buses.values()));
    }

    handleBusLocationUpdate(locationData) {
        const bus = this.buses.get(locationData.busId);
        if (bus && this.markers.has(locationData.busId)) {
            const marker = this.markers.get(locationData.busId);
            const newPosition = [locationData.lat, locationData.lng];
            
            // Smooth animation
            this.animateMarker(marker, marker.getLatLng(), newPosition);
            
            // Update bus data
            bus.location = { lat: locationData.lat, lng: locationData.lng };
            this.buses.set(locationData.busId, bus);
        }
    }

    animateMarker(marker, start, end) {
        const steps = 60; // 60 steps for smooth animation
        let step = 0;
        
        const animate = () => {
            step++;
            const progress = step / steps;
            
            const lat = start.lat + (end[0] - start.lat) * progress;
            const lng = start.lng + (end[1] - start.lng) * progress;
            
            marker.setLatLng([lat, lng]);
            
            if (step < steps) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }

    createBusMarker(busData) {
        // Create custom bus marker icon
        const busIcon = L.divIcon({
            className: 'bus-marker',
            html: `<div style="background: ${this.getStatusColor(busData.status)}; border: 2px solid white; border-radius: 50%; width: 16px; height: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8]
        });

        const marker = L.marker([busData.location.lat, busData.location.lng], {
            icon: busIcon,
            title: `Bus ${busData.id} - ${busData.route}`
        }).addTo(this.map);

        // Add click listener
        marker.on('click', () => {
            this.showBusModal(busData);
        });

        // Store marker reference
        this.markers.set(busData.id, marker);
    }

    updateBusMarker(busData) {
        const marker = this.markers.get(busData.id);
        if (marker) {
            const newPosition = [busData.location.lat, busData.location.lng];
            marker.setLatLng(newPosition);
            
            // Update icon color if status changed
            const currentColor = marker.getIcon().options.html.match(/background: ([^;]+)/)[1];
            const newColor = this.getStatusColor(busData.status);
            if (currentColor !== newColor) {
                const newIcon = L.divIcon({
                    className: 'bus-marker',
                    html: `<div style="background: ${newColor}; border: 2px solid white; border-radius: 50%; width: 16px; height: 16px; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
                    iconSize: [16, 16],
                    iconAnchor: [8, 8]
                });
                marker.setIcon(newIcon);
            }
        }
    }

    updateBusList(buses) {
        const busList = document.getElementById('busList');
        busList.innerHTML = '';
        
        buses.forEach(bus => {
            this.addBusToSidebar(bus);
        });
    }

    addBusToSidebar(busData) {
        const busList = document.getElementById('busList');
        const busItem = document.createElement('div');
        busItem.className = 'bg-gray-50 rounded-lg p-4 border-l-4 border-himgreen hover:shadow-md transition-shadow cursor-pointer';
        busItem.onclick = () => this.showBusModal(busData);
        
        busItem.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h3 class="font-semibold text-himgreen">${busData.id}</h3>
                <span class="px-2 py-1 text-xs rounded-full ${this.getStatusBadgeClass(busData.status)}">
                    ${busData.status}
                </span>
            </div>
            <p class="text-sm text-gray-600 mb-2">${busData.route}</p>
            <div class="flex justify-between text-sm">
                <span class="text-gray-500">ETA: ${busData.eta}</span>
                <span class="text-gray-500">${busData.available}/${busData.seats} seats</span>
            </div>
            <div class="mt-2 text-xs text-gray-400">
                Speed: ${busData.speed || 'N/A'}
            </div>
        `;
        
        busList.appendChild(busItem);
    }

    filterBuses(searchTerm) {
        const busItems = document.querySelectorAll('#busList > div');
        const searchLower = searchTerm.toLowerCase();
        
        busItems.forEach(item => {
            const busId = item.querySelector('h3').textContent.toLowerCase();
            const route = item.querySelector('p').textContent.toLowerCase();
            
            if (busId.includes(searchLower) || route.includes(searchLower)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    showBusModal(busData) {
        const modal = document.getElementById('busModal');
        const content = document.getElementById('busModalContent');
        
        content.innerHTML = `
            <div class="space-y-4">
                <div class="text-center">
                    <h4 class="text-xl font-bold text-himgreen">Bus ${busData.id}</h4>
                    <p class="text-gray-600">${busData.route}</p>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                    <div class="text-center p-3 bg-gray-50 rounded">
                        <p class="text-sm text-gray-500">Available Seats</p>
                        <p class="text-2xl font-bold text-himgreen">${busData.available}</p>
                    </div>
                    <div class="text-center p-3 bg-gray-50 rounded">
                        <p class="text-sm text-gray-500">Total Seats</p>
                        <p class="text-2xl font-bold text-gray-700">${busData.seats}</p>
                    </div>
                </div>
                
                <div class="space-y-2">
                    <div class="flex justify-between">
                        <span class="text-gray-600">Status:</span>
                        <span class="font-semibold ${this.getStatusTextColor(busData.status)}">${busData.status}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">ETA:</span>
                        <span class="font-semibold">${busData.eta}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Speed:</span>
                        <span class="font-semibold">${busData.speed || 'N/A'}</span>
                    </div>
                    <div class="flex justify-between">
                        <span class="text-gray-600">Location:</span>
                        <span class="font-semibold">${busData.location.lat.toFixed(4)}, ${busData.location.lng.toFixed(4)}</span>
                    </div>
                </div>
                
                <div class="flex space-x-3 pt-4">
                    <button onclick="tracker.highlightBusOnMap('${busData.id}')" 
                            class="flex-1 bg-himgreen text-white py-2 px-4 rounded hover:bg-himgreen-light transition-colors">
                        Show on Map
                    </button>
                    <button onclick="tracker.closeBusModal()" 
                            class="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded hover:bg-gray-400 transition-colors">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        modal.classList.remove('hidden');
    }

    closeBusModal() {
        document.getElementById('busModal').classList.add('hidden');
    }

    highlightBusOnMap(busId) {
        const marker = this.markers.get(busId);
        if (marker) {
            // Center map on bus
            this.map.setView(marker.getLatLng(), 16);
            
            // Bounce animation
            marker.getElement().style.animation = 'bounce 1.5s ease-in-out';
            setTimeout(() => {
                marker.getElement().style.animation = '';
            }, 1500);
            
            this.closeBusModal();
        }
    }

    getStatusColor(status) {
        const colors = {
            'running': '#10B981',
            'stopped': '#EF4444',
            'maintenance': '#F59E0B',
            'offline': '#6B7280'
        };
        return colors[status] || '#6B7280';
    }

    getStatusTextColor(status) {
        const colors = {
            'running': 'text-green-600',
            'stopped': 'text-red-600',
            'maintenance': 'text-yellow-600',
            'offline': 'text-gray-600'
        };
        return colors[status] || 'text-gray-600';
    }

    getStatusBadgeClass(status) {
        const classes = {
            'running': 'bg-green-100 text-green-800',
            'stopped': 'bg-red-100 text-red-800',
            'maintenance': 'bg-yellow-100 text-yellow-800',
            'offline': 'bg-gray-100 text-gray-800'
        };
        return classes[status] || 'bg-gray-100 text-gray-800';
    }

    showAlert(message, type = 'info') {
        // Create alert element
        const alert = document.createElement('div');
        alert.className = `fixed top-20 right-4 p-4 rounded-lg shadow-lg z-50 max-w-sm ${
            type === 'success' ? 'bg-green-500 text-white' :
            type === 'warning' ? 'bg-yellow-500 text-white' :
            type === 'error' ? 'bg-red-500 text-white' :
            'bg-blue-500 text-white'
        }`;
        
        alert.innerHTML = `
            <div class="flex items-center">
                <span class="mr-2">${this.getAlertIcon(type)}</span>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-auto text-white hover:text-gray-200">
                    ✕
                </button>
            </div>
        `;
        
        document.body.appendChild(alert);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (alert.parentElement) {
                alert.remove();
            }
        }, 5000);
    }

    getAlertIcon(type) {
        const icons = {
            'success': '✅',
            'warning': '⚠️',
            'error': '❌',
            'info': 'ℹ️'
        };
        return icons[type] || icons.info;
    }

    hideLoadingState() {
        document.getElementById('loadingState').classList.add('hidden');
    }

    showNoBusesState() {
        document.getElementById('noBusesState').classList.remove('hidden');
    }
}

// Initialize tracker when DOM is loaded
let tracker;
document.addEventListener('DOMContentLoaded', () => {
    tracker = new BusTracker();
    tracker.init();
});

// Make tracker globally accessible
window.tracker = tracker;

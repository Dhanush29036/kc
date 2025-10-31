import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { MapPin, Navigation } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const Map = () => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const routingControl = useRef<any>(null);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [nearestOrgs, setNearestOrgs] = useState<any[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords: [number, number] = [
            position.coords.latitude,
            position.coords.longitude,
          ];
          setUserLocation(userCoords);
        },
        (error) => {
          console.error('Geolocation error:', error);
          // Default to Mumbai if geolocation fails
          setUserLocation([19.0760, 72.8777]);
        }
      );
    } else {
      setUserLocation([19.0760, 72.8777]);
    }
  }, []);

  // Fetch organizations
  useEffect(() => {
    const fetchOrganizations = async () => {
      const { data } = await supabase
        .from('organizations')
        .select('*')
        .eq('verified', true);
      
      // Add fake NGOs for testing (you can remove this later)
      const fakeNGOs = [
        {
          id: 'fake-1',
          name: 'Hope Foundation Mumbai',
          organization_type: 'Food Bank',
          city: 'Mumbai',
          address: 'Bandra West, Mumbai',
          latitude: 19.0596,
          longitude: 72.8295,
          verified: true,
        },
        {
          id: 'fake-2',
          name: 'Care & Share NGO',
          organization_type: 'Community Center',
          city: 'Mumbai',
          address: 'Andheri East, Mumbai',
          latitude: 19.1136,
          longitude: 72.8697,
          verified: true,
        },
        {
          id: 'fake-3',
          name: 'Seva Foundation',
          organization_type: 'NGO',
          city: 'Mumbai',
          address: 'Dadar, Mumbai',
          latitude: 19.0176,
          longitude: 72.8561,
          verified: true,
        },
      ];
      
      const allOrgs = [...(data || []), ...fakeNGOs];
      setOrganizations(allOrgs);
    };
    fetchOrganizations();
  }, []);

  // Calculate distances and sort by nearest
  useEffect(() => {
    if (!userLocation || organizations.length === 0) return;

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const R = 6371; // Earth's radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLon = ((lon2 - lon1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    const orgsWithDistance = organizations
      .filter((org) => org.latitude && org.longitude)
      .map((org) => ({
        ...org,
        distance: calculateDistance(
          userLocation[0],
          userLocation[1],
          org.latitude,
          org.longitude
        ),
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10); // Show top 10 nearest

    setNearestOrgs(orgsWithDistance);
  }, [userLocation, organizations]);

  // Initialize map and markers
  useEffect(() => {
    if (!mapContainer.current || !userLocation) return;

    if (!map.current) {
      map.current = L.map(mapContainer.current).setView(userLocation, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current);

      // Fix default marker icons
      const iconUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
      const shadowUrl = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';
      // @ts-ignore
      L.Icon.Default.mergeOptions({ iconUrl, shadowUrl });
    }

    // Clear existing markers and routing
    const layer = L.layerGroup().addTo(map.current);
    if (routingControl.current) {
      map.current.removeControl(routingControl.current);
      routingControl.current = null;
    }

    // Add user location marker
    const userIcon = L.divIcon({
      html: `<div class="bg-blue-500 rounded-full w-4 h-4 border-2 border-white shadow-lg"></div>`,
      className: '',
      iconSize: [16, 16],
    });
    L.marker(userLocation, { icon: userIcon })
      .addTo(layer)
      .bindPopup('<div class="text-xs font-semibold">Your Location</div>');

    // Add NGO markers
    nearestOrgs.forEach((org) => {
      if (org.latitude && org.longitude) {
        const marker = L.marker([org.latitude, org.longitude]);
        const html = `
          <div class="p-2">
            <h3 class="font-semibold text-sm">${org.name}</h3>
            <p class="text-xs text-gray-600">${org.organization_type || 'NGO'}</p>
            <p class="text-xs mt-1">${org.city || ''}</p>
            <p class="text-xs mt-1 font-medium text-primary">${org.distance?.toFixed(2)} km away</p>
            <button class="mt-2 text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90" onclick="window.dispatchEvent(new CustomEvent('showRoute', { detail: ${JSON.stringify({ lat: org.latitude, lng: org.longitude, name: org.name })} }))">Show Route</button>
          </div>
        `;
        marker.bindPopup(html);
        marker.addTo(layer);
      }
    });

    // Handle route requests
    const handleShowRoute = (e: any) => {
      const { lat, lng, name } = e.detail;
      setSelectedOrg({ lat, lng, name });
    };
    window.addEventListener('showRoute', handleShowRoute);

    return () => {
      map.current && layer.removeFrom(map.current);
      window.removeEventListener('showRoute', handleShowRoute);
    };
  }, [userLocation, nearestOrgs]);

  // Add routing when org is selected
  useEffect(() => {
    if (!map.current || !userLocation || !selectedOrg) return;

    // Remove previous route
    if (routingControl.current) {
      map.current.removeControl(routingControl.current);
    }

    // @ts-ignore
    routingControl.current = L.Routing.control({
      waypoints: [
        L.latLng(userLocation[0], userLocation[1]),
        L.latLng(selectedOrg.lat, selectedOrg.lng),
      ],
      routeWhileDragging: false,
      showAlternatives: false,
      addWaypoints: false,
      lineOptions: {
        styles: [{ color: '#3b82f6', weight: 4, opacity: 0.7 }],
        // @ts-ignore
        extendToWaypoints: true,
        missingRouteTolerance: 0,
      },
      // @ts-ignore
      createMarker: () => null, // Don't create default markers
    }).addTo(map.current);

  }, [selectedOrg, userLocation]);

  return (
    <div className="relative w-full h-full min-h-[500px] rounded-lg overflow-hidden flex">
      {/* Map Container */}
      <div ref={mapContainer} className="flex-1" />
      
      {/* Sidebar with NGO List */}
      <div className="w-80 bg-card border-l border-border overflow-y-auto">
        <div className="p-4 border-b border-border sticky top-0 bg-card z-10">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Nearest NGOs</h3>
          </div>
          {userLocation && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Navigation className="w-3 h-3" />
              <span>Click any NGO to show route</span>
            </div>
          )}
        </div>

        {/* NGO List */}
        <div className="divide-y divide-border">
          {nearestOrgs.length === 0 && (
            <div className="p-4 text-sm text-muted-foreground text-center">
              {userLocation ? 'No NGOs found nearby' : 'Getting your location...'}
            </div>
          )}
          {nearestOrgs.map((org, index) => (
            <button
              key={org.id}
              onClick={() => setSelectedOrg({ lat: org.latitude, lng: org.longitude, name: org.name })}
              className={`w-full text-left p-4 hover:bg-accent transition-colors ${
                selectedOrg?.lat === org.latitude && selectedOrg?.lng === org.longitude
                  ? 'bg-accent border-l-4 border-primary'
                  : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                      {index + 1}
                    </span>
                    <h4 className="font-semibold text-sm truncate">{org.name}</h4>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">{org.organization_type || 'NGO'}</p>
                  <p className="text-xs text-muted-foreground">{org.city || 'Location not specified'}</p>
                  {org.address && (
                    <p className="text-xs text-muted-foreground mt-1 truncate">{org.address}</p>
                  )}
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-sm font-bold text-primary">{org.distance?.toFixed(1)} km</span>
                  {selectedOrg?.lat === org.latitude && selectedOrg?.lng === org.longitude && (
                    <span className="text-xs text-primary font-medium">Route shown</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Map;

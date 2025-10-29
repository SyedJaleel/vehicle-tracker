import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const INITIAL_CENTER = [17.385044, 78.486671];

const vehicleIcon = L.icon({
  iconUrl: '/car-icon.png' || 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

function VehicleMap() {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    fetch('/dummy-route.json')
      .then((res) => res.json())
      .then((data) =>
        setRouteData(
          data.map((p) => ({
            lat: p.latitude,
            lng: p.longitude,
            timestamp: p.timestamp,
          }))
        )
      )
      .catch((err) => console.error('Error loading route:', err));
  }, []);

  useEffect(() => {
    if (isPlaying && routeData.length > 0 && currentIndex < routeData.length - 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 2000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, currentIndex, routeData]);

  const currentPosition = routeData[currentIndex] || routeData[0];

  return (
    <div className="h-screen w-full relative">
      <MapContainer center={INITIAL_CENTER} zoom={15} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {routeData.length > 0 && (
          <Polyline
            pathOptions={{ color: 'gray', weight: 3, opacity: 0.5 }}
            positions={routeData.map((p) => [p.lat, p.lng])}
          />
        )}
        {currentPosition && (
          <Marker position={[currentPosition.lat, currentPosition.lng]} icon={vehicleIcon} />
        )}
      </MapContainer>

      <div className="absolute top-4 right-4 bg-white shadow-lg rounded-lg p-4">
        <h2 className="text-lg font-bold mb-2">Vehicle Status</h2>
        <p>Coordinate: {currentPosition ? `${currentPosition.lat}, ${currentPosition.lng}` : 'N/A'}</p>
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={() => {
              setIsPlaying(false);
              setCurrentIndex(0);
            }}
            className="px-4 py-2 bg-gray-300 rounded"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

export default VehicleMap;

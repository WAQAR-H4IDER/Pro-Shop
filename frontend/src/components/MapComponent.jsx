import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const stores = [
  {
    id: 1,
    name: 'ProShop Main Store',
    position: [40.7128, -74.006],
    address: '123 Commerce St, New York, NY 10001',
    hours: 'Mon–Fri: 9am–8pm | Sat–Sun: 10am–6pm',
    phone: '(212) 555-0100',
  },
  {
    id: 2,
    name: 'ProShop West Coast',
    position: [34.0522, -118.2437],
    address: '456 Market Blvd, Los Angeles, CA 90001',
    hours: 'Mon–Fri: 10am–8pm | Sat–Sun: 11am–6pm',
    phone: '(310) 555-0200',
  },
  {
    id: 3,
    name: 'ProShop Chicago Hub',
    position: [41.8781, -87.6298],
    address: '789 Lake Shore Dr, Chicago, IL 60601',
    hours: 'Mon–Sat: 9am–7pm | Sun: 12pm–5pm',
    phone: '(312) 555-0300',
  },
];

const MapComponent = () => {
  return (
    <div style={{ borderRadius: '12px', overflow: 'hidden', height: '400px' }}>
      <MapContainer
        center={[39.5, -98.35]}
        zoom={4}
        style={{ height: '100%', width: '100%' }}
        aria-label='Store locations map'
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
        />
        {stores.map((store) => (
          <Marker key={store.id} position={store.position}>
            <Popup>
              <strong>{store.name}</strong>
              <br />
              {store.address}
              <br />
              <em>{store.hours}</em>
              <br />
              📞 {store.phone}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;

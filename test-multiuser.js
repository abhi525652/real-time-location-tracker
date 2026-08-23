const io = require('socket.io-client');

// Configuration
const SERVER_URL = 'http://localhost:3000'; // Change to ngrok URL for remote testing
const NUM_USERS = 5; // Number of simulated users
const UPDATE_INTERVAL = 6000; // Send location every 6 seconds

// Sample GPS locations (latitude, longitude)
const locations = [
    { lat: 40.7128, lng: -74.0060, name: 'New York' },
    { lat: 51.5074, lng: -0.1278, name: 'London' },
    { lat: 48.8566, lng: 2.3522, name: 'Paris' },
    { lat: 35.6762, lng: 139.6503, name: 'Tokyo' },
    { lat: -33.8688, lng: 151.2093, name: 'Sydney' },
    { lat: 1.3521, lng: 103.8198, name: 'Singapore' },
    { lat: 19.0760, lng: 72.8777, name: 'Mumbai' },
    { lat: 31.2304, lng: 30.0444, name: 'Cairo' }
];

console.log(`\n🚀 Starting multi-user test...`);
console.log(`📍 Server: ${SERVER_URL}`);
console.log(`👥 Simulating ${NUM_USERS} users`);
console.log(`⏱️  Location update every ${UPDATE_INTERVAL / 1000} seconds\n`);

const clients = [];

// Create simulated users
for (let i = 0; i < NUM_USERS; i++) {
    const socket = io(SERVER_URL);
    const locationIndex = i % locations.length;
    const location = locations[locationIndex];
    
    // Add some random offset to coordinates
    const latitude = location.lat + (Math.random() - 0.5) * 0.05;
    const longitude = location.lng + (Math.random() - 0.5) * 0.05;
    
    socket.on('connect', () => {
        console.log(`✅ User ${i + 1} connected - ${location.name} (${socket.id.substring(0, 8)})`);
    });

    socket.on('load-existing-users', (existingUsers) => {
        console.log(`📥 User ${i + 1} loaded ${Object.keys(existingUsers).length} existing users`);
    });

    socket.on('receive-location', (data) => {
        // Silently receive location updates from others
    });

    socket.on('user-disconnected', (userId) => {
        // User disconnected
    });

    socket.on('disconnect', () => {
        console.log(`❌ User ${i + 1} disconnected`);
    });

    socket.on('error', (error) => {
        console.error(`⚠️  User ${i + 1} error:`, error);
    });

    clients.push({
        socket,
        userId: i + 1,
        location: location.name,
        latitude,
        longitude,
        index: i
    });
}

// Send location updates periodically
setTimeout(() => {
    const sendLocations = () => {
        clients.forEach((client) => {
            if (client.socket.connected) {
                // Add small random movement to coordinates
                client.latitude += (Math.random() - 0.5) * 0.01;
                client.longitude += (Math.random() - 0.5) * 0.01;
                
                client.socket.emit('send-location', {
                    latitude: client.latitude,
                    longitude: client.longitude
                });
            }
        });
        console.log(`📤 Locations sent - ${new Date().toLocaleTimeString()}`);
    };

    // Send immediately, then repeat
    sendLocations();
    setInterval(sendLocations, UPDATE_INTERVAL);
}, 2000);

// Status every 10 seconds
setInterval(() => {
    const connected = clients.filter(c => c.socket.connected).length;
    console.log(`\n📊 Status: ${connected}/${NUM_USERS} users connected`);
    clients.forEach(c => {
        if (c.socket.connected) {
            console.log(`   • User ${c.userId} (${c.location}): ${c.latitude.toFixed(4)}, ${c.longitude.toFixed(4)}`);
        }
    });
}, 10000);

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n🛑 Stopping test...');
    clients.forEach(client => client.socket.disconnect());
    setTimeout(() => {
        console.log('✅ Test stopped');
        process.exit(0);
    }, 1000);
});

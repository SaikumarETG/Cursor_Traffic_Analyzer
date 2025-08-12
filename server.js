const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const axios = require('axios');
const moment = require('moment');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configuration
const PORT = process.env.PORT || 3000;
const COMMUTE_MONITORING_START = 17; // 5 PM
const COMMUTE_MONITORING_END = 18;   // 6 PM

// Mock data for demonstration (in production, these would be real API calls)
const mockTrafficData = {
  getTrafficConditions: (origin, destination) => {
    const conditions = ['low', 'medium', 'high', 'severe'];
    const randomCondition = conditions[Math.floor(Math.random() * conditions.length)];
    const baseTime = {
      'low': 20,
      'medium': 30,
      'high': 45,
      'severe': 60
    };
    
    return {
      condition: randomCondition,
      estimatedTime: baseTime[randomCondition] + Math.floor(Math.random() * 15),
      delay: Math.floor(Math.random() * 20)
    };
  },
  
  getTransitData: (route) => {
    const delays = [0, 5, 10, 15, 20];
    const randomDelay = delays[Math.floor(Math.random() * delays.length)];
    
    return {
      nextDeparture: moment().add(5 + Math.floor(Math.random() * 10), 'minutes'),
      delay: randomDelay,
      status: randomDelay > 10 ? 'delayed' : 'on_time'
    };
  }
};

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Store active users and their commute preferences
const activeUsers = new Map();

// Real-time commute monitoring
let isMonitoringActive = false;
let monitoringInterval;

// Start monitoring at 5 PM
cron.schedule('0 17 * * 1-5', () => {
  console.log('Starting commute monitoring...');
  isMonitoringActive = true;
  startCommuteMonitoring();
});

// Stop monitoring at 6 PM
cron.schedule('0 18 * * 1-5', () => {
  console.log('Stopping commute monitoring...');
  isMonitoringActive = false;
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }
});

function startCommuteMonitoring() {
  monitoringInterval = setInterval(() => {
    if (!isMonitoringActive) return;
    
    activeUsers.forEach((userData, userId) => {
      analyzeCommuteAndNotify(userId, userData);
    });
  }, 60000); // Check every minute
}

async function analyzeCommuteAndNotify(userId, userData) {
  const { origin, destination, email, preferences } = userData;
  
  // Get current traffic conditions
  const trafficData = mockTrafficData.getTrafficConditions(origin, destination);
  const transitData = mockTrafficData.getTransitData('default-route');
  
  // Calculate optimal departure time
  const optimalDeparture = calculateOptimalDeparture(trafficData, transitData, preferences);
  
  // Check if user should leave now
  const currentTime = moment();
  const shouldLeaveNow = shouldUserLeaveNow(currentTime, optimalDeparture, trafficData);
  
  // Get alternative suggestions
  const alternatives = getAlternativeSuggestions(trafficData, transitData);
  
  // Send notification if needed
  if (shouldLeaveNow) {
    await sendCommuteAlert(email, {
      optimalDeparture,
      trafficData,
      transitData,
      alternatives,
      currentTime: currentTime.format('HH:mm')
    });
  }
  
  // Emit real-time update to connected clients
  io.to(userId).emit('commuteUpdate', {
    optimalDeparture: optimalDeparture.format('HH:mm'),
    trafficCondition: trafficData.condition,
    estimatedTime: trafficData.estimatedTime,
    transitStatus: transitData.status,
    transitDelay: transitData.delay,
    alternatives,
    shouldLeaveNow
  });
}

function calculateOptimalDeparture(trafficData, transitData, preferences) {
  const currentTime = moment();
  const baseCommuteTime = trafficData.estimatedTime;
  const transitDelay = transitData.delay;
  
  // Calculate when user should leave to arrive on time
  const totalDelay = Math.max(trafficData.delay, transitDelay);
  const bufferTime = preferences.bufferTime || 10; // 10 minutes buffer
  
  return moment().add(baseCommuteTime + totalDelay + bufferTime, 'minutes');
}

function shouldUserLeaveNow(currentTime, optimalDeparture, trafficData) {
  const timeUntilOptimal = optimalDeparture.diff(currentTime, 'minutes');
  return timeUntilOptimal <= 5 && trafficData.condition !== 'low';
}

function getAlternativeSuggestions(trafficData, transitData) {
  const alternatives = [];
  
  if (trafficData.condition === 'severe') {
    alternatives.push({
      mode: 'public_transit',
      reason: 'Severe traffic conditions detected',
      estimatedTime: Math.max(30, trafficData.estimatedTime - 15)
    });
  }
  
  if (transitData.delay > 15) {
    alternatives.push({
      mode: 'rideshare',
      reason: 'Public transit experiencing significant delays',
      estimatedTime: trafficData.estimatedTime + 5
    });
  }
  
  if (trafficData.condition === 'high' && transitData.status === 'on_time') {
    alternatives.push({
      mode: 'public_transit',
      reason: 'Public transit is running on time',
      estimatedTime: 35
    });
  }
  
  return alternatives;
}

async function sendCommuteAlert(email, data) {
  const mailOptions = {
    from: process.env.EMAIL_USER || 'your-email@gmail.com',
    to: email,
    subject: '🚗 Commute Alert: Time to Leave!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2c3e50;">Commute Optimizer Alert</h2>
        <p><strong>Current Time:</strong> ${data.currentTime}</p>
        <p><strong>Optimal Departure Time:</strong> ${data.optimalDeparture.format('HH:mm')}</p>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
          <h3>Traffic Conditions</h3>
          <p><strong>Condition:</strong> ${data.trafficData.condition.toUpperCase()}</p>
          <p><strong>Estimated Time:</strong> ${data.trafficData.estimatedTime} minutes</p>
          <p><strong>Delay:</strong> ${data.trafficData.delay} minutes</p>
        </div>
        
        <div style="background-color: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0;">
          <h3>Public Transit</h3>
          <p><strong>Status:</strong> ${data.transitData.status}</p>
          <p><strong>Delay:</strong> ${data.transitData.delay} minutes</p>
        </div>
        
        ${data.alternatives.length > 0 ? `
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h3>Alternative Suggestions</h3>
            ${data.alternatives.map(alt => `
              <p><strong>${alt.mode.replace('_', ' ').toUpperCase()}:</strong> ${alt.reason} (${alt.estimatedTime} min)</p>
            `).join('')}
          </div>
        ` : ''}
        
        <p style="color: #dc3545; font-weight: bold;">⚠️ It's time to leave now to avoid delays!</p>
      </div>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Commute alert sent to ${email}`);
  } catch (error) {
    console.error('Error sending email:', error);
  }
}

// API Routes
app.post('/api/register', (req, res) => {
  const { userId, origin, destination, email, preferences } = req.body;
  
  activeUsers.set(userId, {
    origin,
    destination,
    email,
    preferences: {
      bufferTime: preferences?.bufferTime || 10,
      preferredMode: preferences?.preferredMode || 'driving',
      ...preferences
    }
  });
  
  res.json({ success: true, message: 'User registered for commute monitoring' });
});

app.post('/api/unregister', (req, res) => {
  const { userId } = req.body;
  activeUsers.delete(userId);
  res.json({ success: true, message: 'User unregistered from commute monitoring' });
});

app.get('/api/status', (req, res) => {
  const currentTime = moment();
  const isMonitoringTime = currentTime.hour() >= COMMUTE_MONITORING_START && 
                          currentTime.hour() < COMMUTE_MONITORING_END;
  
  res.json({
    isMonitoringActive: isMonitoringActive && isMonitoringTime,
    currentTime: currentTime.format('HH:mm'),
    activeUsers: activeUsers.size
  });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Serve the main application
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

server.listen(PORT, () => {
  console.log(`Commute Optimizer server running on port ${PORT}`);
  console.log(`Monitoring active: ${isMonitoringActive}`);
});

// Demo Configuration for Commute Optimizer
// This file shows how to configure the app for demonstration purposes

const demoConfig = {
  // Enable demo mode (disables real email sending)
  demoMode: true,
  
  // Demo email settings (for testing)
  demoEmail: {
    enabled: true,
    recipient: 'demo@example.com',
    subject: '🚗 Commute Alert: Time to Leave! (DEMO)',
    body: 'This is a demo email alert. In production, this would be sent to your actual email.'
  },
  
  // Demo traffic data (simulates real traffic conditions)
  demoTrafficData: {
    // Simulate different traffic conditions throughout the day
    conditions: ['low', 'medium', 'high', 'severe'],
    
    // Base travel times for different conditions
    baseTimes: {
      'low': 20,
      'medium': 30,
      'high': 45,
      'severe': 60
    },
    
    // Simulate delays
    maxDelay: 20
  },
  
  // Demo transit data
  demoTransitData: {
    delays: [0, 5, 10, 15, 20],
    statuses: ['on_time', 'delayed']
  },
  
  // Monitoring schedule (for demo purposes, you can adjust these)
  monitoringSchedule: {
    startHour: 17, // 5 PM
    endHour: 18,   // 6 PM
    checkInterval: 60000 // 1 minute
  },
  
  // Demo user preferences
  demoUserPreferences: {
    bufferTime: 10,
    preferredMode: 'driving',
    origin: 'Office Building, Downtown',
    destination: 'Home Address, Suburbs'
  }
};

// Instructions for setting up the demo
const setupInstructions = `
DEMO SETUP INSTRUCTIONS:

1. Copy this file to your project root
2. In server.js, add this line at the top:
   const demoConfig = require('./demo-config');

3. To enable demo mode, modify the email configuration in server.js:
   const transporter = demoConfig.demoMode ? null : nodemailer.createTransporter({...});

4. To use demo data, replace the mockTrafficData object with:
   const mockTrafficData = demoConfig.demoTrafficData;

5. Start the application:
   node server.js

6. Open http://localhost:3000 in your browser

7. Fill out the form with any data (demo mode will ignore real email)

8. The app will simulate traffic conditions and send demo alerts

DEMO FEATURES:
- Simulated traffic conditions that change randomly
- Demo email alerts (logged to console instead of sent)
- Real-time dashboard updates
- Alternative transport suggestions
- Visual alerts and notifications

To disable demo mode and use real email:
1. Set demoMode: false in this config
2. Configure real Gmail credentials in .env file
3. Restart the application
`;

module.exports = { demoConfig, setupInstructions };

// Export for direct use
if (typeof window !== 'undefined') {
  window.demoConfig = demoConfig;
  window.setupInstructions = setupInstructions;
}

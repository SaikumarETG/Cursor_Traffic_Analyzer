# 🚗 Commute Optimizer

A smart browser-based application that optimizes your daily commute by integrating live traffic and public transit data. Get real-time notifications about the best time to leave the office and alternative transport suggestions to reduce commute stress and prevent late arrivals.

## ✨ Features

### 🕐 Smart Departure Time Optimization
- **Real-time monitoring** from 5-6 PM (configurable)
- **Intelligent algorithms** that calculate optimal departure times
- **Buffer time customization** (5-20 minutes)
- **Live traffic condition analysis**

### 🚦 Live Traffic & Transit Integration
- **Real-time traffic conditions** (Low, Medium, High, Severe)
- **Public transit status monitoring**
- **Delay detection and analysis**
- **Alternative route suggestions**

### 📧 Smart Notifications
- **Email alerts** when it's time to leave
- **Real-time dashboard updates**
- **Visual alerts with sound notifications**
- **Alternative transport recommendations**

### 🎨 Modern User Interface
- **Responsive design** that works on all devices
- **Beautiful gradient backgrounds**
- **Real-time status indicators**
- **Intuitive dashboard with live updates**

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Gmail account (for email notifications)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd commute-optimizer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` file with your Gmail credentials:
   ```env
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

4. **Start the application**
   ```bash
   npm start
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 📧 Email Setup

To enable email notifications, you need to configure Gmail with an App Password:

1. **Enable 2-Step Verification** on your Google Account
2. **Generate an App Password**:
   - Go to Google Account settings
   - Security → App passwords
   - Select "Mail" and generate a new password
3. **Update your `.env` file** with the generated app password

## 🎯 How to Use

### 1. Setup Your Commute
- Enter your **starting location** (office address)
- Enter your **destination** (home address)
- Provide your **email** for notifications
- Choose your **buffer time** (recommended: 10 minutes)
- Select your **preferred transport mode**

### 2. Start Monitoring
- Click **"Start Monitoring"** to begin
- The app will automatically monitor from 5-6 PM
- Real-time updates will appear on the dashboard

### 3. Receive Alerts
- **Email notifications** when it's time to leave
- **Visual alerts** on the dashboard
- **Alternative suggestions** for delays

### 4. Monitor Dashboard
- **Current time** and monitoring status
- **Optimal departure time** calculations
- **Traffic conditions** and delays
- **Public transit status**

## 🏗️ Architecture

### Backend (Node.js + Express)
- **Real-time monitoring** with cron jobs
- **Socket.IO** for live updates
- **Email notifications** with Nodemailer
- **RESTful API** endpoints
- **Mock data simulation** (easily replaceable with real APIs)

### Frontend (Vanilla JavaScript)
- **Responsive design** with CSS Grid and Flexbox
- **Real-time updates** via WebSocket
- **Modern UI** with glassmorphism effects
- **Progressive Web App** features

### Key Components
```
├── server.js              # Main server file
├── public/
│   ├── index.html         # Main application page
│   ├── styles.css         # Modern styling
│   └── app.js            # Frontend logic
├── package.json           # Dependencies
└── README.md             # This file
```

## 🔧 Configuration

### Monitoring Times
Edit `server.js` to change monitoring hours:
```javascript
const COMMUTE_MONITORING_START = 17; // 5 PM
const COMMUTE_MONITORING_END = 18;   // 6 PM
```

### Update Frequency
Change how often the app checks for updates:
```javascript
// In startCommuteMonitoring function
}, 60000); // Check every minute (60000ms)
```

### Email Templates
Customize email notifications in the `sendCommuteAlert` function.

## 🔌 API Integration

The app currently uses mock data for demonstration. To integrate real APIs:

### Traffic APIs
- **Google Maps Directions API**
- **TomTom Traffic API**
- **HERE Traffic API**

### Transit APIs
- **GTFS (General Transit Feed Specification)**
- **Local transit authority APIs**
- **Moovit API**

### Implementation Steps
1. Replace `mockTrafficData` functions in `server.js`
2. Add API keys to `.env` file
3. Implement error handling for API failures
4. Add rate limiting for API calls

## 🚀 Deployment

### Local Development
```bash
npm run dev  # Uses nodemon for auto-restart
```

### Production
```bash
npm start    # Standard production start
```

### Environment Variables
- `PORT`: Server port (default: 3000)
- `EMAIL_USER`: Gmail address
- `EMAIL_PASS`: Gmail app password

## 🔒 Security Considerations

- **Environment variables** for sensitive data
- **Input validation** on all forms
- **CORS configuration** for API access
- **Rate limiting** for API endpoints
- **HTTPS** recommended for production

## 🧪 Testing

### Manual Testing
1. **Setup phase**: Fill out the commute form
2. **Monitoring phase**: Verify real-time updates
3. **Alert phase**: Test email notifications
4. **Alternative suggestions**: Verify delay handling

### Automated Testing (Future)
- Unit tests for algorithms
- Integration tests for APIs
- End-to-end testing with Playwright

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**Email not sending:**
- Verify Gmail app password is correct
- Check 2-Step Verification is enabled
- Ensure `.env` file is properly configured

**Real-time updates not working:**
- Check browser console for errors
- Verify Socket.IO connection
- Ensure server is running

**Monitoring not starting:**
- Check if current time is between 5-6 PM
- Verify cron job configuration
- Check server logs for errors

### Debug Mode
Enable debug logging by adding to `server.js`:
```javascript
console.log('Debug mode enabled');
```

## 🔮 Future Enhancements

- [ ] **Real API integration** (Google Maps, transit APIs)
- [ ] **Mobile app** (React Native)
- [ ] **Machine learning** for better predictions
- [ ] **Weather integration** for commute planning
- [ ] **Social features** (carpool matching)
- [ ] **Historical data analysis**
- [ ] **Multiple route support**
- [ ] **Voice notifications**

## 📞 Support

For support and questions:
- Create an issue on GitHub
- Check the troubleshooting section
- Review the configuration options

---

**Built with ❤️ for stress-free commuting**

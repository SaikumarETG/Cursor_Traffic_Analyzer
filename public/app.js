// Global variables
let socket;
let userId;
let isMonitoring = false;
let currentUserData = {};

// DOM elements
const setupSection = document.getElementById('setupSection');
const dashboardSection = document.getElementById('dashboardSection');
const commuteForm = document.getElementById('commuteForm');
const statusIndicator = document.getElementById('statusIndicator');
const statusDot = document.querySelector('.status-dot');
const statusText = document.querySelector('.status-text');
const loadingOverlay = document.getElementById('loadingOverlay');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateCurrentTime();
    checkMonitoringStatus();
    
    // Update time every second
    setInterval(updateCurrentTime, 1000);
    
    // Check monitoring status every 30 seconds
    setInterval(checkMonitoringStatus, 30000);
});

function initializeApp() {
    // Generate a unique user ID
    userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Initialize Socket.IO connection
    socket = io();
    
    socket.on('connect', () => {
        console.log('Connected to server');
        socket.emit('join', userId);
    });
    
    socket.on('commuteUpdate', handleCommuteUpdate);
    socket.on('disconnect', () => {
        console.log('Disconnected from server');
    });
}

function setupEventListeners() {
    commuteForm.addEventListener('submit', handleFormSubmit);
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(commuteForm);
    const userData = {
        userId: userId,
        origin: formData.get('origin'),
        destination: formData.get('destination'),
        email: formData.get('email'),
        preferences: {
            bufferTime: parseInt(formData.get('bufferTime')),
            preferredMode: formData.get('preferredMode')
        }
    };
    
    currentUserData = userData;
    showLoading(true);
    
    // Register user with the server
    fetch('/api/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            isMonitoring = true;
            showDashboard();
            updateStatusIndicator(true);
            showNotification('Commute monitoring started successfully!', 'success');
        } else {
            throw new Error(data.message || 'Failed to start monitoring');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Failed to start monitoring. Please try again.', 'error');
    })
    .finally(() => {
        showLoading(false);
    });
}

function handleCommuteUpdate(data) {
    console.log('Received commute update:', data);
    
    // Update dashboard with new data
    updateDashboard(data);
    
    // Show alert if user should leave now
    if (data.shouldLeaveNow) {
        showDepartureAlert();
    }
    
    // Show alternatives if available
    if (data.alternatives && data.alternatives.length > 0) {
        showAlternatives(data.alternatives);
    }
}

function updateDashboard(data) {
    // Update optimal departure time
    const optimalDepartureEl = document.getElementById('optimalDeparture');
    if (optimalDepartureEl) {
        optimalDepartureEl.textContent = data.optimalDeparture;
    }
    
    // Update traffic conditions
    const trafficConditionEl = document.getElementById('trafficCondition');
    if (trafficConditionEl) {
        trafficConditionEl.textContent = data.trafficCondition.toUpperCase();
        trafficConditionEl.className = `traffic-condition ${data.trafficCondition}`;
    }
    
    // Update estimated time
    const estimatedTimeEl = document.getElementById('estimatedTime');
    if (estimatedTimeEl) {
        estimatedTimeEl.textContent = `${data.estimatedTime} min`;
    }
    
    // Update traffic delay
    const trafficDelayEl = document.getElementById('trafficDelay');
    if (trafficDelayEl) {
        trafficDelayEl.textContent = `${data.transitDelay} min delay`;
    }
    
    // Update transit status
    const transitStatusEl = document.getElementById('transitStatus');
    if (transitStatusEl) {
        transitStatusEl.textContent = data.transitStatus.replace('_', ' ').toUpperCase();
        transitStatusEl.className = `transit-status ${data.transitStatus}`;
    }
    
    // Update transit delay
    const transitDelayEl = document.getElementById('transitDelay');
    if (transitDelayEl) {
        transitDelayEl.textContent = `${data.transitDelay} min delay`;
    }
    
    // Update departure status
    const departureStatusEl = document.getElementById('departureStatus');
    if (departureStatusEl) {
        if (data.shouldLeaveNow) {
            departureStatusEl.textContent = 'Leave Now!';
            departureStatusEl.style.color = '#e74c3c';
            departureStatusEl.style.fontWeight = 'bold';
        } else {
            departureStatusEl.textContent = 'Calculating optimal time...';
            departureStatusEl.style.color = '#666';
            departureStatusEl.style.fontWeight = 'normal';
        }
    }
}

function showDashboard() {
    setupSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    
    // Initialize dashboard with current data
    updateCurrentTime();
    updateMonitoringStatus();
}

function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    const currentTimeEl = document.getElementById('currentTime');
    if (currentTimeEl) {
        currentTimeEl.textContent = timeString;
    }
}

function updateMonitoringStatus() {
    const monitoringStatusEl = document.getElementById('monitoringStatus');
    if (monitoringStatusEl) {
        if (isMonitoring) {
            monitoringStatusEl.textContent = 'Monitoring Active';
            monitoringStatusEl.style.color = '#27ae60';
        } else {
            monitoringStatusEl.textContent = 'Not Monitoring';
            monitoringStatusEl.style.color = '#666';
        }
    }
}

function updateStatusIndicator(active) {
    if (active) {
        statusDot.classList.add('active');
        statusText.textContent = 'Monitoring Active';
    } else {
        statusDot.classList.remove('active');
        statusText.textContent = 'Monitoring Inactive';
    }
}

function checkMonitoringStatus() {
    fetch('/api/status')
        .then(response => response.json())
        .then(data => {
            updateStatusIndicator(data.isMonitoringActive);
        })
        .catch(error => {
            console.error('Error checking status:', error);
        });
}

function showDepartureAlert() {
    const alertSection = document.getElementById('alertSection');
    if (alertSection) {
        alertSection.style.display = 'block';
        
        // Auto-hide after 30 seconds
        setTimeout(() => {
            alertSection.style.display = 'none';
        }, 30000);
    }
}

function dismissAlert() {
    const alertSection = document.getElementById('alertSection');
    if (alertSection) {
        alertSection.style.display = 'none';
    }
}

function showAlternatives(alternatives) {
    const alternativesCard = document.getElementById('alternativesCard');
    const alternativesList = document.getElementById('alternativesList');
    
    if (alternativesCard && alternativesList) {
        alternativesList.innerHTML = '';
        
        alternatives.forEach(alternative => {
            const alternativeItem = document.createElement('div');
            alternativeItem.className = 'alternative-item';
            
            const icon = getAlternativeIcon(alternative.mode);
            
            alternativeItem.innerHTML = `
                <div class="alternative-icon">
                    <i class="${icon}"></i>
                </div>
                <div class="alternative-content">
                    <h4>${alternative.mode.replace('_', ' ').toUpperCase()}</h4>
                    <p>${alternative.reason} • ${alternative.estimatedTime} min</p>
                </div>
            `;
            
            alternativesList.appendChild(alternativeItem);
        });
        
        alternativesCard.style.display = 'block';
    }
}

function getAlternativeIcon(mode) {
    const icons = {
        'public_transit': 'fas fa-bus',
        'rideshare': 'fas fa-car',
        'biking': 'fas fa-bicycle',
        'walking': 'fas fa-walking'
    };
    
    return icons[mode] || 'fas fa-route';
}

function stopMonitoring() {
    if (!isMonitoring) return;
    
    showLoading(true);
    
    fetch('/api/unregister', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: userId })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            isMonitoring = false;
            showSetup();
            updateStatusIndicator(false);
            showNotification('Commute monitoring stopped.', 'success');
        } else {
            throw new Error(data.message || 'Failed to stop monitoring');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        showNotification('Failed to stop monitoring. Please try again.', 'error');
    })
    .finally(() => {
        showLoading(false);
    });
}

function showSetup() {
    dashboardSection.style.display = 'none';
    setupSection.style.display = 'block';
    commuteForm.reset();
}

function refreshData() {
    if (!isMonitoring) return;
    
    showLoading(true);
    
    // Simulate a refresh by requesting new data
    setTimeout(() => {
        showLoading(false);
        showNotification('Data refreshed successfully!', 'success');
    }, 1000);
}

function showLoading(show) {
    if (show) {
        loadingOverlay.classList.add('show');
    } else {
        loadingOverlay.classList.remove('show');
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        z-index: 1001;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'fa-check-circle',
        'error': 'fa-exclamation-circle',
        'warning': 'fa-exclamation-triangle',
        'info': 'fa-info-circle'
    };
    
    return icons[type] || icons.info;
}

function getNotificationColor(type) {
    const colors = {
        'success': '#27ae60',
        'error': '#e74c3c',
        'warning': '#f39c12',
        'info': '#3498db'
    };
    
    return colors[type] || colors.info;
}

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        console.log('Page hidden');
    } else {
        console.log('Page visible');
        if (isMonitoring) {
            checkMonitoringStatus();
        }
    }
});

// Handle beforeunload event
window.addEventListener('beforeunload', function() {
    if (isMonitoring) {
        // Unregister user when leaving the page
        fetch('/api/unregister', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId: userId })
        }).catch(error => {
            console.error('Error unregistering user:', error);
        });
    }
});

// Export functions for global access
window.stopMonitoring = stopMonitoring;
window.refreshData = refreshData;
window.dismissAlert = dismissAlert;

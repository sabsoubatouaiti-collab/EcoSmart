# 📱 EcoEnergy Pro - Mobile & Multi-Device Access Guide

**Updated**: April 27, 2026

---

## 🚀 Quick Start

The application is now fully configured to work on any device (phone, tablet, PC, laptop).

### Your Computer's IP Address
```
📍 Local access:     http://127.0.0.1:5000
🌐 Network access:   http://192.168.1.26:5000
```

---

## 📱 Accessing from Smartphone (Android/iOS)

### Step 1: Connect to Same Network
Make sure your phone is connected to the **same WiFi network** as your computer.

### Step 2: Open Browser
- **Android**: Chrome, Firefox, or any browser
- **iPhone**: Safari or any browser
- **URL**: `http://192.168.1.26:5000`

### Step 3: Use the App
- The app is fully responsive
- Works perfectly on mobile screens
- All features accessible on phone

---

## 💻 Accessing from Another PC

### Same Network (LAN)
1. Make sure the other PC is on the same WiFi/Ethernet network
2. Open browser and visit: `http://192.168.1.26:5000`
3. The app will load fully

### Different Network (Internet)
To access from outside your network, you'll need:

#### Option A: Port Forwarding (Advanced)
1. Log into your router settings
2. Forward port 5000 to your computer's IP (192.168.1.26)
3. Access via: `http://<your-public-ip>:5000`

#### Option B: Use a Tunnel (Easier)
```bash
# Install ngrok: https://ngrok.com/download
ngrok http 5000
# Your public URL will be displayed
```

---

## ⚙️ Finding Your Computer's IP Address

### Windows
1. Open **Command Prompt** or **PowerShell**
2. Type: `ipconfig`
3. Look for "IPv4 Address" under your network adapter
4. Example: `192.168.1.26`

### Mac/Linux
```bash
ifconfig  # or: ip addr show
```

---

## 🔐 Security Considerations

**For Local Network:**
- ✅ Safe to use on private home/office network
- ✅ All data stays on local machine
- ✅ No external internet exposure

**For Internet Access (If Using Port Forwarding):**
- ⚠️ Consider using HTTPS
- ⚠️ Use strong passwords
- ⚠️ Don't expose on unsecured public networks

---

## 🧪 Testing the Connection

### From Your Computer
```
✅ Local:   http://127.0.0.1:5000
✅ Network: http://192.168.1.26:5000
```

### From Your Phone
1. Open browser
2. Type: `http://192.168.1.26:5000`
3. Press Enter
4. App should load

### Test API Endpoints
```bash
# From another device on network
curl http://192.168.1.26:5000/api/consumption/monthly
```

---

## 📋 Features Available on Mobile

✅ **User Authentication**
- Login/Register
- Session management
- Logout

✅ **Dashboard**
- Monthly consumption charts
- Real-time data
- CO2 emissions calculation

✅ **Analytics**
- Consumption trends
- Points and badges
- Energy-saving advice

✅ **Settings**
- Language selection (FR/EN/AR)
- Dark mode toggle
- User preferences

✅ **IoT Integration**
- Real-time device data
- Smart meter support
- Data logging

---

## 🛠️ Troubleshooting

### Can't Access from Phone?
1. ❓ Check both devices are on **same WiFi**
2. ❓ Try using the **IP address** instead of hostname
3. ❓ Disable **VPN** if enabled on phone
4. ❓ Check **firewall** on computer (allow port 5000)
5. ❓ Restart router and try again

### Connection Timeout?
1. ❓ Computer might be in sleep mode
2. ❓ Firewall blocking port 5000
3. ❓ Wrong IP address - try `http://127.0.0.1:5000` first

### Sessions Not Working?
- Cookies are **HttpOnly** and **SameSite-Lax**
- May need to clear browser cache on mobile
- Try **Incognito/Private Mode**

---

## 📊 Test Credentials

```
Email:    demo@ecoenergy.com
Password: demo123
```

Or register a new account directly.

---

## 🚀 Production Deployment

When ready for production:

```bash
# Set production environment
export FLASK_ENV=production

# Use production server (gunicorn)
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app

# Enable HTTPS with SSL certificate
# Configure proxy (nginx/Apache)
```

---

## 📞 Support

**API Endpoints Available:**
- `/` - Main dashboard
- `/api/auth/login` - User login
- `/api/auth/register` - User registration
- `/api/consumption/monthly` - Monthly data
- `/api/consumption/real_time` - Real-time data
- `/api/iot-data` - IoT device data
- `/api/settings` - User settings

All endpoints work on both localhost and network IP.

---

## ✅ Verification Checklist

- [x] Flask server running on 0.0.0.0:5000
- [x] Accessible from local machine (127.0.0.1)
- [x] Accessible from network (192.168.1.26)
- [x] Mobile responsive interface
- [x] CORS headers configured
- [x] Session cookies working on all devices
- [x] API endpoints tested and working
- [x] Static files (CSS/JS) loading correctly
- [x] Database files in sync across sessions

---

**Status**: ✅ **READY FOR MULTI-DEVICE USE**

Your EcoEnergy Pro application is now fully operational and accessible from any phone or PC on your network!

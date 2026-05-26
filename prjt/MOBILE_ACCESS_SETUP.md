# 📱 Mobile Access Setup Guide

Your server is ready! Here's how to access it from your phone:

## Your Server Details
- **IP Address:** 192.168.1.26
- **Port:** 5000
- **Full URL:** http://192.168.1.26:5000

---

## ⚙️ Step 1: Open Firewall (Admin Required)

The Windows firewall is blocking port 5000. You need to open it:

### Option A: Using Batch File (Easiest)
1. Right-click on **FIREWALL_SETUP.bat**
2. Select **"Run as Administrator"**
3. Click OK when asked
4. The script will enable port 5000

### Option B: Using PowerShell
1. Right-click on **Windows PowerShell**
2. Select **"Run as Administrator"**
3. Copy and run this command:
```powershell
cd C:\Users\Asus\Desktop\prjt
.\FIREWALL_SETUP.ps1
```

### Option C: Manual (if scripts don't work)
1. Search for **"Windows Defender Firewall"** in Windows
2. Click **"Allow an app through firewall"**
3. Click **"Change settings"** (admin password may be needed)
4. Click **"Allow another app..."**
5. Find and select **"Python.exe"** from:
   `C:\Users\Asus\AppData\Local\Programs\Python\Python313\`
6. Click **"Add"** then **"OK"**

---

## ✅ Step 2: Start Flask Server

Make sure the Flask server is running on your computer:
1. Open Terminal in VS Code (or Command Prompt)
2. Navigate to: `C:\Users\Asus\Desktop\prjt`
3. Run: `python app.py`
4. You should see:
   ```
   Running on http://0.0.0.0:5000
   Running on http://192.168.1.26:5000
   ```

---

## 📱 Step 3: Access from Phone

1. Make sure your phone is connected to the **SAME WiFi** as your computer
2. Open your phone's browser (Chrome, Safari, etc.)
3. Go to: **http://192.168.1.26:5000**
4. You should see the **EcoEnergy Pro** login page!

---

## 🔧 Troubleshooting

### "Connection refused" or "Can't reach server"
- ❌ Server not running? → Start Python app on computer
- ❌ Wrong WiFi? → Confirm phone is on same WiFi network
- ❌ Wrong IP? → Use exactly: 192.168.1.26:5000
- ❌ Firewall still blocking? → Run FIREWALL_SETUP.bat again as Admin

### "Connection timeout"
- Check Windows Defender Firewall is open
- Try accessing from another device on same WiFi
- Restart the Flask server

### Still not working?
1. Verify server IP: Open Command Prompt and run `ipconfig`
2. Find "Wireless LAN adapter Wi-Fi" → "IPv4 Address"
3. Use that IP in your phone browser

---

## 🎉 Success!
Once you can access the app from your phone, you can:
- ✓ Login with your account
- ✓ View energy consumption from any device
- ✓ Use all features on mobile
- ✓ Access from any device on your WiFi

Enjoy your EcoEnergy Pro dashboard! 🌿⚡

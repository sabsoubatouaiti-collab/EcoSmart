# 🏆 EcoEnergy Pro - Competition Quick Start

## 📱 3 Ways to Access Your App

### 1. **Local** (Same Computer)
```
http://127.0.0.1:5000
```

### 2. **WiFi** (Same Network)
```
http://192.168.1.26:5000
```
Open `FIREWALL_SETUP.bat` first (run as admin)

### 3. **PUBLIC** (Anywhere - BEST FOR COMPETITION!) 🌍
```
Double-click: COMPETITION_MODE.bat
```

---

## 🚀 FOR YOUR COMPETITION TOMORROW

### Step 1: Install pyngrok
```bash
pip install pyngrok
```

### Step 2: Start Competition Mode
**Windows:** Double-click `COMPETITION_MODE.bat`
**PowerShell:** Run `COMPETITION_MODE.ps1`

### Step 3: Share the PUBLIC URL
Your app will display:
```
✅ PUBLIC URL: https://xxxx-xx-xxx-xxx.ngrok.io
```
**Copy this URL and give it to your judges!** 🎯

---

## 📊 What You Get

| Access Type | URL | Range | Uses |
|---|---|---|---|
| **Local** | http://127.0.0.1:5000 | Same PC | Testing |
| **WiFi** | http://192.168.1.26:5000 | Home/Office | Demos |
| **PUBLIC** | https://xxxx.ngrok.io | Worldwide | **COMPETITION** ✅ |

---

## ⚠️ Important

- **PUBLIC URLs are TEMPORARY** - they work only while the app is running
- Each time you start, you get a **NEW URL**
- Keep the script running while judges access the app
- Share the URL just before your presentation!

---

## 🔧 If Something Breaks

**"Connection refused"**
- Make sure `COMPETITION_MODE.bat` is running
- Wait 5 seconds for ngrok to initialize

**"pyngrok not found"**
- Run: `pip install pyngrok`
- Then try `COMPETITION_MODE.bat` again

**"No output after running script"**
- Scroll up in the terminal - the URL is there!
- Look for: `PUBLIC URL: https://`

---

## 💡 Pro Tips

1. **Test before competition** - run COMPETITION_MODE.bat tonight
2. **Keep terminal open** - judges need the app running
3. **Have backup** - note local WiFi URL as backup: `192.168.1.26:5000`
4. **Test with phone first** - make sure everything works
5. **Show judges the URL** - don't share the terminal, just the link!

---

**Good luck tomorrow! 🎉**

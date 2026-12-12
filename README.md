# 🌬️ AirAware — Live AI Air Quality Co-Pilot

**AirAware** is a smart real-time air quality monitoring, root-cause attribution, and predictive health forecasting web application built to help people understand, monitor, and act on local air pollution levels.

## ✨ Key Features
- **Live Global Telemetry & GPS Detection:** Search any city worldwide or detect your live GPS location with zero API keys required (powered by Open-Meteo).
- **Human-Friendly Health Translation:** Converts raw $PM_{2.5}$ readings into daily **cigarette equivalents** so anyone can immediately grasp physical exposure risk.
- **Root-Cause Attribution Engine:** Analyzes live chemical ratios ($NO_2$, $PM_{10}$, $PM_{2.5}$, $O_3$, $SO_2$) to diagnose *why* the air is polluted (Vehicular Traffic, Construction Dust, Photochemical Smog, Industrial Plumes, or Stagnant Smoke).
- **Personalized Health Co-Pilot:** Dynamically adapts mask, exercise, ventilation, and air purifier advice across 4 user personas (*General Public*, *Asthma / Sensitive*, *Outdoor Athlete*, *Children & Elderly*).
- **24h & 48h Predictive Forecast + Best Outdoor Window:** Automatically highlights the cleanest 2-hour window of the day and simulates inhaled particulate doses based on activity level.

## 🚀 Quick Start (Run Locally)

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

## 🌐 One-Click Deploy
1. Push this repository to **GitHub**.
2. Import the repository on **[Vercel](https://vercel.com)** or **[Netlify](https://netlify.com)** — it auto-detects Vite and deploys in 30 seconds!

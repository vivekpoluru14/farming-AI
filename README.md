# 🌱 FarmTwin AI – Agricultural Decision Simulator

**An AI-Powered Agricultural Decision Intelligence Platform**

FarmTwin AI is an intelligent agricultural decision-support platform designed to help farmers make informed farming decisions through AI-powered recommendations, agricultural simulations, predictive insights, and risk assessment.

The platform combines AI assistance with agricultural decision simulation to help farmers understand potential crop outcomes, estimate profitability, evaluate agricultural risks, and explore alternative farming strategies.

## 🚀 Key Features

- **AI-Powered Farm Advisor:** Get intelligent, context-aware agricultural guidance using Google's Gemini AI.
- **Crop Recommendations:** Support for crop selection and agricultural decision-making.
- **What-If Forecasting:** Explore alternative farming scenarios and understand potential outcomes.
- **Profit Estimation:** Evaluate expected agricultural costs, revenue, and profitability.
- **Risk Assessment:** Understand potential farming risks and their contributing factors.
- **Adaptive Recovery:** Explore mid-season recovery strategies when farming conditions change.
- **Strategy Optimization:** Compare alternative agricultural strategies.
- **Multilingual Support:** Farmer assistance in English, Telugu, Hindi, and Tamil.
- **Voice Interaction:** Speech-to-text and text-to-speech capabilities for voice-based assistance.
- **Fallback AI Assistance:** Provides locally generated agricultural guidance when remote Gemini models are unavailable.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Backend | Node.js, Express.js |
| AI Integration | Google Gemini API |
| Data Visualization | Recharts |
| Animations | Motion |
| Icons | Lucide React |
| Markdown Rendering | React Markdown |

## 🏗️ Project Architecture

The application follows a frontend-backend architecture.

1. **Frontend:** React and TypeScript provide the user interface and farmer interaction experience.
2. **Backend:** Express.js manages API requests and application services.
3. **AI Engine:** Google Gemini API generates agricultural recommendations and conversational responses.
4. **Voice Processing:** Gemini-powered speech transcription and speech generation support voice interaction.
5. **Decision Intelligence:** Agricultural simulation results provide context for recommendations, profit estimation, and risk analysis.

## 📂 Project Structure

```text
FarmTwin-AI/
│
├── src/                    # Frontend application
│   ├── components/         # Reusable UI components
│   ├── ...
│
├── server.ts               # Express backend and AI endpoints
├── index.html              # Application entry HTML
├── package.json            # Dependencies and scripts
├── bun.lock                # Dependency lock file
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
├── metadata.json           # Application metadata
├── .env.example            # Environment variable template
├── .gitignore              # Git ignored files
└── README.md               # Project documentation
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js
- npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/FarmTwin-AI.git
```

### 2. Navigate to the project directory

```bash
cd FarmTwin-AI
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root and configure your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never upload your actual API key to GitHub.

### 5. Start the development server

```bash
npm run dev
```

The application server runs on:

```text
http://localhost:3000
```

### 6. Build the application

```bash
npm run build
```

### 7. Start the production server

```bash
npm start
```

## 🔐 Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | API key for Google Gemini AI integration |
| `APP_URL` | Application hosting URL (if required by the deployment environment) |

## 🌍 Supported Languages

- English
- Telugu (తెలుగు)
- Hindi (हिन्दी)
- Tamil (தமிழ்)

## 🎯 Project Objective

The primary objective of FarmTwin AI is to make agricultural decision-making more accessible, intelligent, and data-driven.

By combining AI-powered assistance with agricultural simulation, the platform aims to help farmers explore farming scenarios, understand potential risks, estimate profitability, and make more informed agricultural decisions.

## 🔮 Future Scope

- Integration with real-time weather and rainfall data.
- Live market price and crop demand analysis.
- Soil health monitoring through IoT sensors.
- Satellite-based crop monitoring.
- Advanced predictive models for yield estimation.
- Personalized farming recommendations.

## 👨‍💻 Contributors

Developed as an AI-powered agricultural technology project.

## 📄 License

This project is currently available for educational and research purposes. Add an appropriate open-source license before permitting reuse or redistribution.

---

**FarmTwin AI – Smarter Decisions, Better Farming, Sustainable Future.** 🌱

# 🎤 AI Pronunciation Tutor

An interactive 3D pronunciation training application with AI-powered speech assessment and real-time avatar lip-sync.

!

## ✨ Features

### 🎭 **Dual Avatar System**
- **2 Interactive 3D Avatars** with unique personalities
  - **Prof. Dr. Ayşe Yılmaz** - English Pronunciation Tutor
  - **Dr. Ahmet Demir** - Language Coach
- Real-time lip-sync with Azure TTS viseme data
- Smooth blendshape animations (mouthOpen, mouthSmile)
- Dynamic avatar switching

### 🗣️ **AI-Powered Speech Features**
- **Azure Text-to-Speech** - Natural-sounding voice synthesis
- **Pronunciation Assessment** - Real-time scoring (0-100)
  - Accuracy Score
  - Fluency Score
  - Completeness Score
  - Overall Pronunciation Score
- **Word-by-Word Analysis** - Identify mispronunciations
- **Phoneme-Level Feedback** - Advanced pronunciation coaching

### 📝 **Flexible Practice Modes**
- **Pre-built Lessons** - 8 common English phrases
- **Custom Text Input** - Type and practice any sentence
- **Conversation History** - Navigate through past sessions
- **Progress Tracking** - See your improvement over time

### 🎨 **Modern UI/UX**
- Dark mode interface with smooth animations
- Responsive design (desktop & tablet)
- Interactive 3D controls (zoom, rotate)
- Real-time visual feedback

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Azure Cognitive Services** account (Free tier works!)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/pronunciation-tutor.git
   cd pronunciation-tutor
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Azure credentials**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_AZURE_SPEECH_KEY=your_subscription_key_here
   VITE_AZURE_SPEECH_REGION=your_region_here
   ```

   **Get your Azure credentials:**
   - Go to [Azure Portal](https://portal.azure.com)
   - Create a **Speech Service** resource
   - Copy the **Key** and **Region** from the resource page

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   ```
   http://localhost:5173
   ```

---

## 📖 Usage Guide

### 🎯 **Basic Workflow**

1. **Select an Avatar**
   - Click on an avatar card to switch between tutors
   - Active avatar is highlighted in blue

2. **Listen to the Sentence**
   - Click **"🔊 Listen to Avatar"**
   - Watch the avatar's mouth move in sync with speech

3. **Practice Your Pronunciation**
   - Click **"🎙️ Record My Voice"**
   - Speak clearly into your microphone
   - Wait for assessment results

4. **Review Your Score**
   - Check overall pronunciation score (0-100)
   - Review word-by-word accuracy
   - Identify specific areas for improvement

### 🎨 **Advanced Features**

#### Custom Text Practice
```
1. Type any sentence in the text input box
2. Press Enter or click "🔊 Speak"
3. The avatar will pronounce your custom text
4. Practice and get pronunciation scores
```

#### Conversation History
```
- All spoken sentences are saved automatically
- Use ◄ Back / Forward ► buttons to navigate
- Review and retry previous exercises
```

#### Lesson Navigation
```
- Use Previous / Next buttons for pre-built lessons
- 8 lessons covering common English phrases
- Progress through lessons sequentially
```

---

## 🏗️ Project Structure

```
pronunciation-tutor/
├── public/
│   └── models/              # 3D avatar files (optional)
├── src/
│   ├── components/
│   │   └── Avatar.jsx       # 3D avatar with lip-sync
│   ├── hooks/
│   │   ├── useAzureTTS.js   # Text-to-speech with visemes
│   │   └── usePronunciationAssessment.js  # Speech recognition & scoring
│   ├── App.jsx              # Main application
│   ├── style.css            # Dark mode styling
│   └── main.jsx             # React entry point
├── .env                     # Azure credentials (not in repo)
├── package.json
├── vite.config.js
└── README.md
```

---

## 🔧 Technical Details

### **Tech Stack**

| Technology | Purpose | Version |
|------------|---------|---------|
| **React** | UI Framework | 18.3.1 |
| **Vite** | Build Tool | 5.0.11 |
| **React Three Fiber** | 3D Rendering | 8.15.12 |
| **@react-three/drei** | 3D Helpers | 9.92.7 |
| **Three.js** | 3D Graphics | 0.160.0 |
| **Azure Speech SDK** | AI Speech Services | 1.34.1 |

### **Key Concepts**

#### **Lip-Sync Animation**
```javascript
// Azure sends viseme events with timing
synthesizer.visemeReceived = (s, e) => {
  const visemeId = e.visemeId;        // 0-21
  const timestamp = e.audioOffset;     // milliseconds
  
  // Map to blendshape names
  const blendshape = visemeToBlendshape[visemeId];
  
  // Apply to 3D avatar
  mesh.morphTargetInfluences[index] = weight;
};
```

#### **Audio Synchronization**
```javascript
// Match visemes to audio playback time
const currentTime = audioElement.currentTime * 1000;

// Find matching viseme
for (let viseme of visemes) {
  if (currentTime >= viseme.audioOffset) {
    applyViseme(viseme);
  }
}
```

#### **Pronunciation Scoring**
```javascript
// Azure Pronunciation Assessment
const config = new PronunciationAssessmentConfig(
  referenceText,                    // Expected text
  GradingSystem.HundredMark,        // 0-100 scoring
  Granularity.Phoneme,              // Detail level
  true                              // Enable miscue detection
);

// Get detailed results
const result = PronunciationAssessmentResult.fromResult(e.result);
console.log(result.accuracyScore);   // 0-100
console.log(result.fluencyScore);    // 0-100
console.log(result.pronunciationScore); // Overall
```

---

## 🎨 Customization

### **Add New Avatars**

1. **Get a Ready Player Me avatar:**
   ```
   https://readyplayer.me/
   ```

2. **Update `avatarProfiles` in App.jsx:**
   ```javascript
   const avatarProfiles = [
     {
       id: 1,
       name: 'Your Avatar Name',
       title: 'Your Title',
       avatar: 'https://models.readyplayer.me/YOUR_AVATAR_ID.glb'
     }
   ];
   ```

### **Add Custom Lessons**

```javascript
const lessons = [
  'Your custom sentence 1',
  'Your custom sentence 2',
  'Your custom sentence 3',
  // Add more...
];
```

### **Change Voice**

In `useAzureTTS.js`:
```javascript
speechConfig.speechSynthesisVoiceName = 'en-US-GuyNeural';  // Male
// Other options:
// 'en-US-AriaNeural'    - Female, expressive
// 'en-GB-SoniaNeural'   - British female
// 'en-AU-NatashaNeural' - Australian female
```

### **Customize Theme**

Edit `src/style.css`:
```css
body {
  background: linear-gradient(135deg, #1e1e2e 0%, #2d2d44 100%);
  /* Change colors as needed */
}
```

---

## 🐛 Troubleshooting

### **No Lip-Sync Movement**

**Problem:** Avatar's mouth doesn't move during speech

**Solutions:**
1. Check browser console for errors
2. Verify avatar has `mouthOpen` and `mouthSmile` blendshapes
3. Ensure Azure TTS is returning viseme data
4. Try a different Ready Player Me avatar

### **Microphone Not Working**

**Problem:** "No speech detected" or low scores

**Solutions:**
1. **Grant microphone permissions** in browser
2. **Check microphone settings:**
   - Windows: Settings → Privacy → Microphone
   - Mac: System Preferences → Security → Microphone
3. **Test microphone** in another app first
4. **Speak louder and closer** to the microphone
5. **Use Chrome or Edge** (best compatibility)

### **Azure Credentials Error**

**Problem:** `❌ Azure Speech credentials not found`

**Solutions:**
1. Verify `.env` file exists in root directory
2. Check key names: `VITE_AZURE_SPEECH_KEY` and `VITE_AZURE_SPEECH_REGION`
3. Restart dev server after adding `.env`
4. Verify credentials are correct in Azure Portal

### **Low Pronunciation Scores**

**Solutions:**
1. **Speak clearly and slowly**
2. **Eliminate background noise**
3. **Use a good quality microphone**
4. **Practice the reference text first**
5. **Ensure correct language (en-US)**

---

## 📦 Deployment

### **Vercel (Recommended)**

1. **Install Vercel CLI:**
   ```bash
   npm install -g vercel
   ```

2. **Deploy:**
   ```bash
   vercel
   ```

3. **Add environment variables:**
   - Go to Vercel Dashboard → Your Project → Settings
   - Add `VITE_AZURE_SPEECH_KEY` and `VITE_AZURE_SPEECH_REGION`

### **Netlify**

1. **Push to GitHub**
2. **Connect to Netlify:**
   - New site from Git → Select repository
3. **Configure:**
   - Build command: `npm run build`
   - Publish directory: `dist`
4. **Add environment variables** in Site Settings

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork the repository**
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit your changes:**
   ```bash
   git commit -m 'Add amazing feature'
   ```
4. **Push to the branch:**
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open a Pull Request**

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Azure Cognitive Services** - AI speech technology
- **Ready Player Me** - 3D avatar platform
- **React Three Fiber** - 3D rendering in React
- **Three.js** - 3D graphics library

---

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/pronunciation-tutor/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/pronunciation-tutor/discussions)
- **Email:** your.email@example.com

---

## 🌟 Features Roadmap

- [ ] **Mobile Support** - Touch controls & responsive design
- [ ] **Progress Dashboard** - Track improvement over time
- [ ] **Leaderboards** - Compare scores with others
- [ ] **More Avatars** - Additional tutor personalities
- [ ] **Advanced Lessons** - Categorized by difficulty
- [ ] **Speech Analytics** - Detailed pronunciation reports
- [ ] **Multi-language Support** - Spanish, French, etc.
- [ ] **Offline Mode** - Practice without internet

---

## 💡 Tips for Best Results

1. ✅ **Use a quiet environment**
2. ✅ **Speak at normal conversational volume**
3. ✅ **Pronounce clearly but naturally**
4. ✅ **Practice difficult words multiple times**
5. ✅ **Use headphones to avoid echo**
6. ✅ **Stay 6-12 inches from microphone**
7. ✅ **Review word-level feedback carefully**

---

**Built with ❤️ using React, Three.js, and Azure AI**

*Happy Learning! 🎓*
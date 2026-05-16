# EcoSnap AI 🌍♻️

An AI-powered smart waste detection application that helps users identify waste items, learn proper disposal methods, and earn eco points while contributing to a greener planet!

## 🚀 Features

- **AI-Powered Waste Detection**: Upload an image and let TensorFlow.js identify the waste item
- **Smart Classification**: Automatically categorizes waste into Plastic, Paper, Glass, Metal, Organic, and E-Waste
- **Proper Disposal Guidance**: Get detailed instructions on which bin to use and how to properly dispose of items
- **Eco Points System**: Earn points for every item properly identified and disposed
- **Beautiful UI**: Modern, responsive design with gradient backgrounds and smooth animations
- **Real-time Detection**: Instant results with confidence scores
- **Sustainability Tips**: Learn environmental facts with every interaction

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **AI/ML**: TensorFlow.js + COCO-SSD (object detection)
- **Deployment**: Vercel

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- A modern web browser

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/ecosnap-ai.git
cd ecosnap-ai
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Locally
```bash
npm run dev
```

The application will start on `http://localhost:5173/`

## 📦 Project Structure

```
ecosnap-ai/
├── src/
│   ├── App.jsx          # Main application component with waste detection logic
│   ├── main.jsx         # React DOM entry point
│   └── index.css        # Tailwind CSS imports and custom styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind CSS configuration
├── postcss.config.js    # PostCSS configuration
├── package.json         # Dependencies and scripts
└── README.md            # This file
```

## 🎯 How to Use

1. **Upload an Image**: Click the upload area or drag-and-drop a waste item image
2. **AI Detection**: The app analyzes the image using COCO-SSD object detection
3. **Get Results**: See the detected item, category, recyclability status, and proper bin
4. **Disposal Instructions**: Follow the detailed instructions for proper waste management
5. **Earn Points**: Accumulate eco points with each successful detection

## 🗑️ Supported Waste Categories

### Plastic Waste
- Bottles, cups, plastic bags, straws

### Paper Waste
- Papers, newspapers, cardboard, books

### Glass Waste
- Glass bottles, jars, containers

### Metal Waste
- Cans, forks, spoons, aluminum items

### Organic/Compostable
- Fruits (bananas, apples, oranges), leaves

### E-Waste
- Batteries, cell phones, keyboards, electronics

## 🌐 Deployment on Vercel

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Initial commit: EcoSnap AI"
git push origin main
```

### Step 2: Create Vercel Account
1. Go to [vercel.com](https://vercel.com)
2. Sign up with your GitHub account

### Step 3: Import Project
1. Click "New Project"
2. Select your GitHub repository
3. Click "Import"

### Step 4: Configure & Deploy
1. Vercel auto-detects Vite configuration
2. Click "Deploy"
3. Your site will be live in minutes!

### Vercel Environment Variables (if needed)
The app works without environment variables, but you can add them in Vercel project settings if extending functionality.

## 🤖 How AI Detection Works

The app uses:
- **COCO-SSD Model**: A pre-trained object detection model that can identify 90+ object categories
- **TensorFlow.js**: Runs the model directly in the browser (no server needed)
- **Custom Mapping**: Maps detected objects to waste classifications with disposal instructions

## 🎨 Customization

### Add More Waste Types
Edit the `WASTE_DATABASE` object in `src/App.jsx`:
```javascript
const WASTE_DATABASE = {
  'item-name': {
    category: 'Category Name',
    recyclable: 'Yes/No/Special',
    bin: '🟢 Green Bin',
    instruction: 'Detailed disposal instruction...',
    eco: '+XX Eco Points',
    color: 'from-green-100 to-green-50'
  },
  // Add more items...
}
```

### Customize Colors
Modify Tailwind colors in `tailwind.config.js`:
```javascript
colors: {
  eco: {
    // Your custom colors
  }
}
```

## 📱 Responsive Design

- **Desktop**: Full 2-column layout with all features
- **Tablet**: Optimized grid layout
- **Mobile**: Single column, touch-friendly interface

## ⚡ Performance Tips

- App loads COCO-SSD model on startup (~50MB cached)
- Detection happens client-side (no API calls needed)
- Images are processed locally for privacy
- Optimized with lazy loading and code splitting

## 🔒 Privacy & Security

- **No Server Uploads**: Images are analyzed locally in your browser
- **No Data Collection**: We don't store or transmit your images
- **Browser-Based**: All processing happens on your device

## 🐛 Troubleshooting

### Model Fails to Load
- Clear browser cache
- Ensure internet connection for first load
- Try a different browser

### Detection Not Working
- Try with a clearer image
- Ensure good lighting
- Use images with single/clear waste items

### Performance Issues
- Reduce image file size
- Clear browser cache
- Close other tabs

## 📚 Resources

- [TensorFlow.js Docs](https://js.tensorflow.org/)
- [COCO-SSD GitHub](https://github.com/tensorflow/tfjs-models/tree/master/coco-ssd)
- [React Documentation](https://react.dev)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [Vite Documentation](https://vitejs.dev)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 🌱 Environmental Impact

By using EcoSnap AI, you're:
- Learning proper waste management
- Reducing contamination in recycling streams
- Contributing to a circular economy
- Educating others about sustainability
- Making measurable environmental impact

## 💡 Future Enhancements

- [ ] User accounts and leaderboards
- [ ] Community challenges
- [ ] Integration with local recycling centers
- [ ] Barcode scanning for products
- [ ] Mobile app version
- [ ] Offline mode support
- [ ] Real-time statistics dashboard

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Visit our community forum

---

**Made with ♻️ for a greener planet**

Start detecting waste and earn eco points today! 🌍

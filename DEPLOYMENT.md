## 🌐 DEPLOYMENT GUIDE

This guide will walk you through deploying EcoSnap AI to Vercel (completely free!).

---

## ✅ Prerequisites

- GitHub account
- Vercel account (free at [vercel.com](https://vercel.com))
- Project pushed to GitHub

---

## 📋 Step-by-Step Deployment

### Step 1: Prepare Your Repository

```bash
# Navigate to project directory
cd /workspaces/idunno

# Make sure everything is committed
git add .
git commit -m "EcoSnap AI - Ready for deployment"
git push origin main
```

### Step 2: Create Vercel Account

1. Visit [vercel.com](https://vercel.com)
2. Click "Sign Up"
3. Choose "Continue with GitHub"
4. Authorize Vercel to access your GitHub account

### Step 3: Import Project to Vercel

1. Go to Vercel Dashboard
2. Click "New Project"
3. Click "Import Git Repository"
4. Find your `ecosnap-ai` or `idunno` repository
5. Click "Import"

### Step 4: Configure Build Settings

Vercel should auto-detect these settings:

```
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

**You don't need to change anything!** Vercel handles it automatically.

### Step 5: Deploy

1. Click "Deploy"
2. Wait for build to complete (usually 2-3 minutes)
3. See the success message
4. Your URL will be shown (e.g., `https://ecosnap-ai.vercel.app`)

### Step 6: Done! 🎉

Your app is now live! Share the URL with friends and family.

---

## 🔄 Redeploying After Changes

Any time you push to GitHub, Vercel automatically redeploys:

```bash
# Make changes to your code
# Commit and push
git add .
git commit -m "Your changes"
git push origin main

# Vercel automatically detects this and redeployes!
# Check the Vercel dashboard to see the build progress
```

---

## 🌍 Custom Domain (Optional)

Want your own domain instead of vercel.app?

### Via Vercel (Free)
1. Go to Vercel Dashboard → Project Settings
2. Click "Domains"
3. Add your custom domain
4. Point your domain registrar to Vercel nameservers

### Via Domain Registrar (Paid)
1. Buy domain from any registrar (GoDaddy, Namecheap, etc.)
2. In Vercel: Settings → Domains
3. Add custom domain
4. Get CNAME records from Vercel
5. Add CNAME records to your registrar

---

## 📊 Monitor Your Deployment

### Check Build Status
- Go to Vercel Dashboard
- Click on your project
- View deployments tab
- See logs for any issues

### View Analytics
- Click "Analytics"
- See page views, visitors, performance

### Environment Variables (if needed)
1. Go to Project Settings
2. Click "Environment Variables"
3. Add any needed variables
4. Redeploy

---

## 🚨 Troubleshooting Deployments

### Build Failed
- Check the build logs in Vercel dashboard
- Make sure all dependencies are in `package.json`
- Verify `npm run build` works locally first

### Site shows 404
- Check that `index.html` is in root directory
- Verify `npm run build` creates `dist` folder
- Clear browser cache and hard refresh

### Slow Performance
- Check Vercel Analytics
- Images should be optimized
- TensorFlow.js model caches after first load

### Model not loading on live site
- Check browser console for errors
- Ensure TensorFlow.js can load from CDN
- Try different browser
- Clear cache

---

## 📈 Performance Tips

### Optimize for Production

```bash
# Build creates optimized bundle
npm run build

# Check bundle size
npx webpack-bundle-analyzer dist

# Results show in browser at localhost:8888
```

### Reduce Model Size (Advanced)
The COCO-SSD model is ~50MB and caches in browser. After first visit, it loads instantly.

To use a smaller model, edit `src/App.jsx`:
```javascript
// Current: COCO-SSD (comprehensive but larger)
const loadedModel = await cocoSsd.load()

// Alternative: Use smaller TensorFlow model if needed
```

---

## 🔐 Security & Privacy

✅ **All data stays on user's browser**
- Images never uploaded to servers
- Processing happens locally
- No analytics on user data
- GDPR/Privacy compliant out of the box

### Optional: Add Privacy Policy

Create `public/privacy-policy.md`:
```markdown
# Privacy Policy

EcoSnap AI processes all images locally in your browser.
No data is collected or stored on our servers.
No cookies are used except for essential site functionality.
```

---

## 💰 Cost Breakdown

| Item | Cost |
|------|------|
| Vercel hosting | **FREE** |
| Domain (optional) | $10-15/year |
| TensorFlow.js | **FREE** |
| Total | **FREE** (or $10-15 with custom domain) |

Vercel free tier includes:
- Unlimited deployments
- Automatic HTTPS
- CDN worldwide
- Serverless functions (if needed)
- Up to 6 projects

---

## 🎯 What to Do Next

1. **Test locally** (`npm run dev`)
2. **Commit & push to GitHub**
3. **Create Vercel account**
4. **Import repository**
5. **Click Deploy**
6. **Share your live URL!**

---

## 📞 Need Help?

**Vercel Support**: [vercel.com/support](https://vercel.com/support)
**Vite Docs**: [vitejs.dev](https://vitejs.dev)
**React Docs**: [react.dev](https://react.dev)
**GitHub Pages**: Alternative free hosting option

---

## 🎓 Learning Resources

- [Vercel Docs](https://vercel.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)
- [TensorFlow.js Guide](https://js.tensorflow.org/guide/setup)
- [React Tutorial](https://react.dev/learn)

---

**You're all set! Deploy your app and help save the planet! 🌍♻️**

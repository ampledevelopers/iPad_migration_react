# iCare Ample - Image Upload App

A React + Capacitor app for uploading images to AWS S3 via iCare API. Works seamlessly in the browser and as a native app on iPad and Android devices with full camera and gallery support.

## 📱 Features

- **Simple Login** — Name, email, phone, and place
- **Image Upload** — Upload up to 10 images per session
- **Camera Support** — Capture photos directly from device camera
- **Gallery Access** — Choose existing photos from device gallery
- **Cross-Platform** — Works on web browsers, iPad, and Android
- **S3 Storage** — Images uploaded to AWS S3 bucket with organized folder structure
- **Session Persistence** — View uploaded images even after page refresh

## 🛠️ Tech Stack

- **React 19** — UI framework
- **TypeScript** — Type safety
- **Vite** — Build tool and dev server
- **Capacitor 8** — Native iOS and Android wrapper
- **iCare API** — S3 upload endpoint

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **macOS** (required for iOS development)
- **Xcode** 14+ (for iPad builds)
- **Android Studio** (for Android builds)
- **Java JDK** 11+ (for Android builds)

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd ample
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
VITE_CRM2_BASE=https://api.icareservice.co.in
VITE_CRM3_BASE=http://napi.icareservice.co.in
VITE_USER_ID=7
VITE_API_KEY=OkK8oSD2@krCD7=gN2DZ
```

### 3. Run Development Server

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## 📱 Building for Devices

### iPad (iOS)

#### First Time Setup

```bash
# Add iOS platform
npx cap add ios

# Build and open Xcode
npm run cap:ios
```

#### In Xcode

1. **Select your iPad:**
   - Connect iPad via USB
   - Trust computer on iPad when prompted
   - Select your iPad from device dropdown

2. **Configure Signing:**
   - Select `App` project in left sidebar
   - Go to "Signing & Capabilities" tab
   - Check "Automatically manage signing"
   - Select your Apple ID team

3. **Trust Developer on iPad (first time):**
   - Settings → General → VPN & Device Management
   - Tap your Apple ID → Trust

4. **Run:**
   - Click Play ▶️ button or press `Cmd + R`

#### Wireless Deployment

After first USB connection:
1. Xcode → Window → Devices and Simulators
2. Select your iPad
3. Check "Connect via network"
4. Disconnect USB cable
5. Build wirelessly from Xcode

#### Rebuild After Changes

```bash
npm run cap:ios
```

### Android

#### First Time Setup

```bash
# Add Android platform
npx cap add android

# Build and open Android Studio
npm run build
npx cap sync android
npx cap open android
```

#### In Android Studio

1. **Wait for Gradle sync** to complete

2. **Select device:**
   - **Emulator:** Click device dropdown → Device Manager → Create/Start emulator
   - **Real device:** 
     - Enable Developer Options (Settings → About → tap Build Number 7 times)
     - Enable USB Debugging (Settings → Developer Options)
     - Connect via USB
     - Allow USB debugging popup

3. **Run:**
   - Click Play ▶️ button
   - App installs on device

#### Rebuild After Changes

```bash
npm run build
npx cap sync android
# Then press Play in Android Studio
```

## 🌐 Web Deployment

### Build for Production

```bash
npm run build
```

Output goes to `dist/` folder.

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm install -g netlify-cli
netlify deploy --prod
```

## 📂 Project Structure

```
ample/
├── src/
│   ├── api/
│   │   ├── client.ts          # Base API client & proxy config
│   │   └── images.ts           # Image upload logic
│   ├── components/
│   │   └── FormField.tsx       # Reusable form input
│   ├── context/
│   │   └── AppContext.tsx      # Global state management
│   ├── pages/
│   │   ├── LoginPage.tsx       # User login form
│   │   └── ImagesPage.tsx      # Image upload & gallery
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── App.tsx                 # Main app component & routing
│   ├── App.css                 # Global styles
│   └── main.tsx                # App entry point
├── ios/                        # iOS native project (generated)
├── android/                    # Android native project (generated)
├── public/                     # Static assets
├── .env                        # Environment variables (not committed)
├── .env.example                # Environment template
├── capacitor.config.ts         # Capacitor configuration
├── vite.config.ts              # Vite configuration
└── package.json                # Dependencies and scripts
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run cap:sync` | Build and sync to native platforms |
| `npm run cap:ios` | Build, sync, and open Xcode |

## 🔌 API Integration

### Upload Endpoint

**Endpoint:** `POST https://api.icareservice.co.in/api/cdata/upload_to_s3`

**Method:** Multipart FormData

**Parameters:**

| Key | Type | Description |
|-----|------|-------------|
| `X_API_KEY` | string | API authentication key |
| `user_id` | string | User identifier |
| `bucketName` | string | S3 bucket name (`icare-raf`) |
| `fileName` | string | Generated filename |
| `folder` | string | S3 folder path (`YYYY/MM/DD/email`) |
| `file` | File | Binary image file |

**Response:**

```json
{
  "status": 1,
  "message": "Upload successful",
  "url": "https://s3.amazonaws.com/icare-raf/..."
}
```

### Image Storage Structure

Images are stored in S3 with the following folder structure:

```
icare-raf/
└── YYYY/
    └── MM/
        └── DD/
            └── user_email/
                ├── IMG_user_email_1234567890_0.jpg
                ├── IMG_user_email_1234567890_1.jpg
                └── ...
```

## 🎨 User Flow

1. **Login Page** (`/login`)
   - User enters name, email, phone, and place
   - Data stored in localStorage
   - Redirects to `/images`

2. **Images Page** (`/images`)
   - Two upload options:
     - 📁 Choose from Gallery — Select existing photos
     - 📷 Capture Photo — Take new photo with camera
   - Progress feedback during upload
   - Gallery shows all uploaded images from current session
   - Maximum 10 images per session

3. **Sign Out**
   - Clears user data and uploaded images
   - Returns to login page

## 🔐 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_CRM2_BASE` | Primary API base URL | `https://api.icareservice.co.in` |
| `VITE_CRM3_BASE` | Secondary API base URL | `http://napi.icareservice.co.in` |
| `VITE_USER_ID` | Default user ID for API | `7` |
| `VITE_API_KEY` | iCare API authentication key | `OkK8oSD2@krCD7=gN2DZ` |

## 🐛 Troubleshooting

### CORS Issues in Browser

The dev server uses a Vite proxy to avoid CORS errors. Make sure you're accessing the app via `http://localhost:5173`, not opening `index.html` directly.

### Camera Not Working on iOS Simulator

iOS simulators don't have camera access. The app will fall back to file picker. Test on a real iPad device for full camera functionality.

### Build Fails on Android

```bash
cd android
./gradlew clean
cd ..
npx cap sync android
```

### iOS Build Certificate Issues

Make sure your Apple ID is added in Xcode:
- Xcode → Settings → Accounts → Add Apple ID
- Select your team in Signing & Capabilities

### Images Not Uploading

1. Check `.env` file has correct `VITE_API_KEY`
2. Verify network connection
3. Check browser console for error messages
4. Ensure API endpoint is accessible

## 📦 Dependencies

### Core
- `react` ^19.2.6
- `react-dom` ^19.2.6
- `react-router-dom` ^7.18.0

### Capacitor
- `@capacitor/core` ^8.4.1
- `@capacitor/cli` ^8.4.1
- `@capacitor/ios` ^8.4.1
- `@capacitor/android` ^8.4.1
- `@capacitor/camera` ^8.2.0
- `@capacitor/app` ^8.1.0
- `@capacitor/filesystem` ^8.1.2
- `@capacitor/haptics` ^8.0.2
- `@capacitor/keyboard` ^8.0.5
- `@capacitor/status-bar` ^8.0.2

### Build Tools
- `vite` ^8.0.12
- `typescript` ~6.0.2
- `@vitejs/plugin-react` ^6.0.1

## 📝 Code Style

- **TypeScript** for type safety
- **Functional components** with hooks
- **Context API** for state management
- **CSS** for styling (no framework)
- **ESLint** for code linting

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test on web, iOS, and Android
4. Submit a pull request

## 📄 License

Proprietary - iCare Service

## 👥 Authors

- **Development Team** - iCare Service

## 🆘 Support

For issues or questions, contact the iCare development team.

---

**Last Updated:** June 2026

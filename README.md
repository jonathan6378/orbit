# ○ Orbit — Live Photo Widget Social App

> "Be on their homescreen."

A premium, emotional social app where friends, couples, and groups send live photos that appear directly on each other's homescreen widgets. Built for Indian Android users first, designed for global Gen-Z.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development
npx expo start

# Run on Android
npx expo run:android

# Run on iOS
npx expo run:ios
```

## 📁 Project Structure

```
orbit/
├── src/
│   ├── screens/          # All app screens
│   │   ├── auth/         # Login, Phone OTP
│   │   ├── onboarding/   # Cinematic intro flow
│   │   ├── home/         # Widget feed
│   │   ├── camera/       # Custom camera + effects
│   │   ├── friends/      # Friend management
│   │   ├── themes/       # Widget style marketplace
│   │   ├── profile/      # User profile + settings
│   │   └── payments/     # Premium paywall
│   ├── components/
│   │   ├── ui/           # Design system components
│   │   ├── camera/       # Camera-specific components
│   │   ├── widgets/      # Widget preview components
│   │   └── shared/       # Cross-screen shared components
│   ├── navigation/       # React Navigation setup
│   ├── services/         # Firebase, Cloudinary, Razorpay, AI
│   ├── stores/           # Zustand state management
│   ├── hooks/            # Custom React hooks
│   ├── theme/            # Design tokens, colors, typography
│   ├── types/            # TypeScript type definitions
│   ├── constants/        # App constants, configs
│   └── utils/            # Utility functions
├── android/              # Native Android widget code
├── ios/                  # Native iOS WidgetKit code
├── functions/            # Firebase Cloud Functions
├── admin/                # Next.js admin dashboard
├── firestore.rules       # Firestore security rules
└── database.rules.json   # Realtime DB security rules
```

## 🎨 Design System

### Colors
- **Primary:** Warm white (#FAFAF8), Soft black (#1A1715), Muted gray
- **Accent:** Blush pink, Muted lavender, Pale blue, Soft peach
- **Dark mode:** Beautiful dark theme with warm undertones

### Typography
- Font: Inter
- Large editorial headings, tiny subtle secondary text
- Negative letter-spacing for premium feel

### Motion
- React Native Reanimated for 60fps animations
- Smooth spring-based transitions
- Haptic feedback on interactions
- No cheap bounces — cinematic, organic motion

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native + Expo + TypeScript |
| Auth | Firebase Auth (Google, Apple, Phone OTP) |
| Database | Firestore + Realtime Database |
| Functions | Firebase Cloud Functions |
| Images | Cloudinary (CDN, compression, AI transforms) |
| Payments | Razorpay (UPI, cards, wallets, netbanking) |
| State | Zustand |
| Animations | Reanimated + Moti + Gesture Handler |
| AI | Gemini API (filters, captions, stickers) |
| Admin | Next.js |

## 📱 Features

### Core
- [x] Homescreen widget with real-time photo updates
- [x] Beautiful custom camera with effects
- [x] Friend system with streaks
- [x] Couple mode + Best friend mode
- [x] Private groups
- [x] AI photo filters (cartoon, anime, sketch, ghibli, etc.)
- [x] Push notifications with emotional copy
- [x] Premium subscription via Razorpay

### Widget Styles
1. Minimal Square (free)
2. Polaroid (free)
3. Couples (premium)
4. Circular (free)
5. Glass (premium)
6. Retro Film (premium)
7. Black Minimal (free)
8. Pinterest Moodboard (premium)

### AI Features
- AI cartoon/anime/sketch filters
- Auto-generated captions
- AI compliments
- Smart daily prompts
- AI sticker generation
- Photo enhancement

## 💳 Monetization

| Plan | Price | Features |
|------|-------|----------|
| Premium Monthly | ₹149/mo | All widgets, AI filters, no ads |
| Couple Pack | ₹249/mo | Everything + couple exclusives |
| Annual | ₹999/yr | Everything + 44% savings |

Payment via Razorpay: UPI, Cards, Wallets, Netbanking

## 🔥 Virality Mechanics

- Friend codes for invites
- Screenshot-friendly widgets
- Social share templates
- Friendship streaks (don't break the streak!)
- Badges and milestones
- Seasonal themes
- TikTok-friendly share format

## ⚙️ Environment Setup

1. Copy `.env.example` to `.env`
2. Fill in Firebase, Cloudinary, Razorpay, and AI API keys
3. Add `google-services.json` to `android/app/`
4. Add `GoogleService-Info.plist` to `ios/`

## 🚀 Deployment

### Android (Play Store)
```bash
# Build production APK/AAB
eas build --platform android --profile production

# Submit to Play Store
eas submit --platform android
```

### iOS (App Store)
```bash
# Build production IPA
eas build --platform ios --profile production

# Submit to App Store
eas submit --platform ios
```

### Cloud Functions
```bash
cd functions
npm run build
firebase deploy --only functions
```

### Admin Dashboard
```bash
cd admin
npm run build
# Deploy to Vercel or Firebase Hosting
```

## 📊 Firebase Schema

### Collections
- `users` — User profiles, settings, friend codes
- `friendships` — Friend connections, streaks, types
- `groups` — Private friend groups
- `widget_content` — Photos, doodles, stickers sent
- `subscriptions` — Premium subscription records
- `reports` — User reports for moderation

### Realtime Database
- `widgets/{userId}/latest` — Latest widget content for instant updates

## 🛡️ Security
- Firebase security rules enforce authentication
- Users can only read/write their own data
- Friend-based access control for widget content
- Cloud Functions handle sensitive operations
- API keys secured via environment variables
- Rate limiting on Cloud Functions

## 📈 Growth Strategy

1. **Launch:** Invite-only with waitlist (FOMO)
2. **Viral loop:** Friend codes → Streaks → Share screenshots
3. **Content:** TikTok/Reels marketing showing widget aesthetics
4. **Retention:** Daily prompts, streaks, emotional notifications
5. **Monetization:** Premium widgets + AI features paywall
6. **Expansion:** College campus ambassador program in India

## 🗺️ MVP Roadmap

### Phase 1 (Week 1-2) — Core
- Auth + Onboarding
- Camera + Photo send
- Basic widget (Android)
- Friend system

### Phase 2 (Week 3-4) — Polish
- All widget styles
- AI filters
- Streaks
- Push notifications
- Premium paywall

### Phase 3 (Week 5-6) — Growth
- iOS widgets
- Viral sharing features
- Admin dashboard
- Play Store launch

### Phase 4 (Month 2+) — Scale
- Groups
- GIF support
- Doodle drawing
- Sticker packs
- Performance optimization
- Global expansion

---

Built with 💕 by the Orbit team.

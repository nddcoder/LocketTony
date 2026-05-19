# AI Course Landing Platform

Complete AI course platform with landing page, authentication, payment integration, and admin dashboard.

## 🌟 Features

- ✅ **Premium Landing Page** - Video background hero, sticky header, 3-tier pricing, accordion FAQ
- ✅ **Firebase Authentication** - Google sign-in + email/password with Vietnamese validation
- ✅ **Admin Dashboard** - Revenue stats, order management, search & filter
- ✅ **Payment Integration** - VietQR + SePay webhook with auto-verification
- ✅ **VIP Access Control** - Role-based access for premium content
- ✅ **Email Notifications** - Auto-send to admin & customer on payment success
- ✅ **SEO Optimized** - React Helmet with Open Graph tags
- ✅ **Responsive Design** - Luxurious dark blue theme, glassmorphism effects

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## 🌐 Deployment

### 1. Web Frontend (Vercel)
Dự án đã có sẵn file `vercel.json` để bạn có thể deploy lên Vercel chỉ với 1 click:
- Kết nối GitHub repository với Vercel.
- Vercel sẽ tự động nhận diện React app và deploy.
- **Lưu ý**: Config `vercel.json` đảm bảo các route như `/lessons`, `/admin` hoạt động bình thường khi refresh trang.

### 2. Backend Logic (Firebase Functions)
Các hàm xử lý Webhook và Email cần được deploy lên Firebase:
```bash
cd functions
firebase deploy --only functions
```
**Quan trọng**: Sau khi deploy Functions, bạn sẽ nhận được một địa chỉ URL (ví dụ: `https://us-central1-project-id.cloudfunctions.net/sepayWebhook`). Hãy dùng URL này để cấu hình Webhook trong Dashboard của SePay.

## 📋 Configuration

### 1. Firebase Setup
Detailed step-by-step guide: [Firebase Setup Guide](file:///C:/Users/Admin/.gemini/antigravity/brain/ea2780b5-4c04-487a-aa96-fad4d86500b7/firebase-setup.md)

Edit `src/config/firebase.js` with your Firebase credentials:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  // ...
};
```

### 2. SePay Payment
Edit `src/utils/vietqr.js`:
```javascript
export const sepayConfig = {
  accountNo: 'YOUR_ACCOUNT_NUMBER',
  accountName: 'YOUR_NAME',
  webhookSecret: 'YOUR_SECRET'
};
```

### 3. Email Service
Edit `src/services/emailService.js` with EmailJS credentials.

### 4. Add Hero Video
Place video file at `public/hero-video.mp4`

## 📦 Firebase Functions

```bash
cd functions
npm install

# Deploy webhook
firebase deploy --only functions

# Set webhook secret
firebase functions:config:set sepay.webhook_secret="YOUR_SECRET"
```

## 📂 Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── services/      # Firebase & API services
├── config/        # Configuration files
├── utils/         # Utilities
└── content/       # Vietnamese copywriting

functions/
└── index.js       # SePay webhook handler
```

## 🎨 Tech Stack

- **Frontend**: React 18, React Router DOM, Tailwind CSS
- **Backend**: Firebase (Auth, Firestore, Cloud Functions)
- **Payment**: VietQR, SePay
- **Email**: EmailJS
- **SEO**: React Helmet Async
- **UI**: Lucide React icons, React Hot Toast

## 📝 Key Pages

- `/` - Landing page with video hero
- `/register` - Registration with validation
- `/login` - Login (email or Google)
- `/lessons` - VIP-only course content
- `/payment/:code` - QR code payment page
- `/admin` - Admin dashboard

## 🔐 User Roles

- `free` - Basic access
- `basic` - Cơ Bản package (499k/month)
- `pro` - Pro package (1,299k/month)
- `vip` - VIP package (2,999k/month) - Full access

## 💳 Payment Flow

1. User selects package → Order created with unique code
2. QR code displayed with VietQR API
3. User scans & pays via banking app
4. SePay sends webhook to Cloud Function
5. Function verifies signature → updates order → upgrades user role
6. Emails sent to admin & customer
7. User redirected to lessons

## 📧 Email Templates

Create these templates in EmailJS:
- `admin_payment_template` - New payment notification
- `customer_confirmation_template` - Payment confirmation

## 🧪 Testing

See [walkthrough.md](file:///C:/Users/Admin/.gemini/antigravity/brain/ea2780b5-4c04-487a-aa96-fad4d86500b7/walkthrough.md) for detailed testing procedures.

## 📖 Documentation

- [Implementation Plan](file:///C:/Users/Admin/.gemini/antigravity/brain/ea2780b5-4c04-487a-aa96-fad4d86500b7/implementation_plan.md)
- [Project Walkthrough](file:///C:/Users/Admin/.gemini/antigravity/brain/ea2780b5-4c04-487a-aa96-fad4d86500b7/walkthrough.md)
- [Task Checklist](file:///C:/Users/Admin/.gemini/antigravity/brain/ea2780b5-4c04-487a-aa96-fad4d86500b7/task.md)

## 🎯 Next Steps

1. Configure Firebase credentials
2. Setup SePay account & webhook
3. Add hero video file
4. Deploy Cloud Functions
5. Test payment flow
6. Launch! 🚀

## 📞 Support

Email: support@aimastery.com

---

**Built with ❤️ for Vietnamese AI learners**

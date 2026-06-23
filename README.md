# iCare Ample

React + Capacitor app for iCare customer token flow, OTP verification, and Google Drive image upload. Works in the browser and as a native iPad app.

## Flow

1. **Employee sign-in** — `auth/ilogin` sends OTP, `auth/verify_otp` completes login and stores session (`user_id`, `X_API_KEY`, branch code).
2. **Customer form** — phone, location, token type, customer details, reservation ID.
3. **Customer OTP** — `notification/smsotp` sends OTP to the customer phone.
4. **Token generation** — service (`token_type=1`) or delivery (`token_type=2`) token APIs.
5. **Images** — upload up to 10 images to S3/Drive and view uploaded images.

## Development

```bash
npm install
npm run dev
```

Web dev uses a Vite proxy to avoid CORS issues with the iCare APIs.

## Build for iPad (macOS required)

```bash
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```

In Xcode:

- Set deployment target to iOS 15+ (supports iPadOS 18.x / future 26.x).
- Add camera/photo usage descriptions in `Info.plist`:
  - `NSCameraUsageDescription`
  - `NSPhotoLibraryUsageDescription`
- Run on iPad simulator or device.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start web dev server |
| `npm run build` | Production build |
| `npm run cap:sync` | Build and sync to Capacitor |
| `npm run cap:ios` | Build, sync, open Xcode |

## API endpoints used

| Step | Endpoint |
|------|----------|
| Employee login | `POST http://napi.icareservice.co.in/auth/ilogin` |
| Verify employee OTP | `POST http://napi.icareservice.co.in/auth/verify_otp` |
| Customer OTP | `POST https://api.icareservice.co.in/notification/smsotp` |
| Service token | `POST https://api.icareservice.co.in/customer/token/generate_token` |
| Delivery token | `POST http://napi.icareservice.co.in/token/generate_token` |
| Image upload | `POST https://api.icareservice.co.in/tickets/AWSS3_upload/uploadFileToS3_v1` |
| Drive registration | `POST https://api.icareservice.co.in/api/tickets/gdrive_image` |

## Notes

- Employee login is required because image upload APIs need `user_id` and `X_API_KEY` from the verified session.
- Customer OTP verification follows the legacy iCare pattern (compare entered OTP with the value returned by `smsotp`).
- On native iPad, use the Camera/Gallery button; on web, use the file picker.

# RentEase (MERN)
## Run
1. `cd server && cp .env.example .env` (set MONGO_URI, JWT_SECRET, Cloudinary keys) then `npm i && npm run dev`
2. `cd client && npm i && npm run dev` → http://localhost:5173 (Vite proxies /api to :5000)

To add sample equipment to a local MongoDB database, run `cd server && npm run seed` once. This adds four demo listings and a demo owner; running it again will not duplicate the listings.

## Notes
- Overlap rule: Pending + Approved bookings block dates (inclusive); checked on request and again on approval.
- Online payments use Razorpay Checkout in INR. Add test-mode `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` to `server/.env`; keep all secrets on the server. Set Razorpay to auto-capture payments and configure its `order.paid` webhook to `https://<your-api-host>/api/payments/razorpay-webhook` with the same webhook secret. Renters pay the rental total after owner approval; the security deposit remains separately displayed and is not charged by this integration.
- Booking and payment emails use Resend. Add `RESEND_API_KEY` and a verified sender in `EMAIL_FROM` to `server/.env`; without these settings, email notifications are skipped (password reset links are logged locally outside production).
- Checkout signatures and webhook signatures are verified by the server; payment status and amount are confirmed before the booking is marked paid. Owners can mark a booking returned only after payment; refunds are not handled in-app.
- Owners mark approved, paid bookings "Returned" (Completed), which unlocks the renter's review.
- Uses `bcryptjs` (pure-JS bcrypt, no native build).

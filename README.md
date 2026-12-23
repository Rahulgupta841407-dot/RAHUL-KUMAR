# Yogi Pay — Online UPI Payment App (Demo Project)

Yogi Pay is a responsive, PhonePe-inspired online payment web application built with HTML, CSS (Tailwind CSS), and JavaScript. It simulates everyday UPI payment features inside the browser for academic or portfolio project submission.

> **Important Note:** This is a frontend simulation using sample balances and browser `localStorage`. It does **not** connect to real bank accounts, NPCI/UPI servers, or real money.

## Project Structure

```
yogi_pay_project/
├── index.html                 # Main UI layout (linked to styles.css & app.js)
├── styles.css                 # Custom CSS animations, shadows & scrollbar styles
├── app.js                     # Full JavaScript state, UPI PIN, payments & rendering logic
├── yogi_pay_single_file.html  # Complete all-in-one backup HTML file
└── README.md                  # Instructions to run and submit the project
```

## How to Run Locally

1. Extract `yogi_pay_project.zip` into a folder.
2. Double-click **`index.html`** (or **`yogi_pay_single_file.html`**) to open it in Chrome, Edge, Firefox, or any modern browser.
3. Alternatively, open the folder in **VS Code** and run it with the **Live Server** extension.
4. *(Note: Internet is needed to load Tailwind CSS, Lucide icons, Inter font, and confetti from CDN.)*

## Default Demo Credentials

- **Demo UPI ID:** `yogi@yogipay`
- **Default Demo UPI PIN:** `1234` (can be changed inside the **Profile** tab)

## Included Features

- **Transfer Money:** To Mobile Number, To Bank / UPI ID, To Self Account, and Check Bank Balance (with 4-digit UPI PIN verification).
- **Yogi Pay Wallet:** View balance and top up directly from linked bank accounts.
- **Recharge & Pay Bills:** Mobile Recharge (with plans), Electricity, DTH, FASTag, Credit Card, Broadband/Wi-Fi, LPG Cylinder, and Water Bill.
- **Scan & Pay QR / My QR:** Animated QR scanner simulator with sample merchant QRs and a shareable `yogi@yogipay` QR code.
- **Rewards & Cashback:** Interactive scratch cards that credit cashback straight into Yogi Wallet, plus copyable offer coupons.
- **Stores & Digital Gold:** Filterable merchant list and a 24K Digital Gold buy simulator.
- **History / Passbook:** Searchable, filterable transaction ledger with detailed receipts and one-click repeat payments.
- **Profile & Settings:** Link new demo bank accounts, switch primary bank, change UPI PIN, toggle payment chime sound, and reset demo data.

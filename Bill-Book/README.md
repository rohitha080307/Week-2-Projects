# Bill Book – Smart Billing App

A simple, responsive billing and shop management application built using HTML, CSS and JavaScript.

## Features

- Create and save customer bills
- Add and manage products
- Automatic subtotal, discount and tax calculations
- View bill history
- Shop profile management
- UPI QR code generation
- Share bills as images
- Share bill details through WhatsApp
- LocalStorage data persistence
- Progressive Web App (PWA) support
- Offline access to the main application interface

## Technologies Used

- HTML5
- CSS3
- JavaScript
- LocalStorage
- QRCode.js
- html2canvas
- Service Workers
- Web App Manifest

## Project Structure

```text
Bill-Book/
├── index.html
├── style.css
├── script.js
├── manifest.json
├── service-worker.js
├── icon-192.png
└── icon-512.png
```

## How to Run

1. Clone or download this repository.
2. Open the project in Visual Studio Code.
3. Install the Live Server extension.
4. Right-click `index.html`.
5. Select **Open with Live Server**.

## Data Storage

The application uses browser LocalStorage to save products, bills and shop details on the current device and browser.

## Important Note

The UPI QR code prepares payment details for a compatible UPI app. The application does not process or verify payments.

## Future Improvements

- Cloud database integration
- User authentication
- Automatic bill numbering
- Advanced sales reports
- PDF invoice export

---

**Developed as a web development project.**
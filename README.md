# AstroBharat Chatbot — API & Widget System

This repository contains the backend query layer, Express API server, database seeding utilities, and the front-end chat widget for the **AstroBharat Chatbot**.

---

## 📂 Project Structure

```
AstroBharat Chat Bot/
├── ChatBot Query Json Data/   # Source dataset files (JSON)
│   ├── courses.json
│   ├── crash_courses.json
│   ├── discounts.json
│   ├── faqs.json
│   ├── institute_info.json
│   ├── mentors.json
│   ├── menu_config.json
│   ├── stairs.json
│   └── tier_defaults.json
├── atlas-credentials.env      # Database connection credentials
├── db.js                      # MongoDB connection configuration using Mongoose
├── models.js                  # Mongoose Schemas (loose configuration for JSON matching)
├── queries.js                 # Chatbot action controllers (resolves queries from DB)
├── seed-db.js                 # Database seeding utility to import JSON datasets
├── server.js                  # Express API server hosting the chatbot endpoints
├── chatbot_widjet.js          # Widget JS script (source development file)
├── chatbot-widget.js          # Main widget script (copied & linked to HTML)
├── chatbot-demo.html          # Interactive client-side chatbot widget demo
└── test.html                  # Endpoint verification and testing UI
```

---

## 🛠️ Features & Tasks Completed

### 1. Database Configuration & Seeding
* Connected Mongoose to MongoDB Atlas using credentials stored in `atlas-credentials.env`.
* Developed a dynamic database-seeding utility (`seed-db.js`) that automatically drops existing collections and seeds them cleanly from raw JSON data files.

### 2. Express Backend API
* Created an Express API server (`server.js`) listening on port `4000`.
* Exposed endpoints for menu configurations, courses, crash courses, stairs, mentors, FAQs, and institute details.
* Handled CORS policies natively to allow cross-origin requests from front-end websites.

### 3. Dynamic Query Resolver
* Programmed lookup logic in `queries.js` to dynamically fetch related data for FAQs:
  * **Certification**: Fetches and embeds accreditation authorities (Skill India, ISO, IAF) directly into the answer card.
  * **Why Choose Us**: Merges stats (students, countries), platform details, placement status, and accreditations into a structured summary.
  * **Contact & Facilities**: Pulls address, email, phone numbers, and post-course facilities dynamically.
  * **Stairs & Popular Courses**: Seamlessly maps FAQ requests directly to lists of courses or spiritual stairs.

### 4. Interactive Chatbot Widget
* Developed a premium button-driven chatbot widget (`chatbot-widget.js`).
* **Bubble Toggle Fix**: Prevented immediate closing of the chat window by stopping click propagation on the bubble.
* **Event Delegation & History**: Utilized serialized `data-btn` attributes on DOM nodes to ensure the **"← Back"** navigation button works perfectly without wiping out event handlers.

---

## 🚀 Getting Started

### 1. Install Dependencies
Make sure you have Node.js installed, then install the required npm packages:
```bash
npm install
```

### 2. Seed the Database
Ensure your MongoDB Atlas credentials are set in `atlas-credentials.env`, then run the seed script:
```bash
npm run seed
```

### 3. Start the Server
Start the Express server process:
```bash
node server.js
```
The server will boot and log:
`AstroBharat API listening on http://localhost:4000`

### 4. Run the Client Demo
Open the demo file in your default web browser to test the widget:
* **Mac**: `open chatbot-demo.html`
* **Windows/Linux**: Double-click `chatbot-demo.html` or open it inside your browser.

---

## 📡 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/menu/:nodeId` | Fetch buttons for a menu tree step (e.g. `root`, `price_category`) |
| **GET** | `/api/course/:subjectKey/:tier` | Retrieve course details for a subject and tier (diploma, master, etc.) |
| **GET** | `/api/course/:subjectKey` | Compare pricing and modules across all tiers for a subject |
| **GET** | `/api/crash-courses` | List all available crash courses |
| **GET** | `/api/stairs` | Retrieve all 6 spiritual stairs |
| **GET** | `/api/faq/:faqKey` | Fetch static or dynamically-resolved FAQ answers |
| **GET** | `/api/mentors` | Retrieve the list of mentors (optional filter: `?subject=Tarot`) |
| **GET** | `/api/institute` | Fetch complete institute info (about, stats, accreditation) |
| **GET** | `/api/discounts` | Fetch combo discount bundle rules |

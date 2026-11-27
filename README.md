# Food Rescue Connect (CEP Project)

A full-stack web platform connecting **Food Donors** (restaurants, caterers, individuals), **NGOs**, and **Volunteer Riders** to rescue surplus food in real time and deliver it safely to communities in need.

**Live Application:** [https://foodrescueconnect.duckdns.org](https://foodrescueconnect.duckdns.org)

---

## Key Features

- **Role-Based Dashboards:** Dedicated interfaces for Donors, NGOs, Volunteers, and Admins (`JWT` authentication).
- **Interactive Geolocation & Maps (`Leaflet`):**
  - Donors pin exact pickup locations on an interactive map (with GPS auto-detect).
  - NGOs register a fixed drop-off address & coordinates, and can choose between their **Registered Permanent Location** or a **Custom Delivery Location** when claiming a donation.
  - Volunteers see live pickup & drop-off pins and get one-click **Google Maps** turn-by-turn routes (`Volunteer → Donor → NGO`).
- **OTP-Verified Chain of Custody:** 4-digit pickup and drop-off OTP verification ensures food reaches the intended NGO.
- **Real-Time Audio & Browser Notifications:** Web Audio API synthesized chime + browser push notifications across all roles.
- **Multi-Language Support & Dark Mode:** Integrated Google Translate widget and responsive dark/light theme.

---

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, React-Leaflet, Lucide Icons, Axios
- **Backend:** Python, Flask, Flask-SQLAlchemy, Flask-JWT-Extended, Gunicorn
- **Database:** SQLite (Production & Local)
- **Deployment:** AWS EC2 (Ubuntu), Nginx reverse proxy, Let's Encrypt SSL

---

## Project Structure

```text
CEP project/
├── backend/          # Flask REST API, SQLAlchemy models, migration scripts
└── frontend/         # React + Vite SPA, Tailwind UI, Leaflet maps
```

---

## Local Setup

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate      # On Linux/Mac: source venv/bin/activate
pip install flask flask-sqlalchemy flask-jwt-extended flask-cors
cp .env.example .env
python create_tables.py
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

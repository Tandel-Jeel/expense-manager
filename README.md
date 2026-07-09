# Expense Management System

A fully responsive, premium expense tracking web application built with vanilla HTML5, CSS3, and JavaScript (ES6). All data is stored in Local Storage — no backend required for the frontend phase.

## Features

- **Authentication** — Login, Sign Up, Forgot Password, Logout
- **Dashboard** — Balance, Income, Expense, Savings cards
- **Expense CRUD** — Add, edit, delete expenses with category, payment method, date, notes
- **Income CRUD** — Add, edit, delete income entries
- **Filters** — By period (today/week/month/year/custom), category, payment method, amount sort, text search
- **Charts** — Pie chart (category distribution), Bar chart (monthly), Line chart (income vs expense) — all rendered with native Canvas API
- **Reports** — Daily, weekly, monthly, yearly transaction reports
- **Dark Mode** — Toggle theme with persistent preference
- **Responsive** — Desktop, tablet, and mobile layouts
- **Animations** — Smooth CSS transitions, card hover effects, glassmorphism design

## Project Structure

```
expense-manager/
├── index.html              # Landing / redirect page
├── login.html              # Login page
├── signup.html             # Sign up page
├── forgot-password.html    # Forgot password page
├── dashboard.html          # Main dashboard (all features)
├── css/
│   ├── style.css           # Global styles, variables, shared form styles
│   ├── login.css           # Login page layout
│   ├── signup.css          # Signup page layout
│   ├── dashboard.css       # Dashboard, sidebar, tables, modals, charts
│   └── responsive.css      # All media queries
├── js/
│   ├── storage.js          # Local Storage wrapper API
│   ├── validation.js       # Form validators (email, password, etc.)
│   ├── auth.js             # Login, signup, forgot, logout, session
│   ├── theme.js            # Dark mode toggle & persistence
│   ├── expense.js          # Expense CRUD (data layer)
│   ├── income.js           # Income CRUD (data layer)
│   ├── chart.js            # Canvas-based pie, bar, line charts
│   ├── filters.js          # Date range, category, sort, search
│   └── dashboard.js        # Main controller, UI bindings, modals
├── assets/
│   ├── images/
│   ├── icons/
│   └── fonts/
└── README.md
```

## How to Run

1. Clone or download the project.
2. Serve the `expense-manager/` folder with any HTTP server:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve expense-manager
```

3. Open `http://localhost:8000` in your browser.

## Color Palette

| Role       | Color  |
|------------|--------|
| Primary    | #4F46E5 |
| Secondary  | #6366F1 |
| Success    | #22C55E |
| Danger     | #EF4444 |
| Warning    | #F59E0B |
| Background | #F8FAFC |
| Text       | #1E293B |

## Tech Stack

- HTML5
- CSS3 (Flexbox, Grid, CSS Variables, Animations)
- Vanilla JavaScript (ES6+, Modules, Canvas API)
- Local Storage (persistence)
- Google Fonts (Poppins)
- Font Awesome 6 (icons)

# SpendWise – Personal Expense Tracker

SpendWise is a full-stack MERN application that helps users manage their personal income and expenses. Users can securely register, log in, record transactions, and view financial summaries through an interactive dashboard.

## Features

### 1. User Authentication
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected API routes.
- Persistent login using local storage.
- User-specific transaction access.
- Sign-out functionality.
- Show/hide password option.

### 2. Transaction Management
- Add income and expense transactions.
- Edit existing transactions.
- Delete transactions.
- Enter transaction title, amount, date, and optional notes.
- Assign categories to transactions.
- Validate transaction details before saving.

### 3. Dashboard
- View total balance, income, and expenses.
- Switch between monthly and all-time summaries.
- Automatically update financial totals when transactions change.

### 4. Charts and Expense Breakdown
- Six-month income versus expense chart.
- Category-wise expense breakdown.
- Visual representation of spending by category.

### 5. Transaction Filters
- Filter by income or expenses.
- Filter by category.
- Filter by month.
- View all-time transactions.
- Sort transactions by date.

### 6. User Interface
- Modern, light-themed interface.
- Separate login and registration pages.
- Responsive dashboard layout.
- Add and edit transaction modal.
- Loading indicators and empty states.
- Error messages and success notifications.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Node.js | Backend runtime |
| Express.js | Backend API |
| MongoDB Atlas | Database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Recharts | Data visualization |
| CSS | Styling |
| Git and GitHub | Version control |

## Project Structure

```text
expense-tracker/
├── client/                 # React frontend
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
├── server/                 # Node.js and Express backend
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── server.js
├── postman/                # API testing resources, if included
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or MongoDB connection string
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd expense-tracker
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:5000`.

### 3. Set up the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |
| GET | `/api/health` | Check server status |
| GET | `/api/transactions` | Retrieve transactions |
| POST | `/api/transactions` | Create a transaction |
| PUT | `/api/transactions/:id` | Update a transaction |
| DELETE | `/api/transactions/:id` | Delete a transaction |

Transaction endpoints require authentication.

## Screenshots

Project screenshots will be added here.

## AI-Assisted Development

Code0 was used during development to assist with selected coding and debugging tasks. The generated suggestions were reviewed, tested, and adjusted before being incorporated into the project.

Specific Code0 activities and independent verification details are documented below.

**Code0 Development Activities**

_To be completed with the actual tasks performed using Code0._

## Future Improvements
- Monthly budgets and spending limits.
- CSV or PDF transaction export.
- Recurring transactions.
- Spending alerts.

## Author

Developed as a MERN Stack technical assessment project.
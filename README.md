# SpendWise – Personal Expense Tracker

SpendWise is a full-stack MERN application for tracking personal income and expenses. Users can create an account, record transactions, and view their balance, monthly trends, and spending patterns through an interactive dashboard.

**Problem it solves:** Many people, especially students, struggle to understand where their money goes. SpendWise provides each user with a private transaction ledger and a dashboard to understand their income and spending patterns.

**Demo:** Not deployed. Follow the setup instructions below to run the application locally.

## Screenshots

### Sign In
![Sign In](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Transactions
![Transactions](screenshots/transactions.png)

### Filters
![Filters](screenshots/filters.png)

## Features

### Accounts
- Register and sign in using name, email, and password.
- Passwords are hashed using bcryptjs.
- Authentication uses JWT tokens that expire after 7 days.
- Each user can access and manage only their own transactions.
- Login sessions persist across page reloads.
- Invalid or expired tokens cause the user to be signed out.

### Transactions
- Add, edit, and delete income and expense transactions.
- Transaction fields include title, amount, type, category, date, and optional note.
- Separate category lists for income and expenses.
- Confirmation before deleting a transaction.

### Dashboard
- Displays balance, total income, and total expenses.
- Supports monthly and all-time views.
- Bar chart showing income and expenses over the last six months.
- Category-wise expense breakdown, sorted by spending amount.

### Filtering
- Filter transactions by month, category, and transaction type.
- View all transactions, expenses only, or income only.
- Transactions are sorted by date, newest first.

### Other Features
- Client-side and server-side validation.
- Error messages and success notifications.
- Loading placeholders and empty states.
- Error banner with retry functionality.
- Responsive interface.
- Amounts displayed in Indian Rupees (INR).

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Recharts, CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Development Tools | Git, GitHub, Postman, nodemon, oxlint |

## Architecture

```text
┌──────────────────────┐       JSON over HTTP       ┌────────────────────────┐
│    React Client      │                            │     Express Server     │
│                      │   Authorization: Bearer    │                        │
│    AuthContext       │ ─────────────────────────► │    /api/auth/*         │
│    services/api.js   │                            │    /api/transactions/* │
│    App (Dashboard)   │ ◄───────────────────────── │    Authentication     │
│                      │                            │    Middleware          │
└──────────────────────┘                            │    Controllers        │
                                                    │    Mongoose Models    │
                                                    └───────────┬────────────┘
                                                                │
                                                                ▼
                                                    ┌────────────────────────┐
                                                    │      MongoDB Atlas     │
                                                    │                        │
                                                    │      Users             │
                                                    │      Transactions      │
                                                    └────────────────────────┘
```

### How a Request Works

1. The React application sends API requests through `services/api.js`.
2. The API service attaches the JWT token stored in local storage.
3. Authentication middleware verifies the token for protected transaction routes.
4. The server uses the authenticated user's ID to restrict access to their transactions.
5. Mongoose communicates with MongoDB Atlas to retrieve or modify data.
6. Errors are handled by the error middleware and returned with appropriate HTTP status codes.

### Data Models

**User**

| Field | Description |
|---|---|
| name | Required |
| email | Required, unique, and stored in lowercase |
| password | Required, minimum 6 characters, stored as a bcrypt hash |

**Transaction**

| Field | Description |
|---|---|
| user | Required reference to the User model |
| title | Required, minimum 2 characters |
| amount | Required, minimum 0.01 |
| type | Required: `income` or `expense` |
| category | Required |
| date | Required, defaults to the current date |
| note | Optional, maximum 200 characters |

## Project Structure

```text
SpendWise/
├── client/
│   └── src/
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── AuthPage.jsx
│       │   └── auth.css
│       ├── services/
│       │   └── api.js
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── Root.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── authController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Transaction.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── transactionRoutes.js
│   ├── .env.example
│   └── server.js
├── postman/
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── transactions.png
│   └── filters.png
├── .gitignore
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account and connection string

### 1. Clone the Repository

```bash
git clone https://github.com/jashwanthxD/SpendWise.git
cd SpendWise
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

The `.env.example` file contains the required environment variable names. Do not upload your actual `.env` file to GitHub.

### 3. Configure the Frontend

Open another terminal from the project root:

```bash
cd client
npm install
```

The frontend uses `http://localhost:5000/api` as its default API address.

To use another backend address, create a `.env` file inside `client`:

```env
VITE_API_URL=https://your-api-host/api
```

## Running the Application

Run the backend and frontend in separate terminals.

### Terminal 1: Backend

```bash
cd server
npm run dev
```

The server should connect to MongoDB and start on port 5000.

Check the health endpoint:

```text
http://localhost:5000/api/health
```

### Terminal 2: Frontend

```bash
cd client
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

Register an account and start adding transactions.

### Production Build

To create a production build of the frontend:

```bash
cd client
npm run build
```

## API Reference

Base URL:

```text
http://localhost:5000/api
```

All transaction routes require an authentication token in the request header:

```text
Authorization: Bearer <token>
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check server status |
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/transactions` | Get the authenticated user's transactions |
| POST | `/transactions` | Create a transaction |
| PUT | `/transactions/:id` | Update a transaction |
| DELETE | `/transactions/:id` | Delete a transaction |
| GET | `/transactions/summary` | Get income, expenses, balance, and category totals |
| GET | `/transactions/monthly` | Get monthly income and expense totals |

The transaction list endpoint supports optional query parameters:

- `category` – filter by category.
- `month` – filter by month using `YYYY-MM` format.

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Validation error or invalid ID |
| 401 | Authentication failed or token missing |
| 404 | Resource or route not found |
| 500 | Internal server error |

**Dashboard implementation note:** The dashboard currently calculates its totals and charts in the browser using the authenticated user's fetched transactions. The `summary` and `monthly` aggregation endpoints are also implemented and were tested separately through Postman, but the dashboard does not currently call those endpoints.

## Testing

Testing was performed manually using Postman and the browser.

### API Testing (Postman)

- [x] Create, read, update, and delete transactions.
- [x] Register and log in.
- [x] Transaction routes reject requests without an authentication token.
- [x] Negative transaction amounts are rejected.
- [x] Missing title and category are rejected.
- [x] Invalid transaction IDs return a 400 response.
- [x] Category and month filtering.
- [x] Summary and monthly aggregation endpoints.

### Application Testing (Browser)

- [x] Register and log in.
- [x] Add, edit, and delete transactions.
- [x] Dashboard updates after transaction changes.
- [x] Month, category, and type filters.
- [x] Form validation.

## AI Development Experience (Code0)

Code0, a VS Code extension, was used as an AI development assistant to review and understand different parts of the SpendWise application. The activities below involved code analysis and explanations. Code0 did not directly modify project files during these tasks.

### 1. JWT Authentication Review

- **Task:** Asked Code0 to explain the JWT authentication flow.
- **What it helped with:** Explained registration, bcrypt password hashing, login verification, token generation, local storage, and protected API routes.
- **What I verified myself:** Examined the authentication controller, AuthContext, API service, and authentication middleware.
- **Outcome:** Improved understanding of how authentication works across the frontend and backend.

### 2. Transaction API and Validation Review

- **Task:** Asked Code0 to review the transaction CRUD APIs.
- **What it helped with:** Explained transaction creation, retrieval, updating, deletion, Mongoose validation, error handling, and user-specific access control.
- **What I verified myself:** Examined transaction routes, the Mongoose model, authentication middleware, and frontend API calls.
- **Outcome:** Identified possible improvements involving update-field restrictions, category validation, pagination, and input limits.

### 3. React Frontend Architecture Review

- **Task:** Asked Code0 to explain the React frontend architecture.
- **What it helped with:** Explained component relationships, authentication state, API communication, React hooks, transaction rendering, and dashboard calculations.
- **What I verified myself:** Examined `App.jsx`, `Root.jsx`, `AuthContext.jsx`, `AuthPage.jsx`, and `services/api.js`.
- **Outcome:** Improved understanding of React component architecture, state management, and frontend-backend communication.

### 4. Full-Stack Technical Review

- **Task:** Asked Code0 to perform a final technical review of the application.
- **What it helped with:** Reviewed project structure, MongoDB models, API design, security, validation, and error handling.
- **What I verified myself:** Examined the relevant frontend and backend source files and compared the recommendations with the existing implementation.
- **Outcome:** Identified areas for future improvement, including backend validation, secure update operations, automated testing, CORS configuration, and pagination.

## Known Limitations

- Monthly budgets and CSV export are not implemented.
- There are no automated tests; testing was performed manually.
- Dashboard totals and charts are calculated in the browser from the user's fetched transactions.
- Pagination is not implemented.
- Categories are predefined in the frontend.
- JWT tokens are stored in local storage. HttpOnly cookies would provide stronger protection against token theft through cross-site scripting.
- CORS configuration and rate limiting need additional security hardening before production deployment.
- Password reset and email verification are not implemented.
- Currency is currently fixed to INR.

## Future Improvements

- Add monthly budgets and spending alerts.
- Implement CSV export.
- Use the summary and monthly aggregation endpoints directly in the dashboard.
- Add pagination for transaction history.
- Introduce automated API and frontend tests.
- Add stronger backend validation and update-field restrictions.
- Support recurring transactions.

## Author

**Jashwanth Singamala**

Built as a MERN stack technical assessment for Frigga Cloud Labs.
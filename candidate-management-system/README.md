# Candidate Management System

A comprehensive web-based system for managing candidate information during recruitment processes with full CRUD operations.

## Features

- **Create**: Add new candidate records with detailed information
- **Read**: View all candidates in a structured, responsive table
- **Update**: Edit existing candidate information seamlessly
- **Delete**: Remove candidate records with confirmation dialog
- **Search**: Find candidates by name, email, skills, or position
- **Status Tracking**: Monitor candidate progress (Applied, Interviewing, Hired, Rejected)
- **Input Validation**: Both frontend and backend validation for data integrity
- **Responsive Design**: Works perfectly on desktop and mobile devices

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)

## Installation

1. Navigate to the project directory:
```bash
cd candidate-management-system
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

4. Configure your PostgreSQL connection in `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=candidates_db
PORT=3001
```

5. Create the database:
```sql
CREATE DATABASE candidates_db;
```

6. Initialize the database schema:
```bash
npm run init-db
```

## Usage

1. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

2. Open your browser and navigate to:
```
http://localhost:3001
```

## Database Schema

The `candidates` table includes the following fields:

- `id` - Auto-incrementing primary key
- `name` - Candidate's full name (required)
- `age` - Age between 18-100 (required)
- `email` - Unique email address (required)
- `phone` - Contact phone number
- `skills` - Technical and soft skills
- `experience` - Years of experience
- `applied_position` - Position applied for
- `status` - Current status (Applied, Interviewing, Hired, Rejected)
- `created_at` - Timestamp of record creation
- `updated_at` - Timestamp of last update

## API Endpoints

### Get All Candidates
- **GET** `/api/candidates`
- Returns all candidates ordered by creation date

### Get Single Candidate
- **GET** `/api/candidates/:id`
- Returns specific candidate by ID

### Create Candidate
- **POST** `/api/candidates`
- Body: JSON with candidate information
- Required fields: name, age, email

### Update Candidate
- **PUT** `/api/candidates/:id`
- Body: JSON with fields to update

### Delete Candidate
- **DELETE** `/api/candidates/:id`
- Removes candidate from database

### Search Candidates
- **GET** `/api/candidates/search/:query`
- Searches across name, email, skills, and position

## Security Features

- Parameterized SQL queries to prevent SQL injection
- Input validation on both frontend and backend
- Email uniqueness enforcement
- Age and experience validation
- Status value constraints
- Error handling and meaningful error messages

## Validation Rules

- **Name**: Required
- **Age**: Required, must be between 18 and 100
- **Email**: Required, must be valid format, must be unique
- **Experience**: Cannot be negative
- **Status**: Must be one of: Applied, Interviewing, Hired, Rejected

## Development

The project structure:
```
candidate-management-system/
├── public/
│   ├── index.html
│   ├── styles.css
│   └── script.js
├── server.js
├── init-db.js
├── package.json
├── .env.example
└── README.md
```

## Troubleshooting

**Connection Error**: Verify your PostgreSQL credentials in `.env`

**Table doesn't exist**: Run `npm run init-db` to create the schema

**Port already in use**: Change the PORT in `.env` file

**Email already exists**: Each candidate must have a unique email address

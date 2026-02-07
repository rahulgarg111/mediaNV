# Database Management Interface

A web-based PostgreSQL database management interface that simplifies database creation and migration tasks without requiring direct command-line access.

## Features

- **Create New Databases**: Simple interface to create PostgreSQL databases with validation
- **Verify Existing Databases**: Check if a database exists in your PostgreSQL instance
- **Database Migration**: Export and migrate complete database structures and data
- **List All Databases**: View all available databases in your PostgreSQL server
- **Input Validation**: Prevents SQL injection with proper name validation
- **User-Friendly Interface**: Clean, responsive web interface

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- PostgreSQL command-line tools (`pg_dump` and `pg_restore` for migration features)

## Installation

1. Navigate to the project directory:
```bash
cd database-management-interface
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
DB_NAME=postgres
PORT=3000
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
http://localhost:3000
```

## API Endpoints

### Create Database
- **POST** `/api/database/create`
- Body: `{ "databaseName": "mydb" }`

### Check Database
- **POST** `/api/database/check`
- Body: `{ "databaseName": "mydb" }`

### List Databases
- **GET** `/api/databases`

### Migrate Database
- **POST** `/api/database/migrate`
- Body: `{ "sourceDatabase": "source_db", "targetDatabase": "target_db" }`

## Security Features

- Database name validation (alphanumeric and underscores only, must start with letter)
- Parameterized queries to prevent SQL injection
- Input sanitization on both frontend and backend
- Error handling and logging
- Maximum name length enforcement (63 characters)

## Notes

- Database migration requires PostgreSQL command-line tools (`pg_dump`, `pg_restore`)
- The user specified in `.env` must have appropriate permissions to create databases
- Target database must exist before migration (create it first using the interface)
- All operations are logged to the console for audit purposes

## Troubleshooting

**Connection Error**: Verify your PostgreSQL credentials in `.env`

**Permission Denied**: Ensure your PostgreSQL user has `CREATEDB` privilege:
```sql
ALTER USER your_user CREATEDB;
```

**Migration Fails**: Ensure `pg_dump` and `pg_restore` are installed and in your PATH

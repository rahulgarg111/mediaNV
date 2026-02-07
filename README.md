# MediaNV Projects

This repository contains two independent web-based PostgreSQL management applications, each solving specific database and recruitment challenges.

## Projects Overview

### 1. Database Management Interface
**Location**: [`database-management-interface/`](database-management-interface/)

A web-based interface that simplifies PostgreSQL database creation and migration tasks without requiring direct command-line access.

**Key Features:**
- Create new PostgreSQL databases through a web interface
- Verify existing database availability
- Migrate complete database structures and data
- List all available databases
- Input validation and SQL injection prevention

**Port**: 3000 (default)

[View detailed documentation →](database-management-interface/README.md)

---

### 2. Candidate Management System
**Location**: [`candidate-management-system/`](candidate-management-system/)

A comprehensive CRUD application for managing candidate information during recruitment processes.

**Key Features:**
- Full CRUD operations (Create, Read, Update, Delete)
- Search functionality across multiple fields
- Status tracking (Applied, Interviewing, Hired, Rejected)
- Responsive data table
- Input validation and data integrity
- RESTful API architecture

**Port**: 3001 (default)

[View detailed documentation →](candidate-management-system/README.md)

---

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)

### Setup Both Projects

1. **Database Management Interface**
```bash
cd database-management-interface
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm start
# Access at http://localhost:3000
```

2. **Candidate Management System**
```bash
cd candidate-management-system
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials
# Create database: CREATE DATABASE candidates_db;
npm run init-db
npm start
# Access at http://localhost:3001
```

## Technology Stack

Both projects use:
- **Backend**: Node.js with Express.js
- **Database**: PostgreSQL with pg driver
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Security**: Input validation, parameterized queries, CORS

## Project Structure

```
mediaNV/
├── database-management-interface/
│   ├── public/
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── script.js
│   ├── server.js
│   ├── package.json
│   └── README.md
│
├── candidate-management-system/
│   ├── public/
│   │   ├── index.html
│   │   ├── styles.css
│   │   └── script.js
│   ├── server.js
│   ├── init-db.js
│   ├── package.json
│   └── README.md
│
├── CLAUDE.md (Project requirements)
└── README.md (This file)
```

## Running Both Applications Simultaneously

Both applications run on different ports and can be executed simultaneously:

**Terminal 1 - Database Management Interface:**
```bash
cd database-management-interface
npm start
```

**Terminal 2 - Candidate Management System:**
```bash
cd candidate-management-system
npm start
```

Then access:
- Database Management: http://localhost:3000
- Candidate Management: http://localhost:3001

## Security Considerations

Both applications implement:
- **SQL Injection Prevention**: Parameterized queries
- **Input Validation**: Frontend and backend validation
- **Error Handling**: Meaningful error messages without exposing sensitive data
- **Data Integrity**: Database constraints and checks

## License

ISC

## Support

For issues or questions, refer to the individual project README files:
- [Database Management Interface README](database-management-interface/README.md)
- [Candidate Management System README](candidate-management-system/README.md)

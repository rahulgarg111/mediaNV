require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// PostgreSQL connection pool
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// Test database connection
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to the database:', err);
  } else {
    console.log('Connected to PostgreSQL database successfully');
    release();
  }
});

// Input validation helper
const validateCandidateInput = (data, isUpdate = false) => {
  const errors = [];

  if (!isUpdate && !data.name) {
    errors.push('Name is required');
  }

  if (!isUpdate && !data.age) {
    errors.push('Age is required');
  } else if (data.age && (data.age < 18 || data.age > 100)) {
    errors.push('Age must be between 18 and 100');
  }

  if (!isUpdate && !data.email) {
    errors.push('Email is required');
  } else if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.push('Invalid email format');
  }

  if (data.experience && data.experience < 0) {
    errors.push('Experience cannot be negative');
  }

  if (data.status && !['Applied', 'Interviewing', 'Hired', 'Rejected'].includes(data.status)) {
    errors.push('Invalid status value');
  }

  return errors;
};

// API ENDPOINTS

// GET all candidates
app.get('/api/candidates', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM candidates ORDER BY created_at DESC'
    );
    res.json({
      success: true,
      count: result.rows.length,
      candidates: result.rows
    });
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch candidates',
      details: error.message
    });
  }
});

// GET single candidate by ID
app.get('/api/candidates/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'SELECT * FROM candidates WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Candidate not found'
      });
    }

    res.json({
      success: true,
      candidate: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching candidate:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch candidate',
      details: error.message
    });
  }
});

// POST create new candidate
app.post('/api/candidates', async (req, res) => {
  const { name, age, email, phone, skills, experience, applied_position, status } = req.body;

  // Validate input
  const validationErrors = validateCandidateInput(req.body);
  if (validationErrors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: validationErrors
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO candidates (name, age, email, phone, skills, experience, applied_position, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, age, email, phone || null, skills || null, experience || 0, applied_position || null, status || 'Applied']
    );

    res.status(201).json({
      success: true,
      message: 'Candidate created successfully',
      candidate: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating candidate:', error);

    // Handle unique constraint violation (duplicate email)
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: 'Email already exists',
        details: 'A candidate with this email already exists in the system'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to create candidate',
      details: error.message
    });
  }
});

// PUT update candidate
app.put('/api/candidates/:id', async (req, res) => {
  const { id } = req.params;
  const { name, age, email, phone, skills, experience, applied_position, status } = req.body;

  // Validate input
  const validationErrors = validateCandidateInput(req.body, true);
  if (validationErrors.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: validationErrors
    });
  }

  try {
    // Check if candidate exists
    const checkResult = await pool.query('SELECT * FROM candidates WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Candidate not found'
      });
    }

    // Update candidate
    const result = await pool.query(
      `UPDATE candidates
       SET name = COALESCE($1, name),
           age = COALESCE($2, age),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           skills = COALESCE($5, skills),
           experience = COALESCE($6, experience),
           applied_position = COALESCE($7, applied_position),
           status = COALESCE($8, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [name, age, email, phone, skills, experience, applied_position, status, id]
    );

    res.json({
      success: true,
      message: 'Candidate updated successfully',
      candidate: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating candidate:', error);

    // Handle unique constraint violation
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        error: 'Email already exists',
        details: 'Another candidate with this email already exists'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update candidate',
      details: error.message
    });
  }
});

// DELETE candidate
app.delete('/api/candidates/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM candidates WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Candidate not found'
      });
    }

    res.json({
      success: true,
      message: 'Candidate deleted successfully',
      candidate: result.rows[0]
    });
  } catch (error) {
    console.error('Error deleting candidate:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete candidate',
      details: error.message
    });
  }
});

// Search candidates (bonus endpoint)
app.get('/api/candidates/search/:query', async (req, res) => {
  const { query } = req.params;

  try {
    const result = await pool.query(
      `SELECT * FROM candidates
       WHERE name ILIKE $1
          OR email ILIKE $1
          OR skills ILIKE $1
          OR applied_position ILIKE $1
       ORDER BY created_at DESC`,
      [`%${query}%`]
    );

    res.json({
      success: true,
      count: result.rows.length,
      candidates: result.rows
    });
  } catch (error) {
    console.error('Error searching candidates:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search candidates',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Candidate Management System running on http://localhost:${PORT}`);
});

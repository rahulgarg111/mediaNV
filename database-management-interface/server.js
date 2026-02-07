require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// PostgreSQL pool for administrative operations
const getAdminPool = () => {
  return new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres' // Connect to default postgres database for admin operations
  });
};

// Validate database name to prevent SQL injection
const isValidDatabaseName = (name) => {
  // Only allow alphanumeric characters and underscores, must start with letter
  const regex = /^[a-zA-Z][a-zA-Z0-9_]*$/;
  return regex.test(name) && name.length <= 63; // PostgreSQL limit
};

// API endpoint to create a new database
app.post('/api/database/create', async (req, res) => {
  const { databaseName } = req.body;

  if (!databaseName) {
    return res.status(400).json({ error: 'Database name is required' });
  }

  if (!isValidDatabaseName(databaseName)) {
    return res.status(400).json({
      error: 'Invalid database name. Must start with a letter and contain only alphanumeric characters and underscores (max 63 characters)'
    });
  }

  const pool = getAdminPool();

  try {
    // Check if database already exists
    const checkQuery = 'SELECT 1 FROM pg_database WHERE datname = $1';
    const checkResult = await pool.query(checkQuery, [databaseName]);

    if (checkResult.rows.length > 0) {
      return res.status(409).json({ error: 'Database already exists' });
    }

    // Create the database (cannot use parameterized query for CREATE DATABASE)
    // But we've validated the name, so it's safe
    await pool.query(`CREATE DATABASE ${databaseName}`);

    console.log(`Database '${databaseName}' created successfully`);
    res.json({
      success: true,
      message: `Database '${databaseName}' created successfully`
    });

  } catch (error) {
    console.error('Error creating database:', error);
    res.status(500).json({
      error: 'Failed to create database',
      details: error.message
    });
  } finally {
    await pool.end();
  }
});

// API endpoint to check if a database exists
app.post('/api/database/check', async (req, res) => {
  const { databaseName } = req.body;

  if (!databaseName) {
    return res.status(400).json({ error: 'Database name is required' });
  }

  if (!isValidDatabaseName(databaseName)) {
    return res.status(400).json({
      error: 'Invalid database name format'
    });
  }

  const pool = getAdminPool();

  try {
    const query = 'SELECT 1 FROM pg_database WHERE datname = $1';
    const result = await pool.query(query, [databaseName]);

    if (result.rows.length > 0) {
      res.json({
        exists: true,
        message: `Database '${databaseName}' exists and is now visible`
      });
    } else {
      res.status(404).json({
        exists: false,
        error: `Database '${databaseName}' does not exist`
      });
    }

  } catch (error) {
    console.error('Error checking database:', error);
    res.status(500).json({
      error: 'Failed to check database',
      details: error.message
    });
  } finally {
    await pool.end();
  }
});

// API endpoint to list all databases
app.get('/api/databases', async (req, res) => {
  const pool = getAdminPool();

  try {
    const query = `
      SELECT datname as name
      FROM pg_database
      WHERE datistemplate = false
      ORDER BY datname
    `;
    const result = await pool.query(query);

    res.json({
      databases: result.rows.map(row => row.name)
    });

  } catch (error) {
    console.error('Error listing databases:', error);
    res.status(500).json({
      error: 'Failed to list databases',
      details: error.message
    });
  } finally {
    await pool.end();
  }
});

// API endpoint to export/migrate database
app.post('/api/database/migrate', async (req, res) => {
  const { sourceDatabase, targetDatabase } = req.body;

  if (!sourceDatabase || !targetDatabase) {
    return res.status(400).json({ error: 'Both source and target database names are required' });
  }

  if (!isValidDatabaseName(sourceDatabase) || !isValidDatabaseName(targetDatabase)) {
    return res.status(400).json({
      error: 'Invalid database name format'
    });
  }

  const pool = getAdminPool();

  try {
    // Check if source database exists
    const checkSource = await pool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [sourceDatabase]
    );

    if (checkSource.rows.length === 0) {
      return res.status(404).json({ error: 'Source database does not exist' });
    }

    // Check if target database exists
    const checkTarget = await pool.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDatabase]
    );

    if (checkTarget.rows.length === 0) {
      return res.status(404).json({ error: 'Target database does not exist. Please create it first.' });
    }

    // Use pg_dump and pg_restore via node
    // Note: This requires pg_dump and pg_restore to be installed and accessible
    const { exec } = require('child_process');
    const util = require('util');
    const execPromise = util.promisify(exec);

    const dumpCommand = `pg_dump -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${sourceDatabase} -Fc -f temp_dump.backup`;
    const restoreCommand = `pg_restore -h ${process.env.DB_HOST} -p ${process.env.DB_PORT} -U ${process.env.DB_USER} -d ${targetDatabase} -c temp_dump.backup`;

    // Dump source database
    await execPromise(dumpCommand, {
      env: { ...process.env, PGPASSWORD: process.env.DB_PASSWORD }
    });

    // Restore to target database
    await execPromise(restoreCommand, {
      env: { ...process.env, PGPASSWORD: process.env.DB_PASSWORD }
    });

    // Clean up temporary file
    const fs = require('fs');
    if (fs.existsSync('temp_dump.backup')) {
      fs.unlinkSync('temp_dump.backup');
    }

    console.log(`Database migrated from '${sourceDatabase}' to '${targetDatabase}'`);
    res.json({
      success: true,
      message: `Database successfully migrated from '${sourceDatabase}' to '${targetDatabase}'`
    });

  } catch (error) {
    console.error('Error migrating database:', error);
    res.status(500).json({
      error: 'Failed to migrate database',
      details: error.message
    });
  } finally {
    await pool.end();
  }
});

app.listen(PORT, () => {
  console.log(`Database Management Interface running on http://localhost:${PORT}`);
});

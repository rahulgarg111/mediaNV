const API_URL = 'http://localhost:3000/api';

// Helper function to display messages
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';

    // Auto-hide after 5 seconds
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// Create a new database
async function createDatabase() {
    const databaseName = document.getElementById('newDatabaseName').value.trim();

    if (!databaseName) {
        showMessage('createMessage', 'Please enter a database name', 'error');
        return;
    }

    // Validate format
    const regex = /^[a-zA-Z][a-zA-Z0-9_]*$/;
    if (!regex.test(databaseName)) {
        showMessage('createMessage', 'Invalid database name format. Must start with a letter and contain only letters, numbers, and underscores.', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/database/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ databaseName })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage('createMessage', data.message, 'success');
            document.getElementById('newDatabaseName').value = '';
            // Refresh database list
            listDatabases();
        } else {
            showMessage('createMessage', data.error, 'error');
        }
    } catch (error) {
        showMessage('createMessage', `Error: ${error.message}`, 'error');
    }
}

// Check if a database exists
async function checkDatabase() {
    const databaseName = document.getElementById('existingDatabaseName').value.trim();

    if (!databaseName) {
        showMessage('checkMessage', 'Please enter a database name', 'error');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/database/check`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ databaseName })
        });

        const data = await response.json();

        if (response.ok && data.exists) {
            showMessage('checkMessage', data.message, 'success');
        } else {
            showMessage('checkMessage', data.error, 'error');
        }
    } catch (error) {
        showMessage('checkMessage', `Error: ${error.message}`, 'error');
    }
}

// Migrate database
async function migrateDatabase() {
    const sourceDatabase = document.getElementById('sourceDatabaseName').value.trim();
    const targetDatabase = document.getElementById('targetDatabaseName').value.trim();

    if (!sourceDatabase || !targetDatabase) {
        showMessage('migrateMessage', 'Please enter both source and target database names', 'error');
        return;
    }

    if (sourceDatabase === targetDatabase) {
        showMessage('migrateMessage', 'Source and target databases must be different', 'error');
        return;
    }

    // Show progress bar
    const progressBar = document.getElementById('migrateProgress');
    progressBar.style.display = 'block';

    try {
        const response = await fetch(`${API_URL}/database/migrate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ sourceDatabase, targetDatabase })
        });

        const data = await response.json();
        progressBar.style.display = 'none';

        if (response.ok) {
            showMessage('migrateMessage', data.message, 'success');
            document.getElementById('sourceDatabaseName').value = '';
            document.getElementById('targetDatabaseName').value = '';
        } else {
            showMessage('migrateMessage', data.error, 'error');
        }
    } catch (error) {
        progressBar.style.display = 'none';
        showMessage('migrateMessage', `Error: ${error.message}`, 'error');
    }
}

// List all databases
async function listDatabases() {
    try {
        const response = await fetch(`${API_URL}/databases`);
        const data = await response.json();

        const listElement = document.getElementById('databaseList');

        if (response.ok && data.databases.length > 0) {
            listElement.innerHTML = data.databases
                .map(db => `<div class="database-item">${db}</div>`)
                .join('');
        } else {
            listElement.innerHTML = '<p class="help-text">No databases found</p>';
        }
    } catch (error) {
        const listElement = document.getElementById('databaseList');
        listElement.innerHTML = `<p class="message error">Error loading databases: ${error.message}</p>`;
    }
}

// Allow Enter key to submit forms
document.getElementById('newDatabaseName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') createDatabase();
});

document.getElementById('existingDatabaseName').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') checkDatabase();
});

// Load databases on page load
window.addEventListener('load', listDatabases);

const API_URL = 'http://localhost:3001/api';
let candidateToDelete = null;

// Helper function to show messages
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = `message ${type}`;
    element.style.display = 'block';

    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// Load all candidates
async function loadCandidates() {
    try {
        const response = await fetch(`${API_URL}/candidates`);
        const data = await response.json();

        if (data.success) {
            displayCandidates(data.candidates);
            document.getElementById('candidateCount').textContent = data.count;
        } else {
            showMessage('formMessage', 'Failed to load candidates', 'error');
        }
    } catch (error) {
        console.error('Error loading candidates:', error);
        showMessage('formMessage', `Error: ${error.message}`, 'error');
    }
}

// Display candidates in table
function displayCandidates(candidates) {
    const tbody = document.getElementById('candidatesTableBody');

    if (candidates.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="no-data">No candidates found</td></tr>';
        return;
    }

    tbody.innerHTML = candidates.map(candidate => `
        <tr>
            <td>${candidate.id}</td>
            <td>${candidate.name}</td>
            <td>${candidate.age}</td>
            <td>${candidate.email}</td>
            <td>${candidate.phone || '-'}</td>
            <td>${candidate.applied_position || '-'}</td>
            <td>${candidate.experience || 0} years</td>
            <td>${candidate.skills || '-'}</td>
            <td><span class="status-badge status-${candidate.status.toLowerCase()}">${candidate.status}</span></td>
            <td>
                <button onclick="editCandidate(${candidate.id})" class="btn btn-primary btn-small">Edit</button>
                <button onclick="openDeleteModal(${candidate.id})" class="btn btn-danger btn-small">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Handle form submission (Create/Update)
document.getElementById('candidateForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const candidateId = document.getElementById('candidateId').value;
    const candidateData = {
        name: document.getElementById('name').value,
        age: parseInt(document.getElementById('age').value),
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        skills: document.getElementById('skills').value,
        experience: parseInt(document.getElementById('experience').value) || 0,
        applied_position: document.getElementById('appliedPosition').value,
        status: document.getElementById('status').value
    };

    try {
        let response;
        if (candidateId) {
            // Update existing candidate
            response = await fetch(`${API_URL}/candidates/${candidateId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(candidateData)
            });
        } else {
            // Create new candidate
            response = await fetch(`${API_URL}/candidates`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(candidateData)
            });
        }

        const data = await response.json();

        if (data.success) {
            showMessage('formMessage', data.message, 'success');
            resetForm();
            loadCandidates();
        } else {
            const errorMsg = Array.isArray(data.details) ? data.details.join(', ') : data.error;
            showMessage('formMessage', errorMsg, 'error');
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        showMessage('formMessage', `Error: ${error.message}`, 'error');
    }
});

// Edit candidate
async function editCandidate(id) {
    try {
        const response = await fetch(`${API_URL}/candidates/${id}`);
        const data = await response.json();

        if (data.success) {
            const candidate = data.candidate;

            document.getElementById('candidateId').value = candidate.id;
            document.getElementById('name').value = candidate.name;
            document.getElementById('age').value = candidate.age;
            document.getElementById('email').value = candidate.email;
            document.getElementById('phone').value = candidate.phone || '';
            document.getElementById('skills').value = candidate.skills || '';
            document.getElementById('experience').value = candidate.experience || '';
            document.getElementById('appliedPosition').value = candidate.applied_position || '';
            document.getElementById('status').value = candidate.status;

            document.getElementById('formTitle').textContent = 'Edit Candidate';
            document.getElementById('submitBtn').textContent = 'Update Candidate';
            document.getElementById('cancelBtn').style.display = 'inline-block';

            // Scroll to form
            document.querySelector('.form-card').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error loading candidate:', error);
        showMessage('formMessage', `Error: ${error.message}`, 'error');
    }
}

// Reset form
function resetForm() {
    document.getElementById('candidateForm').reset();
    document.getElementById('candidateId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Candidate';
    document.getElementById('submitBtn').textContent = 'Add Candidate';
    document.getElementById('cancelBtn').style.display = 'none';
}

// Cancel edit
document.getElementById('cancelBtn').addEventListener('click', resetForm);

// Delete modal functions
function openDeleteModal(id) {
    candidateToDelete = id;
    document.getElementById('deleteModal').classList.add('active');
}

function closeDeleteModal() {
    candidateToDelete = null;
    document.getElementById('deleteModal').classList.remove('active');
}

async function confirmDelete() {
    if (!candidateToDelete) return;

    try {
        const response = await fetch(`${API_URL}/candidates/${candidateToDelete}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            showMessage('formMessage', data.message, 'success');
            loadCandidates();
        } else {
            showMessage('formMessage', data.error, 'error');
        }
    } catch (error) {
        console.error('Error deleting candidate:', error);
        showMessage('formMessage', `Error: ${error.message}`, 'error');
    } finally {
        closeDeleteModal();
    }
}

// Search candidates
async function searchCandidates() {
    const query = document.getElementById('searchInput').value.trim();

    if (!query) {
        loadCandidates();
        return;
    }

    try {
        const response = await fetch(`${API_URL}/candidates/search/${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.success) {
            displayCandidates(data.candidates);
            document.getElementById('candidateCount').textContent = data.count;
        } else {
            showMessage('formMessage', 'Search failed', 'error');
        }
    } catch (error) {
        console.error('Error searching candidates:', error);
        showMessage('formMessage', `Error: ${error.message}`, 'error');
    }
}

// Allow Enter key in search
document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchCandidates();
});

// Load candidates on page load
window.addEventListener('load', loadCandidates);

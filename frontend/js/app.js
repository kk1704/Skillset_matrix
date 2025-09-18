const API_URL = 'http://localhost:3000/api'; // Assuming the backend runs on port 3000

let currentUser = {
    token: null,
    role: null,
    id: null
};

// DOM Elements
const loginView = document.getElementById('login-view');
const managerView = document.getElementById('manager-view');
const engineerView = document.getElementById('engineer-view');
const userInfo = document.getElementById('user-info');
const userRoleSpan = document.getElementById('user-role');

// --- AUTH SIMULATION ---

function loginAs(role) {
    // In a real app, we'd get a real JWT from a login endpoint.
    // Here, we'll create a fake one for demonstration.
    // The backend's auth middleware uses a placeholder secret, so the signature doesn't matter.
    const fakeToken = `fake-token-for-${role}`;
    const userId = (role === 'manager') ? 1 : 2; // Simulate different user IDs

    currentUser = { token: fakeToken, role, id: userId };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    updateUI();
}

function logout() {
    currentUser = { token: null, role: null, id: null };
    localStorage.removeItem('currentUser');
    updateUI();
}

// --- UI UPDATES ---

function updateUI() {
    if (currentUser.token) {
        // User is logged in
        loginView.style.display = 'none';
        userInfo.style.display = 'block';
        userRoleSpan.textContent = currentUser.role;

        if (currentUser.role === 'manager') {
            managerView.style.display = 'block';
            engineerView.style.display = 'none';
            loadManagerData();
        } else if (currentUser.role === 'engineer') {
            managerView.style.display = 'none';
            engineerView.style.display = 'block';
            loadEngineerData();
        }
    } else {
        // User is logged out
        loginView.style.display = 'block';
        userInfo.style.display = 'none';
        managerView.style.display = 'none';
        engineerView.style.display = 'none';
    }
}

// --- API HELPER ---

async function apiRequest(endpoint, method = 'GET', body = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (currentUser.token) {
        options.headers['Authorization'] = `Bearer ${currentUser.token}`;
    }

    if (body) {
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }
        if (response.status === 204) { // No Content
            return null;
        }
        return response.json();
    } catch (error) {
        console.error('API Request Error:', error);
        alert(`An error occurred: ${error.message}`);
        throw error;
    }
}

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
    }
    updateUI();
    initializeManagerForms();
    initializeEngineerForms();
});

// --- MANAGER LOGIC ---

const listCategories = document.getElementById('list-categories');
const listServiceLines = document.getElementById('list-servicelines');
const listVendors = document.getElementById('list-vendors');

async function loadManagerData() {
    loadTaxonomy('/categories', listCategories, 'category');
    loadTaxonomy('/servicelines', listServiceLines, 'service line');
    loadTaxonomy('/vendors', listVendors, 'vendor');
}

async function loadTaxonomy(endpoint, listElement, type) {
    try {
        const items = await apiRequest(endpoint);
        listElement.innerHTML = '';
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item.name;
            li.dataset.id = item.id;

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.onclick = () => deleteTaxonomy(endpoint, item.id, type, loadManagerData);
            li.appendChild(deleteButton);

            listElement.appendChild(li);
        });
    } catch (error) {
        listElement.innerHTML = `<li>Error loading ${type}s.</li>`;
    }
}

async function deleteTaxonomy(endpoint, id, type, callback) {
    if (confirm(`Are you sure you want to delete this ${type}?`)) {
        try {
            await apiRequest(`${endpoint}/${id}`, 'DELETE');
            callback();
        } catch (error) {
            alert(`Failed to delete ${type}.`);
        }
    }
}

function initializeManagerForms() {
    const categoryForm = document.getElementById('form-add-category');
    categoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('input-category-name');
        try {
            await apiRequest('/categories', 'POST', { name: input.value });
            input.value = '';
            loadManagerData();
        } catch (error) {}
    });

    const serviceLineForm = document.getElementById('form-add-serviceline');
    serviceLineForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('input-serviceline-name');
        try {
            await apiRequest('/servicelines', 'POST', { name: input.value });
            input.value = '';
            loadManagerData();
        } catch (error) {}
    });

    const vendorForm = document.getElementById('form-add-vendor');
    vendorForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('input-vendor-name');
        try {
            await apiRequest('/vendors', 'POST', { name: input.value });
            input.value = '';
            loadManagerData();
        } catch (error) {}
    });
}

// --- ENGINEER LOGIC ---

async function loadEngineerData() {
    // Load dropdowns
    populateSelects('skill');
    populateSelects('cert');
    // Load existing skills and certs
    loadEngineerSkills();
    loadEngineerCertifications();
}

async function populateSelects(prefix) {
    const catSelect = document.getElementById(`select-${prefix}-category`);
    const slSelect = document.getElementById(`select-${prefix}-serviceline`);
    const venSelect = document.getElementById(`select-${prefix}-vendor`);

    const fill = async (endpoint, selectEl, typeName) => {
        try {
            const items = await apiRequest(endpoint);
            selectEl.innerHTML = `<option value="" disabled selected>Select ${typeName}</option>`;
            items.forEach(item => {
                const option = document.createElement('option');
                option.value = item.id;
                option.textContent = item.name;
                selectEl.appendChild(option);
            });
        } catch (error) {
            selectEl.innerHTML = `<option>Error loading</option>`;
        }
    };

    fill('/categories', catSelect, 'Category');
    fill('/servicelines', slSelect, 'Service Line');
    fill('/vendors', venSelect, 'Vendor');
}

async function loadEngineerSkills() {
    const listEl = document.getElementById('list-skills');
    try {
        const skills = await apiRequest('/skills/me');
        listEl.innerHTML = '';
        skills.forEach(skill => {
            const li = document.createElement('li');
            li.textContent = `${skill.category.name} > ${skill.serviceLine.name} > ${skill.vendor.name} (${skill.proficiency})`;
            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.onclick = async () => {
                if (confirm('Are you sure?')) {
                    await apiRequest(`/skills/${skill.id}`, 'DELETE');
                    loadEngineerSkills();
                }
            };
            li.appendChild(deleteButton);
            listEl.appendChild(li);
        });
    } catch (error) {
        listEl.innerHTML = '<li>Error loading skills.</li>';
    }
}

async function loadEngineerCertifications() {
    const listEl = document.getElementById('list-certifications');
    try {
        const certs = await apiRequest('/certifications/me');
        listEl.innerHTML = '';
        certs.forEach(cert => {
            const li = document.createElement('li');
            const issue = new Date(cert.issueDate).toLocaleDateString();
            const expiry = cert.expiryDate ? new Date(cert.expiryDate).toLocaleDateString() : 'N/A';
            li.textContent = `${cert.category.name} > ${cert.serviceLine.name} > ${cert.vendor.name} (Issued: ${issue}, Expires: ${expiry})`;
             const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.onclick = async () => {
                if (confirm('Are you sure?')) {
                    await apiRequest(`/certifications/${cert.id}`, 'DELETE');
                    loadEngineerCertifications();
                }
            };
            li.appendChild(deleteButton);
            listEl.appendChild(li);
        });
    } catch (error) {
        listEl.innerHTML = '<li>Error loading certifications.</li>';
    }
}

function initializeEngineerForms() {
    const skillForm = document.getElementById('form-add-skill');
    skillForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = {
            categoryId: document.getElementById('select-skill-category').value,
            serviceLineId: document.getElementById('select-skill-serviceline').value,
            vendorId: document.getElementById('select-skill-vendor').value,
            proficiency: document.getElementById('select-skill-proficiency').value
        };
        try {
            await apiRequest('/skills', 'POST', body);
            skillForm.reset();
            loadEngineerSkills();
        } catch (error) {}
    });

    const certForm = document.getElementById('form-add-certification');
    certForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = {
            categoryId: document.getElementById('select-cert-category').value,
            serviceLineId: document.getElementById('select-cert-serviceline').value,
            vendorId: document.getElementById('select-cert-vendor').value,
            issueDate: document.getElementById('input-cert-issuedate').value,
            expiryDate: document.getElementById('input-cert-expirydate').value || null
        };
        try {
            await apiRequest('/certifications', 'POST', body);
            certForm.reset();
            loadEngineerCertifications();
        } catch (error) {}
    });
}

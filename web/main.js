const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:8080' 
    : 'http://api:8080';

let editingItemId = null;

class CrudApp {
    constructor() {
        this.items = [];
        this.initializeEventListeners();
        this.loadItems();
    }

    initializeEventListeners() {
        const form = document.getElementById('itemForm');
        const cancelEdit = document.getElementById('cancelEdit');
        
        form.addEventListener('submit', (e) => this.handleSubmit(e));
        cancelEdit.addEventListener('click', () => this.cancelEdit());
    }

    async loadItems() {
        try {
            this.showLoading(true);
            const response = await fetch(`${API_BASE_URL}/items`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.items = await response.json();
            this.renderItems();
        } catch (error) {
            this.showError(`Failed to load items: ${error.message}`);
        } finally {
            this.showLoading(false);
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const itemData = {
            name: formData.get('name'),
            description: formData.get('description') || null
        };

        try {
            if (editingItemId) {
                await this.updateItem(editingItemId, itemData);
            } else {
                await this.createItem(itemData);
            }
            
            this.resetForm();
            this.loadItems();
        } catch (error) {
            this.showError(`Failed to save item: ${error.message}`);
        }
    }

    async createItem(itemData) {
        const response = await fetch(`${API_BASE_URL}/items`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    async updateItem(id, itemData) {
        const response = await fetch(`${API_BASE_URL}/items/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    async deleteItem(id) {
        if (!confirm('Are you sure you want to delete this item?')) {
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/items/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            this.loadItems();
        } catch (error) {
            this.showError(`Failed to delete item: ${error.message}`);
        }
    }

    editItem(item) {
        editingItemId = item.id;
        document.getElementById('name').value = item.name;
        document.getElementById('description').value = item.description || '';
        document.getElementById('cancelEdit').style.display = 'inline-block';
        
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.textContent = 'Update Item';
        
        document.getElementById('name').focus();
    }

    cancelEdit() {
        this.resetForm();
    }

    resetForm() {
        editingItemId = null;
        document.getElementById('itemForm').reset();
        document.getElementById('cancelEdit').style.display = 'none';
        
        const submitButton = document.querySelector('button[type="submit"]');
        submitButton.textContent = 'Add Item';
    }

    renderItems() {
        const container = document.getElementById('items');
        
        if (this.items.length === 0) {
            container.innerHTML = '<div class="loading">No items found. Add one above!</div>';
            return;
        }

        container.innerHTML = this.items.map(item => `
            <div class="item">
                <h3>${this.escapeHtml(item.name)}</h3>
                <div class="item-meta">
                    ID: ${item.id} | 
                    Created: ${new Date(item.created_at).toLocaleDateString()} | 
                    Updated: ${new Date(item.updated_at).toLocaleDateString()}
                </div>
                ${item.description ? `<div class="item-description">${this.escapeHtml(item.description)}</div>` : ''}
                <div>
                    <button onclick="app.editItem(${JSON.stringify(item).replace(/"/g, '&quot;')})">Edit</button>
                    <button class="delete" onclick="app.deleteItem('${item.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }

    showLoading(show) {
        document.getElementById('loading').style.display = show ? 'block' : 'none';
    }

    showError(message) {
        const errorEl = document.getElementById('error');
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app
const app = new CrudApp();
window.app = app;
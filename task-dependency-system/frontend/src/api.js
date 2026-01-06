const API_BASE = 'http://127.0.0.1:8000/api';

export const api = {
  async getTasks() {
    const res = await fetch(`${API_BASE}/tasks/`);
    if (!res.ok) throw new Error('Failed to fetch tasks');
    return res.json();
  },

  async createTask(data) {
    const res = await fetch(`${API_BASE}/tasks/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(JSON.stringify(error));
    }
    return res.json();
  },

  async updateTask(id, data) {
    const res = await fetch(`${API_BASE}/tasks/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(JSON.stringify(error));
    }
    return res.json();
  },

  async deleteTask(id) {
    const res = await fetch(`${API_BASE}/tasks/${id}/`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete task');
    return true;
  },

  async getDependencies() {
    const res = await fetch(`${API_BASE}/dependencies/`);
    if (!res.ok) throw new Error('Failed to fetch dependencies');
    return res.json();
  },

  async createDependency(data) {
    const res = await fetch(`${API_BASE}/dependencies/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(JSON.stringify(error));
    }
    return res.json();
  },

  async deleteDependency(id) {
    const res = await fetch(`${API_BASE}/dependencies/${id}/`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete dependency');
    return true;
  },
};


const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

class ApiService {
  constructor() {
    this.userId = null;
  }

  setUserId(userId) {
    this.userId = userId;
  }

  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.userId) {
      headers['x-user-id'] = this.userId;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Request failed');
    }

    return data;
  }

  // Auth endpoints
  async signin(email, password) {
    return this.request('/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'signin', email, password }),
    });
  }

  async signup(name, email, password) {
    return this.request('/auth', {
      method: 'POST',
      body: JSON.stringify({ action: 'signup', name, email, password }),
    });
  }

  // Clip endpoints
  async getClips() {
    return this.request('/clips');
  }

  async createClip(clip) {
    return this.request('/clips', {
      method: 'POST',
      body: JSON.stringify({ ...clip, userId: this.userId }),
    });
  }

  async updateClip(id, updates) {
    return this.request('/clips', {
      method: 'PUT',
      body: JSON.stringify({ id, ...updates }),
    });
  }

  async deleteClip(id) {
    return this.request(`/clips?id=${id}`, {
      method: 'DELETE',
    });
  }

  // Share endpoints
  async createShareCode(clipData) {
    return this.request('/share', {
      method: 'POST',
      body: JSON.stringify(clipData),
    });
  }

  async accessSharedClip(code) {
    return this.request(`/share?code=${code}`);
  }
}

export default new ApiService();

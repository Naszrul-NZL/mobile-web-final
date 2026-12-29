// Every server call goes through Api. It uses fetch() and always returns the "data" part.
// On failure it throws an Error with .status and .errors (field name -> message).
const Session = {
  get id() { return localStorage.getItem('sessionId'); },
  get user() { return JSON.parse(localStorage.getItem('user') || 'null'); },
  save(id, user) {
    localStorage.setItem('sessionId', id);
    localStorage.setItem('user', JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem('sessionId');
    localStorage.removeItem('user');
  },
};

const Api = {
  // Api.get('reports/list.php', { status: 'pending' })
  get(path, params = {}) {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    ).toString();
    return this.request(path + (query ? '?' + query : ''), { method: 'GET' });
  },

  // Api.post('reports/create.php', { title: '...' })
  post(path, data = {}) {
    return this.request(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  // Api.upload('reports/photo.php', formData)
  upload(path, formData) {
    return this.request(path, { method: 'POST', body: formData }, 60000);
  },

  async request(path, options, timeout = 30000) {
    const headers = { ...(options.headers || {}) };
    if (Session.id) headers['X-Session-Id'] = Session.id;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    let response;
    let json;
    try {
      response = await fetch(`${API_BASE}/${path}`, { ...options, headers, signal: controller.signal });
      json = await response.json();
    } catch (e) {
      const error = new Error(response
        ? 'The server sent an unexpected reply.'
        : 'Cannot reach the server. Check your connection and try again.');
      error.status = response ? response.status : 0;
      error.errors = {};
      throw error;
    } finally {
      clearTimeout(timer);
    }

    if (!json.success) {
      if (response.status === 401) {
        Session.clear();
        location.replace('login.html');
      }
      const error = new Error(json.message);
      error.status = response.status;
      error.errors = json.errors || {};
      throw error;
    }
    return json.data;
  },
};

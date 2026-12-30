function createProvider({ baseUrl, model, key = '', cerebras = false }) {
    if (cerebras) {
        if (!key.trim()) throw new Error('Cerebras API key required');
        baseUrl = 'https://api.cerebras.ai/v1';
    }
    const url = new URL(baseUrl);
    const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if ((url.protocol !== 'https:' && !(loopback && url.protocol === 'http:')) ||
        url.username || url.password || url.search || url.hash || !model.trim()) {
        throw new Error('Use an HTTPS or localhost API base URL and a model ID');
    }
    url.pathname = url.pathname.replace(/\/+$/, '') + '/chat/completions';
    const request = messages => fetch(url, {
        method: 'POST',
        redirect: 'error',
        headers: {
            'Content-Type': 'application/json',
            ...(key.trim() && { Authorization: 'Bearer ' + key.trim() }),
        },
        body: JSON.stringify({ model: model.trim(), messages, stream: true }),
    });
    request.textOnly = cerebras;
    return request;
}

module.exports = { createProvider };

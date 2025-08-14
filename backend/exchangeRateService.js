// backend/exchangeRateService.js
const axios = require('axios');

class ExchangeRateService {
  constructor() {
    this.rate = null;          // INR per 1 USD
    this.lastFetched = 0;
    this.ttl = 15 * 60 * 1000; // 15 minutes
    // Optional API key for exchangerate.host (if you want)
    this.apiKey = process.env.EXCHANGE_API_KEY || null;
  }

  async fetchFromExchangerateHost() {
    const keyPart = this.apiKey ? `&access_key=${this.apiKey}` : '';
    const url = `https://api.exchangerate.host/latest?base=USD&symbols=INR${keyPart}`;
    const res = await axios.get(url, { timeout: 5000 });
    // exchangerate.host returns success false if key invalid
    if (res.data && res.data.success === false) {
      const err = res.data.error || {};
      throw new Error('exchangerate.host error: ' + JSON.stringify(err));
    }
    const inr = res.data?.rates?.INR;
    if (!inr) throw new Error('No INR in exchangerate.host response');
    return inr;
  }

  async fetchFromFrankfurter() {
    // frankfurter.app is free and doesn't require key
    const url = 'https://api.frankfurter.app/latest?base=USD&symbols=INR';
    const res = await axios.get(url, { timeout: 5000 });
    const inr = res.data?.rates?.INR;
    if (!inr) throw new Error('No INR in frankfurter response');
    return inr;
  }

  async fetchFreshRate() {
    console.log('[ExchangeRateService] fetching fresh rate...');
    // try exchangerate.host first (requirement), fallback to frankfurter
    const errors = [];
    try {
      const r = await this.fetchFromExchangerateHost();
      this.rate = r;
      this.lastFetched = Date.now();
      console.log('[ExchangeRateService] fetched from exchangerate.host:', r);
      return r;
    } catch (e) {
      errors.push(e.message || e.toString());
      console.warn('[ExchangeRateService] exchangerate.host failed:', e.message || e);
    }

    try {
      const r = await this.fetchFromFrankfurter();
      this.rate = r;
      this.lastFetched = Date.now();
      console.log('[ExchangeRateService] fetched from frankfurter:', r);
      return r;
    } catch (e) {
      errors.push(e.message || e.toString());
      console.warn('[ExchangeRateService] frankfurter failed:', e.message || e);
    }

    throw new Error('All rate providers failed: ' + errors.join(' | '));
  }

  async getRate() {
    const now = Date.now();
    if (this.rate && now - this.lastFetched < this.ttl) {
      // cached
      return this.rate;
    }
    try {
      return await this.fetchFreshRate();
    } catch (err) {
      // if cached exists return stale; else rethrow
      if (this.rate) {
        console.warn('[ExchangeRateService] using stale cached rate:', this.rate);
        return this.rate;
      }
      throw err;
    }
  }

  // For forcing refresh (debug)
  async refreshRate() {
    return await this.fetchFreshRate();
  }

  // Expose cached info for debug UI
  getCacheInfo() {
    return {
      rate: this.rate,
      lastFetched: this.lastFetched,
      ttl: this.ttl,
      validUntil: this.lastFetched ? new Date(this.lastFetched + this.ttl).toISOString() : null,
    };
  }
}

module.exports = new ExchangeRateService();

const { TIMEZONE_OFFSET } = require('../config/constants');

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// All interview dates and times are Indian Standard Time, whatever the computer is set to
const toDateString = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(d);
const slotStart = (date, time) => new Date(`${date}T${time}:00${TIMEZONE_OFFSET}`);
const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const average = (list) => (list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0);

module.exports = { ApiError, toDateString, slotStart, addDays, weekday, escapeRegex, average };

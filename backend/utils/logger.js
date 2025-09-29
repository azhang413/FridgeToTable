/**
 * Simple logging utility for the FridgeToTable API
 */

const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  formatMessage(level, message, meta = {}) {
    const timestamp = this.getTimestamp();
    const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `[${timestamp}] ${level.toUpperCase()}: ${message}${metaStr}`;
  }

  writeToFile(filename, message) {
    const logFile = path.join(this.logDir, filename);
    fs.appendFileSync(logFile, message + '\n');
  }

  info(message, meta = {}) {
    const formattedMessage = this.formatMessage('info', message, meta);
    console.log(formattedMessage);
    this.writeToFile('app.log', formattedMessage);
  }

  error(message, meta = {}) {
    const formattedMessage = this.formatMessage('error', message, meta);
    console.error(formattedMessage);
    this.writeToFile('error.log', formattedMessage);
  }

  warn(message, meta = {}) {
    const formattedMessage = this.formatMessage('warn', message, meta);
    console.warn(formattedMessage);
    this.writeToFile('app.log', formattedMessage);
  }

  debug(message, meta = {}) {
    if (process.env.NODE_ENV === 'development') {
      const formattedMessage = this.formatMessage('debug', message, meta);
      console.log(formattedMessage);
      this.writeToFile('debug.log', formattedMessage);
    }
  }

  // API specific logging
  logRequest(req, res, responseTime) {
    const meta = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    };
    
    if (res.statusCode >= 400) {
      this.error(`API Request Failed`, meta);
    } else {
      this.info(`API Request`, meta);
    }
  }

  logImageUpload(filename, size, success = true) {
    const meta = {
      filename,
      size: `${(size / 1024 / 1024).toFixed(2)}MB`,
      success
    };
    
    if (success) {
      this.info(`Image uploaded successfully`, meta);
    } else {
      this.error(`Image upload failed`, meta);
    }
  }

  logGeminiRequest(type, success = true, responseTime = null) {
    const meta = {
      type,
      success,
      responseTime: responseTime ? `${responseTime}ms` : null
    };
    
    if (success) {
      this.info(`Gemini API request successful`, meta);
    } else {
      this.error(`Gemini API request failed`, meta);
    }
  }
}

module.exports = new Logger();




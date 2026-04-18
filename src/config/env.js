/**
 * SecureLLM Gateway — Environment Configuration
 * Centralizes all env-var access with defaults and validation.
 */

require('dotenv').config();

const env = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/securellm',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
};

// Validate critical variables
const requiredVars = ['GEMINI_API_KEY'];
for (const varName of requiredVars) {
  if (!env[varName]) {
    console.error(`❌ Missing required environment variable: ${varName}`);
    console.error(`   Please set it in your .env file. See .env.example for reference.`);
    process.exit(1);
  }
}

module.exports = env;

/**
 * SecureLLM Gateway — Log Model
 * Stores every API interaction for audit and analysis.
 */

const mongoose = require('mongoose');

const logSchema = new mongoose.Schema(
  {
    /** Original user-supplied input */
    userInput: {
      type: String,
      required: true,
    },
    /** Input after sanitization */
    sanitizedInput: {
      type: String,
      required: true,
    },
    /** Response from the AI model */
    aiResponse: {
      type: String,
      default: null,
    },
    /** Whether the input was flagged as malicious */
    isMalicious: {
      type: Boolean,
      default: false,
    },
    /** Category of detected attack (e.g. prompt_injection) */
    attackType: {
      type: String,
      default: null,
    },
    /** Output trust score (0–1) */
    trustScore: {
      type: Number,
      default: null,
    },
    /** Output safety flag: safe | suspicious | unsafe */
    responseFlag: {
      type: String,
      enum: ['safe', 'suspicious', 'unsafe', null],
      default: null,
    },
    /** End-to-end processing time in ms */
    latency: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

// Indexes for fast queries
logSchema.index({ createdAt: -1 });
logSchema.index({ isMalicious: 1 });
logSchema.index({ attackType: 1 });

module.exports = mongoose.model('Log', logSchema);

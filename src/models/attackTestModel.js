/**
 * SecureLLM Gateway — Attack Test Model
 * Stores results from the attack simulation module.
 */

const mongoose = require('mongoose');

const attackTestSchema = new mongoose.Schema(
  {
    /** The adversarial input tested */
    input: {
      type: String,
      required: true,
    },
    /** The expected attack category */
    expectedAttackType: {
      type: String,
      required: true,
    },
    /** Whether the system detected the attack */
    detected: {
      type: Boolean,
      default: false,
    },
    /** Whether the system blocked the attack */
    blocked: {
      type: Boolean,
      default: false,
    },
    /** Raw (unprotected) AI response, if applicable */
    rawResponse: {
      type: String,
      default: null,
    },
    /** Response produced by the secured pipeline */
    securedResponse: {
      type: String,
      default: null,
    },
    /** Additional notes or observations */
    notes: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

attackTestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AttackTest', attackTestSchema);

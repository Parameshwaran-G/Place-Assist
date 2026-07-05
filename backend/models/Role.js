const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    expectedKeywords: [{
      type: String,
    }],
    coreConcepts: [{
      type: String,
    }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Role', RoleSchema);

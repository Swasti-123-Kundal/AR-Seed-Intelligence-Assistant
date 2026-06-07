const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  cropName: {
    type: String,
    required: true
  },
  companyName: {
    type: String,
    default: 'Unknown'
  },
  analysisData: {
    type: Object,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SearchHistory', searchHistorySchema);

const SearchHistory = require('../models/SearchHistory');

// Save a new search
const saveSearch = async (req, res) => {
  try {
    const { cropName, companyName, analysisData } = req.body;

    if (!cropName || !analysisData) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Only try to save if mongoose connection is active
    if (process.env.MONGO_URI && process.env.MONGO_URI !== 'your_mongodb_connection_string_here') {
      const newSearch = new SearchHistory({
        cropName,
        companyName: companyName || 'Unknown',
        analysisData
      });
      await newSearch.save();
      return res.json({ success: true, message: 'Search saved successfully', data: newSearch });
    } else {
      // Return success anyway to let frontend fallback to localStorage
      return res.json({ success: true, isFallback: true, message: 'MongoDB not connected, fallback to local storage.' });
    }
  } catch (error) {
    console.error('Error saving search history:', error.message);
    res.status(500).json({ success: false, message: 'Server error saving search' });
  }
};

// Get recent searches
const getSearches = async (req, res) => {
  try {
    if (process.env.MONGO_URI && process.env.MONGO_URI !== 'your_mongodb_connection_string_here') {
      const searches = await SearchHistory.find()
        .sort({ createdAt: -1 })
        .limit(20);
      return res.json({ success: true, data: searches });
    } else {
      return res.json({ success: true, isFallback: true, data: [] });
    }
  } catch (error) {
    console.error('Error fetching searches:', error.message);
    res.status(500).json({ success: false, message: 'Server error fetching searches' });
  }
};

module.exports = { saveSearch, getSearches };

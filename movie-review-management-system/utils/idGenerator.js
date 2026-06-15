/**
 * ID Generator Utility
 * Generates unique integer IDs for movie reviews by analyzing current records.
 */

/**
 * Generates a unique integer ID based on existing items in the collection.
 * 
 * @param {Array} items - Array of existing movie objects
 * @returns {number} The next unique integer ID (minimum 1)
 */
function generateId(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return 1;
  }
  
  // Extract all numeric IDs
  const ids = items
    .map(item => Number(item.id))
    .filter(id => !isNaN(id));
    
  if (ids.length === 0) {
    return 1;
  }
  
  // Find maximum ID and increment by 1
  return Math.max(...ids) + 1;
}

module.exports = {
  generateId
};

/**
 * Movie Validator Utility
 * Provides backend validation schemas to verify inputs for Movie CRUD operations.
 */

/**
 * Validates movie data fields before insertion or updating.
 * 
 * @param {object} data - Raw request payload parsed from body
 * @returns {object} { isValid: boolean, errors: string[] }
 */
function validateMovie(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { 
      isValid: false, 
      errors: ['Payload is missing or is not a valid JSON object.'] 
    };
  }

  const { title, genre, year, rating, review } = data;

  // Title Validation
  if (title === undefined || title === null || typeof title !== 'string' || title.trim() === '') {
    errors.push('Title is required and must be a non-empty string.');
  }

  // Genre Validation
  if (genre === undefined || genre === null || typeof genre !== 'string' || genre.trim() === '') {
    errors.push('Genre is required and must be a non-empty string.');
  }

  // Release Year Validation
  const currentYear = new Date().getFullYear();
  const numericYear = Number(year);
  if (year === undefined || year === null || isNaN(numericYear)) {
    errors.push('Release Year is required and must be a valid number.');
  } else if (!Number.isInteger(numericYear) || numericYear < 1888 || numericYear > currentYear + 5) {
    errors.push(`Release Year must be a round integer between 1888 and ${currentYear + 5}.`);
  }

  // Rating Validation
  const numericRating = Number(rating);
  if (rating === undefined || rating === null || isNaN(numericRating)) {
    errors.push('Rating is required and must be a valid number.');
  } else if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 10) {
    errors.push('Rating must be an integer score ranging from 1 to 10.');
  }

  // Review Validation
  if (review === undefined || review === null || typeof review !== 'string' || review.trim() === '') {
    errors.push('Review is required and must contain descriptive text.');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = {
  validateMovie
};

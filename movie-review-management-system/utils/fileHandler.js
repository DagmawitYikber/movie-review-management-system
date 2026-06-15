/**
 * File Handler Utility
 * Handles asynchronous file operations for reading and writing data with error tolerance.
 */

const fs = require('fs').promises;
const path = require('path');

// Target file path for the movies collection
const FILE_PATH = path.join(__dirname, '..', 'data', 'movies.json');

/**
 * Ensures that the data directory and movies.json file exist.
 * If the directory is missing, it is created.
 * If the file is missing, it is initialized with an empty array.
 */
async function ensureFileExists() {
  const dirPath = path.dirname(FILE_PATH);
  
  try {
    // Create standard data directoy if it doesn't exist
    await fs.mkdir(dirPath, { recursive: true });
  } catch (err) {
    if (err.code !== 'EEXIST') {
      console.error('Error creating data directory:', err);
      throw err;
    }
  }

  try {
    // Check if file is accessible
    await fs.access(FILE_PATH);
  } catch (_) {
    // Initialize file with an empty JSON array if missing or unreadable
    await fs.writeFile(FILE_PATH, JSON.stringify([], null, 2), 'utf8');
    console.log('Initialized movies.json file at:', FILE_PATH);
  }
}

/**
 * Reads all movie records from the JSON file.
 * @returns {Promise<Array>} A promise that resolves to the array of movies
 */
async function readMovies() {
  try {
    await ensureFileExists();
    const data = await fs.readFile(FILE_PATH, 'utf8');
    return JSON.parse(data.trim() || '[]');
  } catch (err) {
    console.error('Error reading movies file:', err);
    return [];
  }
}

/**
 * Writes an array of movie records to the JSON file.
 * @param {Array} movies - The movies array to persist
 * @returns {Promise<void>}
 */
async function writeMovies(movies) {
  try {
    await ensureFileExists();
    await fs.writeFile(FILE_PATH, JSON.stringify(movies, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing movies file:', err);
    throw err;
  }
}

module.exports = {
  readMovies,
  writeMovies
};

/**
 * Movie Routes Handler (REST API Router Controller)
 * Manages the routing, manual body parsing, parameters extraction, 
 * and database-equivalent JSON I/O for movie operations.
 */

const fileHandler = require('../utils/fileHandler');
const responseHandler = require('../utils/responseHandler');
const idGenerator = require('../utils/idGenerator');
const validator = require('../utils/validator');

/**
 * Parses and processes raw incoming client requests for /movies routes.
 * 
 * @param {object} req - Client request object
 * @param {object} res - Server response object
 * @returns {Promise<boolean>} Resolves to true if route was matched and processed, false otherwise
 */
async function handleMovieRoutes(req, res) {
  const url = req.url;
  const method = req.method;

  // Regular expression to parse:
  // - GET /movies
  // - POST /movies
  // - GET /movies/:id
  // - PUT /movies/:id
  // - DELETE /movies/:id
  const moviePathRegex = /^\/movies(?:\/([^\/]+))?$/;
  const match = url.match(moviePathRegex);

  // If URL does not target movie routes, return false
  if (!match) {
    return false;
  }

  // Extract ID param if presented in route. e.g. "/movies/12" -> "12"
  const idParam = match[1];

  try {
    // -------------------------------------------------------------
    // 1. READ ALL MOVIES: GET /movies
    // -------------------------------------------------------------
    if (method === 'GET' && !idParam) {
      const movies = await fileHandler.readMovies();
      responseHandler.sendSuccess(res, 200, 'Movies retrieved successfully', movies);
      return true;
    }

    // -------------------------------------------------------------
    // 2. READ SINGLE MOVIE BY ID: GET /movies/:id
    // -------------------------------------------------------------
    if (method === 'GET' && idParam) {
      const id = Number(idParam);
      if (isNaN(id)) {
        responseHandler.sendError(res, 400, 'Invalid Movie ID payload. Crucial identifier must be an integer.');
        return true;
      }
      
      const movies = await fileHandler.readMovies();
      const movie = movies.find(m => m.id === id);
      
      if (!movie) {
        responseHandler.sendError(res, 404, `Movie with ID ${id} cannot be found.`);
        return true;
      }
      
      responseHandler.sendSuccess(res, 200, 'Movie retrieved successfully', movie);
      return true;
    }

    // -------------------------------------------------------------
    // 3. CREATE NEW MOVIE: POST /movies
    // -------------------------------------------------------------
    if (method === 'POST' && !idParam) {
      let body;
      try {
        body = await parseRequestBody(req);
      } catch (err) {
        responseHandler.sendError(res, 400, 'Invalid JSON body format in request payload.');
        return true;
      }

      // Check fields validation rules
      const validation = validator.validateMovie(body);
      if (!validation.isValid) {
        responseHandler.sendError(res, 400, `Validation Failed: ${validation.errors.join(' ')}`);
        return true;
      }

      const movies = await fileHandler.readMovies();
      const nextId = idGenerator.generateId(movies);
      
      const newMovie = {
        id: nextId,
        title: body.title.trim(),
        genre: body.genre.trim(),
        year: Number(body.year),
        rating: Number(body.rating),
        review: body.review.trim()
      };

      movies.push(newMovie);
      await fileHandler.writeMovies(movies);

      responseHandler.sendSuccess(res, 201, 'Movie review posted successfully', newMovie);
      return true;
    }

    // -------------------------------------------------------------
    // 4. UPDATE MOVIE BY ID: PUT /movies/:id
    // -------------------------------------------------------------
    if (method === 'PUT' && idParam) {
      const id = Number(idParam);
      if (isNaN(id)) {
        responseHandler.sendError(res, 400, 'Invalid Movie ID payload. Crucial identifier must be an integer.');
        return true;
      }

      let body;
      try {
        body = await parseRequestBody(req);
      } catch (err) {
        responseHandler.sendError(res, 400, 'Invalid JSON body format in request payload.');
        return true;
      }

      // Check fields validation rules
      const validation = validator.validateMovie(body);
      if (!validation.isValid) {
        responseHandler.sendError(res, 400, `Validation Failed: ${validation.errors.join(' ')}`);
        return true;
      }

      const movies = await fileHandler.readMovies();
      const index = movies.findIndex(m => m.id === id);
      
      if (index === -1) {
        responseHandler.sendError(res, 404, `Movie with ID ${id} cannot be found to update.`);
        return true;
      }

      const updatedMovie = {
        id: id,
        title: body.title.trim(),
        genre: body.genre.trim(),
        year: Number(body.year),
        rating: Number(body.rating),
        review: body.review.trim()
      };

      movies[index] = updatedMovie;
      await fileHandler.writeMovies(movies);

      responseHandler.sendSuccess(res, 200, 'Movie review updated successfully', updatedMovie);
      return true;
    }

    // -------------------------------------------------------------
    // 5. DELETE MOVIE BY ID: DELETE /movies/:id
    // -------------------------------------------------------------
    if (method === 'DELETE' && idParam) {
      const id = Number(idParam);
      if (isNaN(id)) {
        responseHandler.sendError(res, 400, 'Invalid Movie ID payload. Crucial identifier must be an integer.');
        return true;
      }

      const movies = await fileHandler.readMovies();
      const index = movies.findIndex(m => m.id === id);
      
      if (index === -1) {
        responseHandler.sendError(res, 404, `Movie with ID ${id} cannot be found to delete.`);
        return true;
      }

      const deletedMovie = movies.splice(index, 1)[0];
      await fileHandler.writeMovies(movies);

      responseHandler.sendSuccess(res, 200, 'Movie review deleted successfully', deletedMovie);
      return true;
    }

    // matched path but unsupported method
    responseHandler.sendError(res, 405, `HTTP Method ${method} is not supported for /movies routes.`);
    return true;

  } catch (err) {
    console.error('Routing engine processing error:', err);
    responseHandler.sendError(res, 500, 'Internal Server Error occurred during routing.');
    return true;
  }
}

/**
 * Manually consumes and parses raw Node.js stream chunks containing request JSON bodies.
 * 
 * @param {object} req - Client request stream
 * @returns {Promise<object>} Resolves to parsed JSON object
 */
function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let rawBody = '';
    
    req.on('data', chunk => {
      rawBody += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        resolve(rawBody ? JSON.parse(rawBody) : {});
      } catch (err) {
        reject(err);
      }
    });
    
    req.on('error', err => {
      reject(err);
    });
  });
}

module.exports = {
  handleMovieRoutes
};

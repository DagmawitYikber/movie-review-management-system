/**
 * CineRate - Vanilla JavaScript Frontend Router & Controller
 * Implements full AJAX CRUD workflows using native fetch APIs and zero-dependencies.
 * Manages dual-form validations, toast notifications, state synchronizations, and live metrics calculations.
 */

// Global State
let moviesState = [];

// DOM Element Registry
const DOM = {
  // Stats
  totalCount: document.getElementById('total-count'),
  averageRating: document.getElementById('average-rating'),
  
  // Forms & Modals
  addForm: document.getElementById('add-movie-form'),
  editForm: document.getElementById('edit-movie-form'),
  editModal: document.getElementById('edit-modal'),
  modalClose: document.getElementById('modal-close'),
  btnCancelEdit: document.getElementById('btn-cancel-edit'),
  
  // Inputs (Add)
  title: document.getElementById('title'),
  genre: document.getElementById('genre'),
  year: document.getElementById('year'),
  rating: document.getElementById('rating'),
  ratingVal: document.getElementById('rating-val'),
  review: document.getElementById('review'),
  btnSubmit: document.getElementById('btn-submit'),
  
  // Inputs (Edit)
  editId: document.getElementById('edit-id'),
  editTitle: document.getElementById('edit-title'),
  editGenre: document.getElementById('edit-genre'),
  editYear: document.getElementById('edit-year'),
  editRating: document.getElementById('edit-rating'),
  editRatingVal: document.getElementById('edit-rating-val'),
  editReview: document.getElementById('edit-review'),
  btnUpdateSubmit: document.getElementById('btn-update-submit'),

  // List & Search Filters
  searchInput: document.getElementById('search-input'),
  genreFilter: document.getElementById('genre-filter'),
  moviesGrid: document.getElementById('movies-grid'),
  loadingState: document.getElementById('loading-state'),
  emptyState: document.getElementById('empty-state'),
  
  // Custom Toast
  toast: document.getElementById('toast'),
  toastMessage: document.getElementById('toast-message'),
  btnDownloadCSV: document.getElementById('btn-download-csv')
};

// Target API Root Configuration
const API_URL = '/movies';

// Initialize Page Controls
document.addEventListener('DOMContentLoaded', () => {
  // Initial database sync
  fetchMovies();

  // Slider controls display binders
  DOM.rating.addEventListener('input', (e) => {
    DOM.ratingVal.textContent = e.target.value;
  });
  DOM.editRating.addEventListener('input', (e) => {
    DOM.editRatingVal.textContent = e.target.value;
  });

  // Search and Genre filter bindings
  DOM.searchInput.addEventListener('input', applyFilters);
  DOM.genreFilter.addEventListener('change', applyFilters);

  // CSV Export trigger
  if (DOM.btnDownloadCSV) {
    DOM.btnDownloadCSV.addEventListener('click', handleDownloadCSV);
  }

  // Form Submit Listeners
  DOM.addForm.addEventListener('submit', handleAddSubmit);
  DOM.editForm.addEventListener('submit', handleEditSubmit);

  // Modal Closers
  DOM.modalClose.addEventListener('click', closeEditModal);
  DOM.btnCancelEdit.addEventListener('click', closeEditModal);
  
  // Close modal on escape or clicking outside content card
  DOM.editModal.addEventListener('click', (e) => {
    if (e.target === DOM.editModal) closeEditModal();
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !DOM.editModal.classList.contains('hidden')) {
      closeEditModal();
    }
  });
});

/**
 * Syncs the local frontend model with the server movies.json catalog.
 */
async function fetchMovies() {
  toggleLoading(true);
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    
    const payload = await response.json();
    if (payload.success) {
      moviesState = payload.data || [];
      renderMovies(moviesState);
      calculateMetrics();
    } else {
      showToast(payload.message || 'Error occurred fetching movies', 'error');
    }
  } catch (err) {
    console.error('Fetch operation error:', err);
    showToast('Failed to connect to the Movie review database server.', 'error');
    toggleEmptyState(true);
  } finally {
    toggleLoading(false);
  }
}

/**
 * Calculates and updates general dashboard counters.
 */
function calculateMetrics() {
  const count = moviesState.length;
  DOM.totalCount.textContent = count;
  
  if (count === 0) {
    DOM.averageRating.textContent = '0.0';
    return;
  }
  
  const sum = moviesState.reduce((total, movie) => total + Number(movie.rating), 0);
  const avg = Math.round((sum / count) * 10) / 10;
  DOM.averageRating.textContent = avg.toFixed(1);
}

/**
 * Renders an array of movies into the catalog list grid.
 * 
 * @param {Array} movies - Subset of movie collections to render
 */
function renderMovies(movies) {
  DOM.moviesGrid.innerHTML = '';
  
  if (movies.length === 0) {
    toggleEmptyState(true);
    return;
  }
  
  toggleEmptyState(false);
  
  movies.forEach(movie => {
    const movieCard = document.createElement('article');
    movieCard.className = 'movie-card';
    movieCard.id = `movie-card-${movie.id}`;
    
    // Generate star indicators dynamically
    let starRow = '';
    const ratingScore = Math.round(movie.rating);
    for (let i = 1; i <= 10; i++) {
      if (i <= ratingScore) {
        starRow += '★';
      } else {
        starRow += '☆';
      }
    }

    movieCard.innerHTML = `
      <div class="movie-card-header">
        <div class="movie-meta-wrap">
          <h3 class="movie-card-title">${escapeHtml(movie.title)}</h3>
          <div class="movie-sub">
            <span>${escapeHtml(movie.genre)}</span>
            <span class="bullet">•</span>
            <span>Released: ${movie.year}</span>
          </div>
        </div>
        <div class="movie-card-rating" title="Rating score: ${movie.rating} out of 10">
          <span>${parseFloat(movie.rating).toFixed(0)}</span>/10 <span style="font-size: 10px;">⭐</span>
        </div>
      </div>
      
      <div class="movie-card-body">
        <p class="movie-review-txt">
          "${escapeHtml(movie.review)}"
        </p>
        <div class="movie-card-actions">
          <button class="card-btn card-btn-edit" onclick="openEditModal(${movie.id})">Edit</button>
          <button class="card-btn card-btn-delete" onclick="handleDeleteMovie(${movie.id})">Delete</button>
        </div>
      </div>
    `;
    
    DOM.moviesGrid.appendChild(movieCard);
  });
}

/**
 * Processes live-search filtering against fields.
 */
function applyFilters() {
  const query = DOM.searchInput.value.toLowerCase().trim();
  const selectedGenre = DOM.genreFilter.value;
  
  const filtered = moviesState.filter(movie => {
    // Check search phrase matching
    const matchesQuery = 
      movie.title.toLowerCase().includes(query) || 
      movie.genre.toLowerCase().includes(query) || 
      movie.review.toLowerCase().includes(query) ||
      String(movie.year).includes(query);
      
    // Check filter genre dropdown match
    const matchesGenre = selectedGenre === 'All' || movie.genre === selectedGenre;
    
    return matchesQuery && matchesGenre;
  });
  
  renderMovies(filtered);
}

/**
 * Handles movie review form submission.
 */
async function handleAddSubmit(e) {
  e.preventDefault();
  
  // Client validation
  const validation = validateForm({
    title: DOM.title.value,
    genre: DOM.genre.value,
    year: DOM.year.value,
    rating: DOM.rating.value,
    review: DOM.review.value
  }, 'add');

  if (!validation.isValid) return;

  // Set loading state on button
  setButtonLoading(DOM.btnSubmit, true);

  const payload = {
    title: DOM.title.value,
    genre: DOM.genre.value,
    year: parseInt(DOM.year.value, 10),
    rating: parseInt(DOM.rating.value, 10),
    review: DOM.review.value
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    
    if (result.success) {
      showToast('A cool movie review was successfully posted!', 'success');
      DOM.addForm.reset();
      DOM.ratingVal.textContent = '8'; // Restore slider default indicator
      DOM.rating.value = '8';
      
      // Sync list
      fetchMovies();
    } else {
      showToast(result.message || 'Failed to post movie review.', 'error');
    }
  } catch (err) {
    console.error('Post network error:', err);
    showToast('Failed to communicate with Server POST endpoint.', 'error');
  } finally {
    setButtonLoading(DOM.btnSubmit, false);
  }
}

/**
 * Opens and pre-populates details into the Editor Modal.
 * 
 * @param {number} id - Target movie ID to edit
 */
async function openEditModal(id) {
  const target = moviesState.find(m => m.id === id);
  if (!target) {
    showToast('Cannot locate requested review data.', 'error');
    return;
  }

  // Populate form fields
  DOM.editId.value = target.id;
  DOM.editTitle.value = target.title;
  DOM.editGenre.value = target.genre;
  DOM.editYear.value = target.year;
  DOM.editRating.value = target.rating;
  DOM.editRatingVal.textContent = target.rating;
  DOM.editReview.value = target.review;

  // Clear previous validation error prompts
  clearValidationErrors('edit');

  // Trigger modal opacity animation
  DOM.editModal.classList.remove('hidden');
}

/**
 * Handles edit modal form submission.
 */
async function handleEditSubmit(e) {
  e.preventDefault();
  
  const idValue = DOM.editId.value;
  const payload = {
    title: DOM.editTitle.value,
    genre: DOM.editGenre.value,
    year: DOM.editYear.value,
    rating: DOM.editRating.value,
    review: DOM.editReview.value
  };

  // Perform validations
  const validation = validateForm(payload, 'edit');
  if (!validation.isValid) return;

  setButtonLoading(DOM.btnUpdateSubmit, true);

  try {
    const response = await fetch(`${API_URL}/${idValue}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: payload.title,
        genre: payload.genre,
        year: parseInt(payload.year, 10),
        rating: parseInt(payload.rating, 10),
        review: payload.review
      })
    });

    const result = await response.json();
    
    if (result.success) {
      showToast('The movie review revisions were saved!', 'success');
      closeEditModal();
      fetchMovies();
    } else {
      showToast(result.message || 'Failed to apply update.', 'error');
    }
  } catch (err) {
    console.error('Update network error:', err);
    showToast('Network error while processing update request.', 'error');
  } finally {
    setButtonLoading(DOM.btnUpdateSubmit, false);
  }
}

/**
 * Dispatches a delete request to remove a movie review.
 * 
 * @param {number} id - Target movie ID to delete
 */
async function handleDeleteMovie(id) {
  const target = moviesState.find(m => m.id === id);
  if (!target) return;

  const confirmation = confirm(`Are you sure you want to permanently delete your review for "${target.title}"?`);
  if (!confirmation) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    
    const result = await response.json();
    
    if (result.success) {
      showToast('Movie review was permanently removed.', 'success');
      fetchMovies();
    } else {
      showToast(result.message || 'Could not delete review.', 'error');
    }
  } catch (err) {
    console.error('Delete network error:', err);
    showToast('Failed to communicate with Server DELETE endpoint.', 'error');
  }
}

/**
 * Closes the Edit modal.
 */
function closeEditModal() {
  DOM.editModal.classList.add('hidden');
}

/**
 * Client-Side validation engine matching backend schema constraints.
 * 
 * @param {object} data - Field data to validate
 * @param {string} prefix - 'add' or 'edit' to bind error placeholders correctly
 * @returns {object} { isValid: boolean }
 */
function validateForm(data, prefix) {
  let isValid = true;
  clearValidationErrors(prefix);

  const currentYear = new Date().getFullYear();

  // Validate Title
  if (!data.title || data.title.trim() === '') {
    showInputFieldError(`${prefix}-title`, 'Title is a mandatory field.', prefix);
    isValid = false;
  }

  // Validate Genre
  if (!data.genre || data.genre.trim() === '') {
    showInputFieldError(`${prefix}-genre`, 'Please select a valid genre.', prefix);
    isValid = false;
  }

  // Validate Year
  const numYear = Number(data.year);
  if (!data.year || isNaN(numYear)) {
    showInputFieldError(`${prefix}-year`, 'Release Year is a mandatory field.', prefix);
    isValid = false;
  } else if (!Number.isInteger(numYear) || numYear < 1888 || numYear > currentYear + 5) {
    showInputFieldError(`${prefix}-year`, `Year must be an integer between 1888 and ${currentYear + 5}.`, prefix);
    isValid = false;
  }

  // Validate Rating Score
  const numRating = Number(data.rating);
  if (!data.rating || isNaN(numRating) || !Number.isInteger(numRating) || numRating < 1 || numRating > 10) {
    showInputFieldError(`${prefix}-rating`, 'Select valid rating score (1-10).', prefix);
    isValid = false;
  }

  // Validate Review Card text
  if (!data.review || data.review.trim() === '') {
    showInputFieldError(`${prefix}-review`, 'A review write-up is required.', prefix);
    isValid = false;
  }

  return { isValid };
}

/**
 * Interjects helpful validation errors underneath input components.
 */
function showInputFieldError(elementId, message, prefix) {
  const errorContainer = document.getElementById(`${elementId}-error`);
  const inputComponent = document.getElementById(elementId);
  
  if (errorContainer) {
    errorContainer.textContent = message;
    errorContainer.style.opacity = '1';
  }
  
  if (inputComponent) {
    inputComponent.style.borderColor = 'var(--error-color)';
  }
}

/**
 * Wipes out any hanging validation errors.
 */
function clearValidationErrors(prefix) {
  const errorFields = ['title', 'genre', 'year', 'rating', 'review'];
  errorFields.forEach(field => {
    const errorContainer = document.getElementById(`${prefix}-${field}-error`);
    const inputComponent = document.getElementById(`${prefix}-${field}`);
    
    if (errorContainer) {
      errorContainer.textContent = '';
    }
    if (inputComponent) {
      inputComponent.style.borderColor = '';
    }
  });
}

/**
 * Triggers responsive customized Toast Notifications banner.
 * 
 * @param {string} message - Msg to display
 * @param {string} type - 'success' or 'error'
 */
function showToast(message, type = 'success') {
  DOM.toastMessage.textContent = message;
  
  DOM.toast.className = 'toast'; // reset classes
  DOM.toast.classList.add('show', type);
  
  const iconSpan = DOM.toast.querySelector('.toast-icon');
  if (iconSpan) {
    iconSpan.textContent = type === 'success' ? '✓' : '⚠️';
  }

  // Set timeout callback to hide after 3.8s
  setTimeout(() => {
    DOM.toast.classList.remove('show');
  }, 3800);
}

/**
 * Simple safety escape logic to mitigate XSS injections.
 */
function escapeHtml(unsafe) {
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Toggles loader displays.
 */
function toggleLoading(isLoading) {
  if (isLoading) {
    DOM.loadingState.classList.remove('hidden');
    DOM.moviesGrid.classList.add('hidden');
  } else {
    DOM.loadingState.classList.add('hidden');
    DOM.moviesGrid.classList.remove('hidden');
  }
}

/**
 * Toggles empty list displays.
 */
function toggleEmptyState(showEmpty) {
  if (showEmpty) {
    DOM.emptyState.classList.remove('hidden');
    DOM.moviesGrid.classList.add('hidden');
  } else {
    DOM.emptyState.classList.add('hidden');
    DOM.moviesGrid.classList.remove('hidden');
  }
}

/**
 * Manages loading triggers on button components.
 */
function setButtonLoading(buttonEl, isLoading) {
  const textEl = buttonEl.querySelector('.btn-text');
  const loaderEl = buttonEl.querySelector('.btn-loader');
  
  if (isLoading) {
    buttonEl.disabled = true;
    buttonEl.style.opacity = '0.75';
    if (textEl) textEl.classList.add('hidden');
    if (loaderEl) loaderEl.classList.remove('hidden');
  } else {
    buttonEl.disabled = false;
    buttonEl.style.opacity = '';
    if (textEl) textEl.classList.remove('hidden');
    if (loaderEl) loaderEl.classList.add('hidden');
  }
}

/**
 * Fetches all movie review records from the server API, converts the payload 
 * into a formatted CSV, and triggers browser local file download.
 */
async function handleDownloadCSV() {
  if (!DOM.btnDownloadCSV) return;

  setButtonLoading(DOM.btnDownloadCSV, true);
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
    
    const payload = await response.json();
    if (payload.success && Array.isArray(payload.data)) {
      const movies = payload.data;
      if (movies.length === 0) {
        showToast('No movie reviews available to download.', 'error');
        return;
      }
      
      const csvContent = convertToCSV(movies);
      triggerFileDownload(csvContent, 'movie_reviews_catalog.csv');
      showToast('Successfully downloaded Movie reviews CSV file!', 'success');
    } else {
      showToast(payload.message || 'Error fetching reviews database for download', 'error');
    }
  } catch (err) {
    console.error('CSV Download operation error:', err);
    showToast('Failed to download Movie review records from server.', 'error');
  } finally {
    setButtonLoading(DOM.btnDownloadCSV, false);
  }
}

/**
 * Converts movie reviews list to structured CSV content.
 * Handles escaping strings that contain double quotes, commas, and newlines.
 * 
 * @param {Array} data - Movie reviews dataset
 * @returns {string} Fully escaped and structured CSV content
 */
function convertToCSV(data) {
  const headers = ['ID', 'Title', 'Genre', 'Year', 'Rating', 'Review', 'Created At'];
  const keys = ['id', 'title', 'genre', 'year', 'rating', 'review', 'createdAt'];
  
  const csvRows = [headers.join(',')];
  
  for (const item of data) {
    const values = keys.map(key => {
      let val = item[key];
      if (val === undefined || val === null) {
        val = '';
      }
      // Clean string value
      const valStr = String(val);
      // Double up any quotes to escape properly in CSV
      const escaped = valStr.replace(/"/g, '""');
      // Wrap everything in quotes to ensure commas and newlines don't break columns
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\r\n');
}

/**
 * Creates dynamic anchor link elements and triggers standard browser downloads.
 * 
 * @param {string} content - Raw content payload
 * @param {string} filename - Filename target
 */
function triggerFileDownload(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

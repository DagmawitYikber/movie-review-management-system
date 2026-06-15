# CineRate | Pure Node.js REST API Movie Review Journal

A complete, submission-ready web application designed and implemented as a terminal assignment for **Web II: Client-Server Architecture**. 

CineRate is a robust full-stack Movie Review Management System written in strict vanilla architectures.

---

## ══════════════════════════════════════════════
## PROJECT OBJECTIVE
## ══════════════════════════════════════════════

The objective of this project is to build a complete CRUD REST API web application using zero external dependencies or wrappers, highlighting raw client-server communications.

*   **Frontend:** HTML5, CSS3 Variables & Flex/Grid, Vanilla JS (AJAX via Fetch API)
*   **Backend:** Node.js using **ONLY** the native `http` module and `fs` (file system) modules.
*   **Storage:** Local flat JSON document file (`data/movies.json`).
*   **Absolute Restrictions Met:** No Express, No Axios, No MongoDB, No Mongoose, No SQL, No ORM, No external packages. Only pure Node.js built-ins.

---

## 🚀 Key Features

### 1. Robust RESTful CRUD Backend:
*   **CREATE:** Post new film reviews with title, genre, year, rating, and descriptive review content.
*   **READ:** Retrieve the complete catalog structure, or fetch individual items by identifier.
*   **UPDATE:** Revise scoring, reviews, or metadata for any movie record by ID.
*   **DELETE:** Remove reviews from the catalog seamlessly.

### 2. Standardized JSON Database:
*   Persists reviews inside a local, readable, formatted `data/movies.json` file.
*   Self-correcting: Automatic folder creations and file initialization with empty structures on cold boot if missing.
*   Clean transactional state updates using asynchronous `fs.promises` to prevent server thread blocking.

### 3. Beautiful Responsive Client UI:
*   **Modern Cinematic Theme:** Implements high-end glassmorphism styling, clean modern typography pairings (`Space Grotesk` headers with `Inter` text), glowing star ratings, and smooth page and element animations.
*   **Live Metrics Board:** Live-calculates and displays total posts and the aggregate score of all movie reviews on-the-fly.
*   **Live Universal Filtering:** Instantly filters active reviews matching search keywords (titles, genres, reviews structure) and specific genre dropdown choices.
*   **Actionable Update Modals:** Responsive overlays allowing complete movie record modifications.
*   **Double-gated Input Validations:** Matches and runs detailed validations in both client and backend servers (e.g., verifying films are within legal cinematic timelines starting from the year 1888).
*   **Animated States:** Integrated CSS loaders and custom animated Toast success/failure banners.

---

## 📁 Folder Structure

The project has been architected to keep a clean separation of concerns:

```text
movie-review-api/
│
├── server.js                      # HTTP Server Entry-Point & Static File Router
│
├── package.json                   # Host Scripts Configuration
│
├── data/
│   └── movies.json                # Persisted Movie Records (Database File)
│
├── public/                        # Client static assets directory
│   ├── index.html                 # Main Frontend Layout
│   ├── css/
│   │   └── style.css              # Custom Theme Stylesheet (Variables & Responsive Grid)
│   └── js/
│       └── app.js                 # Vanilla DOM JS & AJAX Fetch Service
│
├── utils/                         # Isolated single-responsibility helpers
│   ├── fileHandler.js             # Asynchronous JSON file I/O operations
│   ├── responseHandler.js         # HTTP header & response content wrappers
│   ├── idGenerator.js             # Unique integer ID auto-increment manager
│   └── validator.js               # Movie schema integrity validation criteria
│
├── routes/
│   └── movieRoutes.js             # REST API Controller Routing Engine
│
└── README.md                      # Comprehensive Assignment Documentation
```

---

## ⚙️ Installation & Setup

1.  **System Requirements:**
    *   Node.js (v16.0.0 or higher recommended)
    *   Any modern internet browser

2.  **Download & Extract:**
    *   Extract project zip contents or clone repository into your targeted workstation directory:
    ```bash
    cd movie-review-api
    ```

3.  **No Package Installations Required:**
    The application runs purely on native APIs, meaning you do not have to double-install packages. However, to boot via script triggers:
    ```bash
    npm run dev
    ```

---

## 🏃 Running Instructions

To launch the system, open your terminal context and run the following command from the root directory:

```bash
node server.js
```

Or run via the NPM script:
```bash
npm run dev
```

### Accessing the Portal:
Once started, the server begins listening for requests. Open your favorite web browser and navigate directly to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 📡 API Endpoints Specifications

All request formats, successful payloads, and error codes communicate via JSON.

| Method | Endpoint | Description | Status Code (Success) | Status Code (Error) |
|---|---|---|---|---|
| **GET** | `/movies` | Retrieves all registered movie reviews | `200 OK` | `500 Server Error` |
| **GET** | `/movies/:id` | Fetches a single review by id | `200 OK` | `404 Not Found`, `400 Bad Request` |
| **POST** | `/movies` | Creates a new movie review entry | `201 Created` | `400 Bad Request` |
| **PUT** | `/movies/:id` | Updates an existing review by id | `200 OK` | `404 Not Found`, `400 Bad Request` |
| **DELETE** | `/movies/:id` | Deletes a movie review by id | `200 OK` | `404 Not Found`, `400 Bad Request` |

---

## 🧼 API Handshake Format Examples

### 1. Creating a Movie Review (POST `/movies`)
*   **Body Input:**
    ```json
    {
      "title": "Gladiator",
      "genre": "Action",
      "year": 2000,
      "rating": 9,
      "review": "An epic saga of revenge and classic survival. The performances and battle sequences are incredible!"
    }
    ```
*   **Successful Response (Status: `201 Created`):**
    ```json
    {
      "success": true,
      "message": "Movie review posted successfully",
      "data": {
        "id": 5,
        "title": "Gladiator",
        "genre": "Action",
        "year": 2000,
        "rating": 9,
        "review": "An epic saga of revenge and classic survival. The performances and battle sequences are incredible!"
      }
    }
    ```

### 2. Error Response Structure (Status: `400 Bad Request`)
*   **Payload Trigger (e.g., Year is too low or Rating is higher than 10):**
    ```json
    {
      "success": false,
      "message": "Validation Failed: Release Year must be a round integer between 1888 and 2031. Rating must be an integer score ranging from 1 to 10."
    }
    ```

### 3. Fetching All Movies (GET `/movies`)
*   **Successful Response (Status: `200 OK`):**
    ```json
    {
      "success": true,
      "message": "Movies retrieved successfully",
      "data": [
        {
          "id": 1,
          "title": "Inception",
          "genre": "Sci-Fi",
          "year": 2010,
          "rating": 9,
          "review": "A gorgeous brain-bending puzzle of a movie..."
        }
      ]
    }
    ```

---

## 🎯 Testing & Review Instructions

Consult the detailed **Testing & Integration Guide** below for step-by-step instructions on executing tests via the browser, Curl, Postman, or terminal environments.

### Future Expansion Suggestions:
*   **Pagination Filters:** Splitting catalog items with limits and offsets for larger storage collections.
*   **Review Sorting:** Sorting by scores (high-to-low / low-to-high) or release timelines.
*   **Persistent User Profiles:** Introducing authorization models using tokens without external wrappers.

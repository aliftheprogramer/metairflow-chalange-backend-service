# Rentverse API

This is the backend for Rentverse, a property rental application. It provides a RESTful API for managing users, properties, and authentication.

## Features

*   User registration and authentication (login/logout) with role-based access control (`OWNER`, `TENANT`).
*   JWT-based authentication for secure endpoints.
*   Full CRUD (Create, Read, Update, Delete) operations for properties (currently Create is implemented).
*   Image uploads for properties using `multer` and cloud storage with Cloudinary.
*   Data validation for incoming requests using `class-validator` and `class-transformer`.
*   Structured and consistent API responses.
*   Centralized error handling middleware.

## Technologies Used

*   **Backend:** Node.js, Express.js, TypeScript
*   **Database:** SQLite (managed with Prisma ORM)
*   **Authentication:** JWT (JSON Web Tokens) with `jsonwebtoken`
*   **Image Storage:** Cloudinary
*   **ORM:** Prisma
*   **Validation:** `class-validator`, `class-transformer`
*   **Password Hashing:** `bcryptjs`
*   **Middleware:** `cors`, `helmet`, `morgan`
*   **File Uploads:** `multer`

## Installation and Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/cakratre/cakratre-rentverse-be.git
    cd cakratre-rentverse-be
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root directory by copying the `.env.example` (if it exists) or creating a new one. Add the following variables:
    ```dotenv
    # Database URL for Prisma
    DATABASE_URL="file:./dev.db"

    # Cloudinary Credentials for image storage
    CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
    CLOUDINARY_API_KEY=your_cloudinary_api_key
    CLOUDINARY_API_SECRET=your_cloudinary_api_secret
    CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>

    # JWT Secret for token generation
    JWT_SECRET="your_super_secret_and_long_jwt_key"

    # Server Port
    PORT=3000
    ```

4.  **Run database migrations:**
    This command will create the SQLite database file and apply the schema.
    ```bash
    npx prisma migrate dev --name init
    ```

5.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The server will be running at `http://localhost:3000`.

## API Endpoints

### Auth
*   `POST /api/auth/register` - Register a new user (`TENANT` or `OWNER`).
*   `POST /api/auth/login` - Login a user to get a JWT token.

### Property (for Owners)
*   `POST /api/owner/property` - Create a new property listing. Requires `OWNER` role.

## Testing with Postman

Here's how to test the API endpoints using Postman.

### 1. Registration

*   **URL:** `POST http://localhost:3000/api/auth/register`
*   **Headers:**
    *   `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "name": "John Doe Owner",
        "email": "owner@example.com",
        "password": "password123",
        "role": "OWNER"
    }
    ```
    *Note: The `role` can be either `TENANT` or `OWNER`.*

### 2. Login

*   **URL:** `POST http://localhost:3000/api/auth/login`
*   **Headers:**
    *   `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "email": "owner@example.com",
        "password": "password123"
    }
    ```
*   **Response:**
    The API will return a JWT token. Copy this token for authenticated requests.
    ```json
    {
        "statusCode": 200,
        "data": {
            "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
        },
        "message": "Login successful!",
        "success": true
    }
    ```

### 3. Create a New Property (Owner Role Only)

This endpoint is protected and can only be accessed by users with the `OWNER` role.

*   **URL:** `POST http://localhost:3000/api/owner/property`
*   **Authorization:**
    *   Go to the **Authorization** tab.
    *   Select **Type**: `Bearer Token`.
    *   In the **Token** field, paste the JWT token you received after logging in as an `OWNER`.
*   **Body:**
    *   Select `form-data`.
    *   Add the following key-value pairs:
        *   `name`: `Modern Apartment in City Center`
        *   `address`: `123 Main Street, Metropolis`
        *   `propertyType`: `Apartment`
        *   `numberOfRooms`: `3`
        *   `furnished`: `true`
        *   `size`: `120`
        *   `price`: `1500`
        *   `description`: `A beautiful and spacious apartment with great views.`
        *   `images`: (Set type to `File`) Select one or more image files (e.g., `.jpg`, `.png`). You can add multiple `images` keys for multiple files.
        *   `listingType`: `GENERAL` (This is optional)

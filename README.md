# Rentverse API

This is the backend for Rentverse, a property rental application. It provides a RESTful API for managing users, properties, and authentication.

## Features

*   User registration and authentication (login/logout) with role-based access control (`Admin`, `Owner`, `Tenant`).
*   JWT-based authentication for secure endpoints.
*   Full CRUD (Create, Read, Update, Delete) operations for properties.
*   Image uploads for properties using `multer` and cloud storage with Cloudinary.
*   Data validation for incoming requests using `class-validator` and `class-transformer`.
*   Structured and consistent API responses.
*   Centralized error handling middleware.
*   Property availability check to prevent double-booking.

## Technologies Used

*   **Backend:** Node.js, Express.js, TypeScript
*   **Database:** MongoDB (managed with Prisma ORM)
*   **Authentication:** JWT (JSON Web Tokens) with `jsonwebtoken`
*   **Image Storage:** Cloudinary
*   **ORM:** Prisma
*   **Validation:** `class-validator`, `class-transformer`
*   **Password Hashing:** `bcryptjs`
*   **Middleware:** `cors`, `helmet`, `morgan`
*   **File Uploads:** `multer`

## API Documentation

All endpoints are prefixed with `/api/v1`.

---
**Note:** For all authenticated requests, you must include an `Authorization` header with the value `Bearer <your_jwt_token>`.
---

### Auth

*   **`POST /auth/register`**
    *   **Description:** Register a new user.
    *   **Role:** Public
    *   **Body:**
        ```json
        {
          "name": "John Doe",
          "email": "john.doe@example.com",
          "password": "password123",
          "role": "Tenant" 
        }
        ```
        *Note: `role` can be `Tenant` or `Owner`.*

*   **`POST /auth/login`**
    *   **Description:** Login a user to get a JWT token.
    *   **Role:** Public
    *   **Body:**
        ```json
        {
          "email": "john.doe@example.com",
          "password": "password123"
        }
        ```

### Profile

*   **`GET /profile`**
    *   **Description:** Get the profile of the currently logged-in user.
    *   **Role:** `Admin`, `Owner`, `Tenant`

*   **`PUT /profile`**
    *   **Description:** Update the profile of the currently logged-in user.
    *   **Role:** `Admin`, `Owner`, `Tenant`

### Guest

*   **`GET /guest/properties`**
    *   **Description:** Get all approved properties. Can be filtered by a `search` query parameter.
    *   **Role:** Public

*   **`GET /guest/properties/:id`**
    *   **Description:** Get a specific approved property by its ID.
    *   **Role:** Public

### Tenant

*   **`GET /tenant/properties`**
    *   **Description:** Get all available properties (status: `Approved`). Can be filtered by `propertyType` query parameter.
    *   **Role:** `Tenant`

*   **`GET /tenant/properties/:id`**
    *   **Description:** Get a specific available property by its ID.
    *   **Role:** `Tenant`

*   **`POST /tenant/rent/:propertyId`**
    *   **Description:** Create a new rent for a property.
    *   **Role:** `Tenant`

*   **`GET /tenant/rent/history`**
    *   **Description:** Get the rent history for the logged-in tenant.
    *   **Role:** `Tenant`

### Owner

*   **`POST /owner/property`**
    *   **Description:** Create a new property listing.
    *   **Role:** `Owner`

*   **`GET /owner/properties`**
    *   **Description:** Get all properties owned by the logged-in user.
    *   **Role:** `Owner`

*   **`GET /owner/property/:id`**
    *   **Description:** Get a specific property by its ID, owned by the logged-in user.
    *   **Role:** `Owner`

*   **`PUT /owner/property/:id`**
    *   **Description:** Update an existing property owned by the logged-in user.
    *   **Role:** `Owner`

*   **`DELETE /owner/property/:id`**
    *   **Description:** Delete a property owned by the logged-in user.
    *   **Role:** `Owner`

*   **`GET /owner/property/:id/certificate`**
    *   **Description:** Downloads and decrypts the ownership certificate for a specific property.
    *   **Role:** `Owner`

### Admin

*   **`GET /admin/users`**
    *   **Description:** Get all users. Can be filtered by `role` query parameter.
    *   **Role:** `Admin`

*   **`GET /admin/users/:id`**
    *   **Description:** Get a specific user by their ID.
    *   **Role:** `Admin`

*   **`GET /admin/property`**
    *   **Description:** Get all properties from all users.
    *   **Role:** `Admin`

*   **`GET /admin/property/owner/:ownerId`**
    *   **Description:** Get all properties for a specific owner.
    *   **Role:** `Admin`

*   **`GET /admin/property/:id`**
    *   **Description:** Get a specific property by its ID.
    *   **Role:** `Admin`

*   **`PUT /admin/property/:id`**
    *   **Description:** Update the status of a property (e.g., `Pending`, `Approved`, `Rejected`).
    *   **Role:** `Admin`
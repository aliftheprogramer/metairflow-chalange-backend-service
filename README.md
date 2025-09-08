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
    git clone <repository-url>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root directory. Add the following variables:
    ```
    DATABASE_URL="file:./dev.db"
    JWT_SECRET="your-super-secret-jwt-key"
    CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
    CLOUDINARY_API_KEY="your-cloudinary-api-key"
    CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
    ```

4.  **Run database migrations:**
    This command will create the SQLite database file and apply the schema.
    ```bash
    npx prisma migrate dev
    ```

5.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The server will be running at `http://localhost:3000`.

## API Endpoints

All endpoints are prefixed with `/api/v1`.

### Auth
*   `POST /auth/register` - Register a new user (`Tenant` or `Owner`).
*   `POST /auth/login` - Login a user to get a JWT token.

### Profile
*Requires authentication for any role.*
*   `GET /profile` - Get the profile of the currently logged-in user.
*   `PUT /profile` - Update the profile of the currently logged-in user.

### Tenant
*Requires authentication and the `Tenant` role.*
*   `GET /tenant/properties` - Get all available properties (status: Approved). Can be filtered by `propertyType` query param.
*   `GET /tenant/properties/:id` - Get a specific available property by its ID.
*   `POST /tenant/rent/:propertyId` - Create a new rent for a property.
*   `GET /tenant/rent/history` - Get the rent history for the logged-in tenant.

### Owner
*Requires authentication and the `Owner` role.*
*   `POST /owner/property` - Create a new property listing.
*   `GET /owner/properties` - Get all properties owned by the logged-in user.
*   `GET /owner/property/:id` - Get a specific property by its ID.
*   `PUT /owner/property/:id` - Update an existing property.
*   `DELETE /owner/property/:id` - Delete a property.

### Admin
*Requires authentication and the `Admin` role.*
*   `GET /admin/users` - Get all users. Can be filtered by `role` query param.
*   `GET /admin/users/:id` - Get a specific user by their ID.
*   `GET /admin/property` - Get all properties from all users.
*   `GET /admin/property/owner/:ownerId` - Get all properties for a specific owner.
*   `GET /admin/property/:id` - Get a specific property by its ID.
*   `PUT /admin/property/:id` - Update the status of a property (e.g., `Pending`, `Approved`, `Rejected`).


## Testing with Postman

Here's how to test the API endpoints using Postman.

### 1. Registration

*   **URL:** `POST http://localhost:3000/api/v1/auth/register`
*   **Headers:** `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "name": "John Doe",
        "email": "john.doe@example.com",
        "password": "password123",
        "role": "Tenant"
    }
    ```
    *Note: The `role` can be `Tenant` or `Owner`.*

### 2. Login

*   **URL:** `POST http://localhost:3000/api/v1/auth/login`
*   **Headers:** `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "email": "john.doe@example.com",
        "password": "password123"
    }
    ```
*   **Response:** The API will return a JWT token. Copy this token for all subsequent authenticated requests.

---
*For all the following requests, go to the **Authorization** tab, select **Type**: `Bearer Token`, and paste the JWT token in the **Token** field.*
---

### 3. Get User Profile

*   **URL:** `GET http://localhost:3000/api/v1/profile`
*   **Authorization:** Bearer Token.

### 4. Testing Tenant Features

*   **Get All Properties:**
    *   **URL:** `GET http://localhost:3000/api/v1/tenant/properties`
    *   **Authorization:** Bearer Token.

*   **Get Property by ID:**
    *   **URL:** `GET http://localhost:3000/api/v1/tenant/properties/<property-id>`
    *   **Authorization:** Bearer Token.

*   **Rent a Property:**
    *   **URL:** `POST http://localhost:3000/api/v1/tenant/rent/<property-id>`
    *   **Authorization:** Bearer Token.
    *   **Body:** (raw, JSON)
        ```json
        {
            "startDate": "2025-12-01",
            "duration": 6,
            "eSignature": "tenant-signature",
            "eMaterai": "materai-serial-number"
        }
        ```

*   **Get Rent History:**
    *   **URL:** `GET http://localhost:3000/api/v1/tenant/rent/history`
    *   **Authorization:** Bearer Token.

### 5. Testing Owner Features

*   **Create a New Property:**
    *   **URL:** `POST http://localhost:3000/api/v1/owner/property`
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
            *   `confidenceScore`: `0.95` (Optional)
            *   `description`: `A beautiful and spacious apartment with great views.`
            *   `images`: (Set type to `File`) Select one or more image files.

*   **Get All Owned Properties:**
    *   **URL:** `GET http://localhost:3000/api/v1/owner/properties`
    *   **Authorization:** Bearer Token.

*   **Get a Specific Property:**
    *   **URL:** `GET http://localhost:3000/api/v1/owner/property/<PROPERTY_ID>`
        *   Replace `<PROPERTY_ID>` with the ID of a property you created.
    *   **Authorization:** Bearer Token.

*   **Update a Property:**
    *   **URL:** `PUT http://localhost:3000/api/v1/owner/property/<PROPERTY_ID>`
        *   Replace `<PROPERTY_ID>` with the ID of the property you want to update.
    *   **Authorization:** Bearer Token.
    *   **Body:**
        *   Select `form-data`.
        *   Add only the key-value pairs you want to change. For example, to only update the price and description:
            *   `price`: `1650`
            *   `description`: `An updated description with a new price.`
        *   You can also optionally add new `images` files. If you do, all old images will be replaced.

*   **Delete a Property:**
    *   **URL:** `DELETE http://localhost:3000/api/v1/owner/property/<PROPERTY_ID>`
        *   Replace `<PROPERTY_ID>` with the ID of the property you want to delete.
    *   **Authorization:** Bearer Token.

### 6. Testing Admin Features

To test the admin endpoints, you first need to log in as an admin. The admin user is created during the database seeding process (`npx prisma migrate reset`).

*   **Login as Admin:**
    *   **URL:** `POST http://localhost:3000/api/v1/auth/login`
    *   **Headers:** `Content-Type`: `application/json`
    *   **Body:** (raw, JSON) - Use the credentials from your `.env` file.
        ```json
        {
            "email": "admin@rentverse.com",
            "password": "password123"
        }
        ```
    *   **Response:** Copy the new JWT token. Use this token for all admin requests.

---
*For all the following admin requests, update the Bearer Token with the one you received from the admin login.*
---

*   **Get All Properties (Admin):**
    *   **URL:** `GET http://localhost:3000/api/v1/admin/property`
    *   **Authorization:** Bearer Token (Admin).

*   **Update Property Status (Admin):**
    *   **URL:** `PUT http://localhost:3000/api/v1/admin/property/<PROPERTY_ID>`
        *   Replace `<PROPERTY_ID>` with the ID of the property you want to update.
    *   **Authorization:** Bearer Token (Admin).
    *   **Headers:** `Content-Type`: `application/json`
    *   **Body:** (raw, JSON)
        *   To approve a property:
            ```json
            {
                "status": "Approved"
            }
            ```
        *   To reject a property:
            ```json
            {
                "status": "Rejected"
            }
            ```
        *   To set a property as pending:
            ```json
            {
                "status": "Pending"
            }
            ```

*   **Get All Users (Admin):**
    *   **URL:** `GET http://localhost:3000/api/v1/admin/users`
    *   **Authorization:** Bearer Token (Admin).

*   **Get User by ID (Admin):**
    *   **URL:** `GET http://localhost:3000/api/v1/admin/users/<USER_ID>`
        *   Replace `<USER_ID>` with the ID of the user you want to fetch.
    *   **Authorization:** Bearer Token (Admin).

*   **Get Users by Role (Admin) - Now a Query Parameter:**
    *   **URL:** `GET http://localhost:3000/api/v1/admin/users?role=<ROLE>`
        *   Replace `<ROLE>` with either `Owner`, `Tenant`, or `Admin`.
    *   **Authorization:** Bearer Token (Admin).
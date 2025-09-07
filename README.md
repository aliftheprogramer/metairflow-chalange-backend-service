# Rentverse API

This is the backend for Rentverse, a property rental application. It provides a RESTful API for managing users, properties, and authentication.

## Features

*   User registration and authentication (login/logout) with role-based access control (`Owner`, `Tenant`).
*   JWT-based authentication for secure endpoints.
*   Full CRUD (Create, Read, Update, Delete) operations for properties.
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
    Create a `.env` file in the root directory. Add the following variables:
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
    npx prisma migrate reset
    ```
    *Note: Use `npx prisma migrate dev` if you want to create a new migration without resetting the database.*

5.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The server will be running at `http://localhost:3000`.

## API Endpoints

All `/api/owner` endpoints require authentication and the `Owner` role.

### Auth
*   `POST /api/auth/register` - Register a new user (`Tenant` or `Owner`).
*   `POST /api/auth/login` - Login a user to get a JWT token.

### Profile
*   `GET /api/profile` - Get the profile of the currently logged-in user.
*   `PUT /api/profile` - Update the profile of the currently logged-in user.

### Property (for Owners)
*   `POST /api/owner/property` - Create a new property listing.
*   `GET /api/owner/properties` - Get all properties owned by the logged-in user.
*   `GET /api/owner/property/:id` - Get a specific property by its ID.
*   `PUT /api/owner/property/:id` - Update an existing property.
*   `DELETE /api/owner/property/:id` - Delete a property.

### Property (for Admins)
All `/api/admin` endpoints require authentication and the `Admin` role.

*   `GET /api/admin/property` - Get all properties from all users.
*   `GET /api/admin/property/owner/:ownerId` - Get all properties for a specific owner.
*   `GET /api/admin/property/:id` - Get a specific property by its ID.
*   `PUT /api/admin/property/:id` - Update the status of a property (e.g., `Pending`, `Approved`, `Rejected`).

### User Management (for Admins)
*   `GET /api/admin/users` - Get all users. Can be filtered by role using a query parameter (e.g., `/api/admin/users?role=Owner`).
*   `GET /api/admin/users/:id` - Get a specific user by their ID.

## Testing with Postman

Here's how to test the API endpoints using Postman.

### 1. Registration

*   **URL:** `POST http://localhost:3000/api/auth/register`
*   **Headers:** `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "name": "John Doe Owner",
        "email": "owner@example.com",
        "password": "password123",
        "role": "Owner"
    }
    ```
    *Note: The `role` can be either `Tenant` or `Owner`.*

### 2. Login

*   **URL:** `POST http://localhost:3000/api/auth/login`
*   **Headers:** `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "email": "owner@example.com",
        "password": "password123"
    }
    ```
*   **Response:** The API will return a JWT token. Copy this token for all subsequent authenticated requests.

---
*For all the following requests, go to the **Authorization** tab, select **Type**: `Bearer Token`, and paste the JWT token in the **Token** field.*
---

### 3. Get User Profile

*   **URL:** `GET http://localhost:3000/api/profile`
*   **Authorization:** Bearer Token.
*   No body is required.

### 4. Update User Profile

*   **URL:** `PUT http://localhost:3000/api/profile`
*   **Authorization:** Bearer Token.
*   **Headers:** `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    *   To update only the name:
        ```json
        {
            "name": "John Doe Updated"
        }
        ```
    *   To update the password:
        ```json
        {
            "currentPassword": "password123",
            "newPassword": "newpassword456"
        }
        ```
    *   To update both name and password:
         ```json
        {
            "name": "John Doe Updated Again",
            "currentPassword": "newpassword456",
            "newPassword": "anothernewpassword789"
        }
        ```

### 5. Create a New Property

*   **URL:** `POST http://localhost:3000/api/owner/property`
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

### 6. Get All Owned Properties

*   **URL:** `GET http://localhost:3000/api/owner/properties`
*   **Authorization:** Bearer Token.
*   No body is required.

### 7. Get a Specific Property

*   **URL:** `GET http://localhost:3000/api/owner/property/<PROPERTY_ID>`
    *   Replace `<PROPERTY_ID>` with the ID of a property you created.
*   **Authorization:** Bearer Token.
*   No body is required.

### 8. Update a Property

*   **URL:** `PUT http://localhost:3000/api/owner/property/<PROPERTY_ID>`
    *   Replace `<PROPERTY_ID>` with the ID of the property you want to update.
*   **Authorization:** Bearer Token.
*   **Body:**
    *   Select `form-data`.
    *   Add only the key-value pairs you want to change. For example, to only update the price and description:
        *   `price`: `1650`
        *   `description`: `An updated description with a new price.`
    *   You can also optionally add new `images` files. If you do, all old images will be replaced.

### 9. Delete a Property

*   **URL:** `DELETE http://localhost:3000/api/owner/property/<PROPERTY_ID>`
    *   Replace `<PROPERTY_ID>` with the ID of the property you want to delete.
*   **Authorization:** Bearer Token.

### Testing Admin Endpoints

To test the admin endpoints, you first need to log in as an admin. The admin user is created during the database seeding process (`npx prisma migrate reset`).

#### 1. Login as Admin

*   **URL:** `POST http://localhost:3000/api/auth/login`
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

#### 2. Get All Properties (Admin)

*   **URL:** `GET http://localhost:3000/api/admin/property`
*   **Authorization:** Bearer Token (Admin).
*   No body is required. This will fetch all properties from all owners.

#### 3. Update Property Status (Admin)

*   **URL:** `PUT http://localhost:3000/api/admin/property/<PROPERTY_ID>`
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

#### 4. Get All Users (Admin)

*   **URL:** `GET http://localhost:3000/api/admin/users`
*   **Authorization:** Bearer Token (Admin).
*   No body is required.

#### 5. Get User by ID (Admin)

*   **URL:** `GET http://localhost:3000/api/admin/users/<USER_ID>`
    *   Replace `<USER_ID>` with the ID of the user you want to fetch.
*   **Authorization:** Bearer Token (Admin).
*   No body is required.

#### 6. Get Users by Role (Admin) - Now a Query Parameter

*   **URL:** `GET http://localhost:3000/api/admin/users?role=<ROLE>`
    *   Replace `<ROLE>` with either `Owner`, `Tenant`, or `Admin`.
*   **Authorization:** Bearer Token (Admin).
*   No body is required.

# Rentverse API (English)

This is the backend for Rentverse, a property rental application. It provides a RESTful API for managing users, properties, and authentication.

## Features

*   User registration and authentication (login/logout)
*   JWT-based authentication
*   CRUD operations for properties
*   Image uploads for properties using Cloudinary
*   DTO validation
*   Error handling middleware

## Technologies Used

*   **Backend:** Node.js, Express.js
*   **Database:** SQLite (via Prisma)
*   **Authentication:** JWT (JSON Web Tokens)
*   **Image Storage:** Cloudinary
*   **ORM:** Prisma
*   **Other:** bcryptjs, cors, helmet, morgan, multer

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
    Create a `.env` file in the root directory and add the following variables:
    ```
    DATABASE_URL="file:./dev.db"
    JWT_SECRET="your_jwt_secret"
    CLOUDINARY_CLOUD_NAME="your_cloudinary_cloud_name"
    CLOUDINARY_API_KEY="your_cloudinary_api_key"
    CLOUDINARY_API_SECRET="your_cloudinary_api_secret"
    ```

4.  **Run database migrations:**
    ```bash
    npx prisma migrate dev
    ```

5.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The server will be running at `http://localhost:3000`.

## API Endpoints

### Auth
*   `POST /api/auth/register` - Register a new user
*   `POST /api/auth/login` - Login a user

## Testing with Postman

Here's how to test the API endpoints using Postman.

### 1. Registration

*   **URL:** `POST http://localhost:3000/api/auth/register`
*   **Headers:**
    *   `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "name": "Your Name",
        "email": "your.email@example.com",
        "password": "yourpassword",
        "role": "TENANT" 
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
        "email": "your.email@example.com",
        "password": "yourpassword"
    }
    ```
*   **Response:**
    The API will return a JWT token. Copy this token.

### 3. Create a New Property (Owner Role Only)

This endpoint is protected and can only be accessed by users with the `OWNER` role.

*   **URL:** `POST http://localhost:3000/api/properties`
*   **Authorization:**
    *   Go to the **Authorization** tab.
    *   Select **Type**: `Bearer Token`.
    *   In the **Token** field, paste the JWT token you received after logging in as an `OWNER`.
*   **Body:**
    *   Go to the **Body** tab.
    *   Select the **form-data** option.
    *   Add the following key-value pairs. Note that for file uploads, you must change the field type from `Text` to `File`.

| Key             | Value                               | Description                  |
| --------------- | ----------------------------------- | ---------------------------- |
| `name`          | `Modern Apartment in City Center`   | Type: Text                   |
| `address`       | `123 Main St, Metropolis`           | Type: Text                   |
| `propertyType`  | `Apartment`                         | Type: Text                   |
| `numberOfRooms` | `3`                                 | Type: Text                   |
| `furnished`     | `true`                              | Type: Text                   |
| `size`          | `1200`                              | Type: Text (in sqft or m²)   |
| `price`         | `2500`                              | Type: Text (monthly rent)    |
| `description`   | `A beautiful and spacious apartment.` | Type: Text                   |
| `images`        | *(select image file(s))*            | **Type: File**. Can add multiple. |

---

# Rentverse API (Bahasa Indonesia)

Ini adalah backend untuk Rentverse, sebuah aplikasi penyewaan properti. Ini menyediakan RESTful API untuk mengelola pengguna, properti, dan otentikasi.

## Fitur

*   Registrasi dan otentikasi pengguna (login/logout)
*   Otentikasi berbasis JWT
*   Operasi CRUD untuk properti
*   Unggah gambar untuk properti menggunakan Cloudinary
*   Validasi DTO
*   Middleware penanganan error

## Teknologi yang Digunakan
## Endpoint API

### Auth
*   `POST /api/auth/register` - Mendaftarkan pengguna baru
*   `POST /api/auth/login` - Login pengguna

## Pengujian dengan Postman

Berikut cara menguji endpoint API menggunakan Postman.

### 1. Registrasi

*   **URL:** `POST http://localhost:3000/api/auth/register`
*   **Headers:**
    *   `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "name": "Nama Anda",
        "email": "email.anda@example.com",
        "password": "katasandianda",
        "role": "TENANT"
    }
    ```
    *Catatan: `role` bisa berupa `TENANT` atau `OWNER`.*

### 2. Login

*   **URL:** `POST http://localhost:3000/api/auth/login`
*   **Headers:**
    *   `Content-Type`: `application/json`
*   **Body:** (raw, JSON)
    ```json
    {
        "email": "email.anda@example.com",
        "password": "katasandianda"
    }
    ```
*   **Respons:**
    API akan mengembalikan token JWT. Salin token ini.

### 3. Mengakses Rute Terproteksi

Untuk endpoint yang memerlukan otentikasi:

*   **Headers:**
    *   `Authorization`: `Bearer <token_jwt_anda>` (ganti `<token_jwt_anda>` dengan token yang Anda terima setelah login).
*   **ORM:** Prisma
*   **Lainnya:** bcryptjs, cors, helmet, morgan, multer

## Instalasi dan Pengaturan

1.  **Clone repositori:**
    ```bash
    git clone https://github.com/cakratre/cakratre-rentverse-be.git
    cd cakratre-rentverse-be
    ```

2.  **Instal dependensi:**
    ```bash
    npm install
    ```

3.  **Siapkan variabel lingkungan:**
    Buat file `.env` di direktori root dan tambahkan variabel berikut:
    ```
    DATABASE_URL="file:./dev.db"
    JWT_SECRET="rahasia_jwt_anda"
    CLOUDINARY_CLOUD_NAME="nama_cloud_cloudinary_anda"
    CLOUDINARY_API_KEY="api_key_cloudinary_anda"
    CLOUDINARY_API_SECRET="api_secret_cloudinary_anda"
    ```

4.  **Jalankan migrasi database:**
    ```bash
    npx prisma migrate dev
    ```

5.  **Jalankan server pengembangan:**
    ```bash
    npm run dev
    ```
    Server akan berjalan di `http://localhost:3000`.

## Endpoint API

### Auth
*   `POST /api/auth/register` - Mendaftarkan pengguna baru
*   `POST /api/auth/login` - Login pengguna

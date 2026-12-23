# Dependency Requirements: 
- Node.js(^22.0.0);
- Express(^4.18.2);
- Mongoose(^7.3.4);
- Cors(^2.8.5);
- Dotenv(^16.3.1);
- Morgan(^1.10.0); (optional)
- Nodemon(^3.0.2); (optional)
- Bcrypt(^5.1.0);
- Passport(^0.6.0); (optinal)

## Installation Instructions:
1. Clone the repository to your local machine using `git clone <repository-url>`.
2. Navigate to the project directory using `cd <project-directory>`.
3. Install the required dependencies by running `npm install`.

# Building Process:

1. Set-up environment variables.
2. Create and run the server.
3. Connection set up to the MongoDB database.
4. Schema design and model creation for the database.
5. Morgan for logging HTTP requests. 
6. Create Route endpoints and Path for the API.
7. Authenticate users using Passport.js and Bcrypt for password hashing.
8. Implement CORS to handle cross-origin requests.

## Authntication and Authorization:

Role-based access control is implemented to ensure that only authorized users can access certain endpoints. Users are authenticated using Passport.js, and passwords are securely hashed using Bcrypt.

- Users ---> 
  - Can register and log in to the application.
  - Can view their own profile and update their information.
  - Can view available properties.

- Admins ---> 
  - Can manage users (create, read, update, delete).
  - Can manage properties (create, read, update, delete).
  - Can view all user profiles and their activities.

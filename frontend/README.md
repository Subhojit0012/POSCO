# Haven Buyer Frontend

The React Router frontend provides a responsive buyer experience backed by the Express API. Property search and details are public; account registration and login unlock saved properties.

## Routes and workflow

| Route | Purpose |
| --- | --- |
| `/` and `/properties` | Browse active listings and search by city and state |
| `/properties/:propertyId` | View property photos, description, amenities, location, and contact |
| `/signup` | Register with a name, email, and password (minimum 8 characters) |
| `/login` | Sign in; redirects back to a requested location after authentication |
| `/favorites` | View, save, and remove properties for the signed-in account |

The shared header reflects account state and supports sign-out. The auth API uses an HttpOnly cookie; the browser client includes credentials for auth and favorites requests. Guests can still browse and view listings. Trying to save a property as a guest opens the login page.

## Run locally

1. Install dependencies from this directory with `pnpm install`.
2. The API origin defaults to `http://localhost:3000/api`. To use another origin, create a `.env` file here with `VITE_API_URL=https://your-api.example.com/api`.
3. Start the API from `../server` and start this frontend with `pnpm dev`.
4. Open `http://localhost:5173`. The backend must allow this origin with `CLIENT_ORIGIN=http://localhost:5173`.

Set `VITE_API_URL` to the deployed API origin when building for production. Set backend `CLIENT_ORIGIN` to the exact frontend origin; both values must be configured for credentialed login and favorites requests.

## Validation

- `pnpm typecheck` generates React Router route types and runs TypeScript.
- `pnpm build` creates the production build.

The home page and `/properties` use the public listing API with URL query parameters, for example `/properties?city=Seattle&state=Washington`. The backend also accepts property type, amenities, country, and minimum/maximum price filters.

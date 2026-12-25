# Real Estate Final Project

## Project Context

This project explores a real estate dataset to understand property characteristics and the factors that influence housing prices or other real-estate outcomes. It applies data analysis and machine-learning techniques to transform raw property data into meaningful insights and a predictive model.

The project typically covers data collection, cleaning, exploratory data analysis, feature engineering, model selection, evaluation, and reporting. Its purpose is to demonstrate how data science can support evidence-based decisions in the property market.

## Use Case

The project can help buyers, sellers, agents, investors, lenders, and property managers estimate a property's value based on attributes such as location, size, number of rooms, age, condition, and available amenities.

### Example Applications

- **Property valuation:** Predict an estimated sale or rental price for a property.
- **Market analysis:** Identify patterns and trends across locations, property types, and time periods.
- **Investment support:** Compare properties and highlight opportunities based on expected returns or value.
- **Listing optimization:** Understand which features have the greatest effect on property value.
- **Decision support:** Provide consistent, data-driven estimates alongside professional appraisal and market judgment.

The results are intended to support, rather than replace, human expertise. Predictions should be validated with current market conditions and should not be used as the sole basis for financial decisions.

## Buyer Property Experience

The project also includes a buyer-facing real estate web experience. Visitors can browse active property listings without an account, search by city and state, open a listing for its images, description, amenities, and seller contact information, and create an account to save favorite homes.

### Buyer workflow

1. Open the home page or `/properties` to see active listings.
2. Enter a city and/or state to filter the listings. Search values are reflected in the URL and can be shared.
3. Select a listing to view its complete details and contact information.
4. Create an account at `/signup` or sign in at `/login`. Signing in is only required to save homes.
5. Use the heart on a listing or its detail page to save or remove it. Review saved listings at `/favorites`.
6. Sign out from the account navigation. Saved homes remain associated with the account.

### Local development workflow

1. In `server/`, install dependencies, configure the required values from `server/TECHNICAL.MD` in `.env`, and start the API with `pnpm dev`.
2. In `frontend/`, install dependencies and optionally set `VITE_API_URL=http://localhost:3000/api` in `.env` (this is the default API origin).
3. Start the frontend with `pnpm dev` and open `http://localhost:5173`.
4. Verify backend behavior with `cd server; pnpm test`; verify the frontend with `cd frontend; pnpm typecheck` and `pnpm build`.

The frontend sends credentialed requests to the API. Configure the backend `CLIENT_ORIGIN` to the exact deployed frontend origin. Production auth cookies use `Secure` and `SameSite=None` for the separately hosted frontend/API; local development uses `SameSite=Lax`.

For route details and the property query API, see [frontend/README.md](./frontend/README.md) and [server/TECHNICAL.MD](./server/TECHNICAL.MD).

## Admin Property Image Uploads

The server uploads property images to Cloudinary through the admin-only `POST /api/admin/properties/images` endpoint. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`; the API secret must remain server-side.

Send one or more files as multipart form-data fields named `images` (JPG/JPEG, PNG, or WebP; up to 5 files and 10 MB per file). The response contains Cloudinary `url` and `publicId` values to include in the JSON `images` array when creating or updating a property. On updates, omit `images` to keep existing images or send the complete desired list to remove omitted images from Cloudinary.

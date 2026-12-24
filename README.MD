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

## Admin Property Image Uploads

The server uploads property images to Cloudinary through the admin-only `POST /api/admin/properties/images` endpoint. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `server/.env`; the API secret must remain server-side.

Send one or more files as multipart form-data fields named `images` (JPG/JPEG, PNG, or WebP; up to 5 files and 10 MB per file). The response contains Cloudinary `url` and `publicId` values to include in the JSON `images` array when creating or updating a property. On updates, omit `images` to keep existing images or send the complete desired list to remove omitted images from Cloudinary.

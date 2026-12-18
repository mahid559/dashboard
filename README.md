# Morrow Supply Store Admin

A Next.js App Router dashboard built with TypeScript and Tailwind CSS.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`, then serve it with `npm run start`.

## Store management

The workspace includes overview, orders, products, inventory, collections, categories, customers, discounts, storefront pages, marketing, sales channels, analytics, and store settings. Changes to the mock store are saved in the current browser using local storage; this demo does not connect to a commerce platform or shared backend.

Product photos can be selected from your device in the product editor. JPG, PNG, and WebP files up to 10 MB are compressed in the browser and saved with the mock store on that device. Images are not uploaded to a server; browser storage limits apply. Products without a selected photo use an original, category-specific illustration rendered locally in the dashboard.

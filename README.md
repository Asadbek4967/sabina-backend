# Sabina Backend API

Professional ecommerce backend built with NestJS, TypeScript, and PostgreSQL.

## Features

- JWT Authentication
- Role-based Authorization
- Product Management API
- Category Management API
- Product Images & Videos
- Seed Script
- Supabase PostgreSQL Integration
- Pagination & Filtering

## Tech Stack

- NestJS
- TypeScript
- PostgreSQL
- Supabase
- TypeORM
- JWT
- bcrypt

## Project Structure

```bash
src/
 ├── auth/
 ├── category/
 ├── product/
 ├── users/
 ├── database/
 └── seed/
```

## Installation

```bash
npm install
```

## Run Development Server

```bash
npm run start:dev
```

## Build Project

```bash
npm run build
```

## Run Production

```bash
npm run start:prod
```

## Environment Variables

Create `.env` file:

```env
DATABASE_URL=
JWT_SECRET=
```

## API Base URL

```txt
http://localhost:3000
```

## Author

Asadbek Matyaqubov

## License

MIT
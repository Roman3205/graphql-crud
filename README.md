# NestJS GraphQL API

A small NestJS project for learning GraphQL (code-first, Apollo): users with profiles, sign-up / sign-in with JWT, and role-based access. Data is stored in PostgreSQL via [Prisma](https://www.prisma.io).

| Module           | Path           | Description                                                                                                   |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| `AuthModule`     | `src/auth`     | Sign-up, sign-in, JWT strategy, guards (`GqlAuthGuard`, `RolesGuard`), `@CurrentUser` and `@Roles` decorators |
| `UserModule`     | `src/user`     | Users and profiles: queries, self-update, admin-only role change and delete                                   |
| `DatabaseModule` | `src/database` | Global `PrismaClient` provider                                                                                |
| `common`         | `src/common`   | Shared `Role` enum and service error handling                                                                 |

## Requirements

- Node.js 20+
- npm
- PostgreSQL

```sh
npm install
```

## Environment

Copy the example file and fill in your values:

```sh
cp .env.example .env
```

## Database

The schema lives in `prisma/schema.prisma`. The Prisma client is generated into `generated/prisma`.

```sh
npx prisma migrate dev
```

This applies migrations and regenerates the client. After changing `schema.prisma` without a new migration, regenerate the client only:

```sh
npx prisma generate
```

## Run

```sh
npm run start:dev
```

GraphQL endpoint: `http://localhost:3003/graphql`. The Playground opens at the same address in a browser when `NODE_ENV` is not `production`.

Production:

```sh
npm run build
NODE_ENV=production npm run start:prod
```

## Build

```sh
npm run build      # output in dist/
npm run lint
npm run format
```

## API examples

Auth:

```sh
curl localhost:3003/graphql -H 'Content-Type: application/json' \
  -d '{"query":"mutation { signUp(createUserInput: {name: \"Alice\", email: \"alice@example.com\", password: \"secret\"}) { id name profile { email } } }"}'
curl localhost:3003/graphql -H 'Content-Type: application/json' \
  -d '{"query":"mutation { signIn(signInInput: {email: \"alice@example.com\", password: \"secret\"}) { userId role accessToken } }"}'
```

Users (pass the token from `signIn`):

```sh
TOKEN=<accessToken>
curl localhost:3003/graphql -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d '{"query":"{ me { id name role profile { email } } }"}'
curl localhost:3003/graphql -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d '{"query":"mutation { updateCurrentUser(updateUserInput: {name: \"Alice B.\"}) { id name } }"}'
curl localhost:3003/graphql -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d '{"query":"{ users { id name role } }"}'
curl localhost:3003/graphql -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d '{"query":"{ user(id: 1) { id name } }"}'
curl localhost:3003/graphql -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d '{"query":"mutation { updateUserRole(updateUserRoleInput: {userId: 2, role: ADMIN}) { id role } }"}'
curl localhost:3003/graphql -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d '{"query":"mutation { deleteUser(id: 2) }"}'
```

## Useful commands

```sh
npx prisma studio                  # browse and edit data in the browser
npx prisma migrate dev --name <n>  # create a migration after changing schema.prisma
npx prisma migrate reset           # drop the database and re-apply all migrations
npx prisma generate                # regenerate the Prisma client
```

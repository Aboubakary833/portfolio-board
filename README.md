<div style="padding: 1rem; background-color: rgba(255, 255, 255, .1); height: auto; text-align: center;" align="center">
	<img src="./public/logo.svg" alt="Portboard" style="margin: auto" />
</div>

<h3 align="center">PortBoard</h3>

<p align="center">Open source BFF(Backend For Frontend) for managing a portfolio content.</p>

## Tech Stack

- [Next.js](https://nextjs.org/) – framework
- [TypeScript](https://www.typescriptlang.org/) – language
- [Shadcn UI](https://ui.shadcn.com/) - User interface components library
- [Drizzle](https://orm.drizzle.team/) - Object-Relational Mapping

## Features

- [ ] Authentication(Login, Password reset, Profile)
- [	] Users management
- [	] Experiences management
- [	] Skills management
- [ ] Blog articles
- [ ] Pages(Block)

## Installation and configuration

To install and get the project running locally:

- Clone the repository

```sh
git clone https://github.com/Aboubakary833/portfolio-board.git
```

- Install dependencies with your favourite tool

```sh
pnpm install
```

- Setup a Postgres database and run the migration with

```sh
pnpm run db:generate && pnpm run db:migrate
```

- Run the project

```sh
pnpm run dev # or pnpm run preview
```

# CommanderHub

Full-stack Magic: The Gathering Commander tournament management system in Brazilian Portuguese.

## Architecture

### Backend — C# ASP.NET Core 10 (port 8080)
- **Location:** `CommanderHub/`
- **Pattern:** Repository + Unit of Work
- **Database:** PostgreSQL via EF Core (EnsureCreated on startup)
- **Auth:** ASP.NET Core Identity + JWT Bearer
- **Real-time:** SignalR (`TorneioHub`)
- **Validation:** FluentValidation
- **Logging:** Serilog

### Frontend — React + TypeScript + Vite (port 5000)
- **Location:** `frontend/`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **State:** TanStack Query v5
- **Routing:** React Router v7
- **Real-time:** `@microsoft/signalr`

## Startup

Everything runs from `start.sh`:
1. Launches the pre-built .NET binary from `CommanderHub/publish/` (fast startup, no compile wait)
2. Launches the Vite dev server on port 5000
3. Vite proxies `/api` and `/hubs` → `localhost:8080`

After modifying backend code, re-publish: `dotnet publish CommanderHub/CommanderHub.csproj -c Release -o CommanderHub/publish`

## Key Files

- `CommanderHub/Program.cs` — DI, JWT, CORS, SignalR, EF setup
- `CommanderHub/Application/Services/PareamentoService.cs` — Pairing algorithms (Random, SemiRandom, Ranking, RankingUltimate)
- `CommanderHub/Application/Services/ClassificacaoService.cs` — Standings calculation
- `CommanderHub/Infrastructure/Data/AppDbContext.cs` — EF Core context
- `CommanderHub/Infrastructure/Repositories/UnitOfWork.cs` — UoW aggregation
- `frontend/src/App.tsx` — Route definitions
- `frontend/src/services/api.ts` — Axios API client
- `frontend/src/context/AuthContext.tsx` — Auth state
- `frontend/src/pages/TorneioDetalhe.tsx` — Main tournament page (participants, rounds, standings, organizer panel)

## Tournament Features

- **Pairing systems:** Aleatório, Semi-Aleatório, Ranking, Ranking Ultimate
- **Scoring:** Tradicional, No Mercy
- **Final phases:** None, Top 4, Top 10
- **BYE scoring:** 1, 2, or 3 points
- **Real-time updates** via SignalR on all round/result changes
- **Private tournaments** with approval-based registration

## User Preferences

- Language: Brazilian Portuguese (all UI text)
- Dark purple theme (`#0f0a1e` background, `#7c3aed` accent)
- No AutoMapper — manual DTO mapping throughout

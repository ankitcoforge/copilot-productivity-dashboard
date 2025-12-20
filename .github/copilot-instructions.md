# GitHub Copilot Productivity Dashboard - Project Instructions

## Project Overview
Angular 18 application to measure and track GitHub Copilot productivity benefits using GitHub native APIs.

## Tech Stack
- **Framework**: Angular 18+ (Standalone Components)
- **UI Library**: Angular Material
- **State Management**: Services with RxJS
- **API**: GitHub REST API, GitHub Copilot API
- **Charts**: Chart.js / ng2-charts
- **Authentication**: GitHub OAuth / Personal Access Token

## Coding Standards
- Use standalone components (no NgModule)
- TypeScript strict mode enabled
- Follow Angular style guide
- Use RxJS for async operations
- Implement proper error handling
- Use environment files for API configuration

## Project Structure
```
src/
├── app/
│   ├── core/
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   └── github-api.service.ts
│   │   └── models/
│   ├── features/
│   │   ├── auth/
│   │   │   └── login/
│   │   ├── dashboard/
│   │   ├── metrics/
│   │   └── quality/
│   ├── shared/
│   │   └── components/
│   └── app.config.ts
├── environments/
└── assets/
```

## GitHub API Integration
- Base URL: `https://api.github.com`
- Required Scopes: `copilot`, `read:org`, `repo`
- Rate limiting: Handle 403 responses
- Token storage: sessionStorage for security

## Current Implementation Status
- [x] Repository created
- [x] User stories documented in GitHub Issues
- [ ] Angular workspace scaffolded
- [ ] Authentication implemented (#2)
- [ ] Usage metrics dashboard (#3)
- [ ] Productivity calculations (#4)
- [ ] Test quality tracking (#5)

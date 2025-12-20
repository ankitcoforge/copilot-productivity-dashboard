# GitHub Copilot Productivity Dashboard

An Angular application to measure and track GitHub Copilot productivity benefits using GitHub native APIs.

## 🚀 Features

- **GitHub API Integration** - Secure authentication using Personal Access Tokens
- **Usage Metrics** - View Copilot adoption rates and developer engagement
- **Productivity Tracking** - Calculate ROI and productivity improvements
- **Test Quality Metrics** - Track test coverage and code quality trends

## 📋 Prerequisites

- Node.js 18.x or higher
- npm 9.x or higher
- Angular CLI
- GitHub Personal Access Token with required scopes:
  - `copilot` - Access Copilot metrics
  - `read:org` - Read organization data
  - `repo` - Access repository statistics

## 🔧 Installation

1. Clone the repository:
```bash
git clone https://github.com/ankitcoforge/copilot-productivity-dashboard.git
cd copilot-productivity-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment (optional):
Edit `src/environments/environment.ts` to customize settings.

## 🏃‍♂️ Running the Application

### Development Server
```bash
npm start
```

Navigate to `http://localhost:4200/`. The application will automatically reload if you change any source files.

### Production Build
```bash
npm run build
```

Build artifacts will be stored in the `dist/` directory.

## 🔐 Getting Started

### 1. Create a GitHub Personal Access Token

1. Go to [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens/new)
2. Click "Generate new token (classic)"
3. Select the following scopes:
   - ✅ `copilot` - For accessing Copilot usage metrics
   - ✅ `read:org` - For reading organization data
   - ✅ `repo` - For accessing repository statistics
4. Click "Generate token" and **copy it immediately**

### 2. Login to the Dashboard

1. Open the application at `http://localhost:4200/`
2. Enter your Personal Access Token
3. Select your organization
4. Start viewing Copilot metrics!

## 📁 Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # TypeScript interfaces and types
│   │   │   ├── auth.model.ts
│   │   │   └── copilot.model.ts
│   │   └── services/        # Business logic services
│   │       ├── auth.service.ts
│   │       └── github-api.service.ts
│   ├── features/
│   │   ├── auth/
│   │   │   └── login/       # Login component
│   │   ├── dashboard/       # Main dashboard (coming soon)
│   │   ├── metrics/         # Metrics components (coming soon)
│   │   └── quality/         # Quality tracking (coming soon)
│   ├── shared/              # Shared components
│   ├── app.config.ts        # App configuration
│   └── app.routes.ts        # Routing configuration
├── environments/            # Environment configurations
└── assets/                  # Static assets
```

## 🎯 User Stories

This project implements the following user stories (tracked in [GitHub Issues](https://github.com/ankitcoforge/copilot-productivity-dashboard/issues)):

- [x] **#2** - GitHub API Integration & Authentication
- [ ] **#3** - Display Copilot Usage Metrics
- [ ] **#4** - Calculate Productivity Impact Metrics
- [ ] **#5** - Track Test Coverage & Quality Metrics

## 🛠️ Built With

- **Angular 18** - Frontend framework (standalone components)
- **TypeScript** - Programming language
- **SCSS** - Styling
- **RxJS** - Reactive programming
- **Chart.js** - Data visualization (planned)
- **Angular Material** - UI components (planned)

## 📊 GitHub API Endpoints Used

- `GET /user` - Verify authentication
- `GET /user/orgs` - List organizations
- `GET /orgs/{org}/copilot/billing` - Verify Copilot access
- `GET /orgs/{org}/copilot/usage` - Fetch usage metrics
- `GET /orgs/{org}/copilot/billing/seats` - Get active users
- `GET /repos/{owner}/{repo}/stats/contributors` - Repository statistics
- `GET /repos/{owner}/{repo}/pulls` - Pull requests data

## 🔒 Security

- Tokens are stored in `sessionStorage` (browser only, not persisted)
- SSR-safe implementation using platform detection
- No server-side token storage
- All API calls use Bearer authentication

## 📝 Development Progress

### ✅ Completed (User Story #2)
- [x] Angular workspace setup
- [x] Project structure created
- [x] Authentication service
- [x] GitHub API service
- [x] Login component with UI
- [x] Token validation
- [x] Organization selection
- [x] SSR compatibility
- [x] Build successful

### 🚧 Next Steps
- [ ] Create dashboard component (#3)
- [ ] Implement usage metrics display
- [ ] Add chart visualizations
- [ ] Calculate productivity metrics (#4)
- [ ] Track test quality (#5)

## 🤝 Contributing

This is a learning/demo project. Feel free to fork and experiment!

## 📄 License

This project is open source and available under the MIT License.

## 📧 Contact

Ankit - [@ankitcoforge](https://github.com/ankitcoforge)

Project Link: [https://github.com/ankitcoforge/copilot-productivity-dashboard](https://github.com/ankitcoforge/copilot-productivity-dashboard)

---

**Note**: This application requires access to GitHub Copilot metrics, which is only available for organizations with GitHub Copilot Business or Enterprise subscriptions.

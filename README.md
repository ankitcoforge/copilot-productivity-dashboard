# GitHub Copilot Productivity Dashboard

An Angular application to measure and track GitHub Copilot productivity benefits using GitHub native APIs.

## 🚀 Features

- **GitHub API Integration** - Secure authentication using Personal Access Tokens
- **Usage Metrics** - View Copilot adoption rates and developer engagement with Chart.js visualizations
- **Productivity Impact Metrics** - Calculate ROI, code velocity, PR metrics, and time savings
- **Test Coverage & Quality Metrics** - Track test coverage with multi-language support (8 languages)
- **Export Capabilities** - Download metrics as JSON or CSV for reporting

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
- [x] **#3** - Display Copilot Usage Metrics
- [x] **#4** - Calculate Productivity Impact Metrics
- [x] **#5** - Track Test Coverage & Quality Metrics

## 🛠️ Built With

- **Angular 18** - Frontend framework with standalone components
- **TypeScript** - Programming language
- **SCSS** - Styling with responsive design
- **RxJS** - Reactive programming for API calls
- **Chart.js** - Data visualization for usage trends
- **GitHub REST API** - Copilot metrics and organization data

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

### ✅ All Features Complete!
- [x] Angular workspace setup with SSR
- [x] Authentication with GitHub PAT
- [x] Dashboard with 6 key metrics
- [x] Chart.js visualization (dual Y-axis line chart)
- [x] Productivity metrics with ROI calculator
- [x] Test coverage tracking (8 languages)
- [x] Export functionality (JSON/CSV)
- [x] Responsive design with purple gradient theme
- [x] Navigation between all pages
- [x] Error handling and loading states

## 🤝 Contributing

This is a learning/demo project. Feel free to fork and experiment!

## 📄 License

This project is open source and available under the MIT License.

## 📧 Contact

Ankit - [@ankitcoforge](https://github.com/ankitcoforge)

Project Link: [https://github.com/ankitcoforge/copilot-productivity-dashboard](https://github.com/ankitcoforge/copilot-productivity-dashboard)

---

**Note**: This application requires access to GitHub Copilot metrics, which is only available for organizations with GitHub Copilot Business or Enterprise subscriptions.
=======
# copilot-productivity-dashboard
Angular application to measure and track GitHub Copilot productivity benefits using GitHub native APIs
>>>>>>> 56e1b74a4efb933f1b69725986035e4d7ea424ba

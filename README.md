# TinTin - Smart Financial Tracker

<div align="center">
  <h1>🪙 TinTin</h1>
  <p>Your intelligent personal finance companion</p>
  
  [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/elicharlese/TinTin)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
  [![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
</div>

## ✨ Features

### 💰 **Financial Management**
- **Budget Tracking**: Create and monitor budgets with visual progress indicators
- **Expense Tracking**: Categorize and track all your expenses
- **Income Management**: Monitor multiple income sources
- **Goal Setting**: Set and track financial goals with progress visualization

### 📊 **Analytics & Insights**
- **Dashboard**: Comprehensive financial overview with charts and metrics
- **Reports**: Detailed financial reports and analytics
- **Cash Flow**: Track money flow with interactive charts
- **Trends**: Identify spending patterns and trends

### 💼 **Investment Tracking**
- **Portfolio Management**: Track your investment portfolio
- **Performance Analytics**: Monitor investment performance
- **Asset Allocation**: Visualize your investment distribution
- **Market Insights**: Stay informed about market trends

### 🛡️ **Security & Privacy**
- **Secure Authentication**: Protected user accounts with Supabase Auth
- **Data Encryption**: All data encrypted in transit and at rest
- **Privacy First**: Your financial data stays private and secure
- **Demo Mode**: Try the app without connecting real accounts

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- Supabase account (optional for demo mode)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/elicharlese/TinTin.git
   cd TinTin
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Add your Supabase credentials (optional - app works in demo mode):
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

4. **Start the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Demo

Try TinTin without any setup:
- **Live Demo**: [https://tintin.vercel.app](https://tintin.vercel.app)
- **Demo Mode**: Works without Supabase configuration
- **Sample Data**: Includes realistic financial data for testing

## 🛠️ Tech Stack

### Frontend
- **[Next.js 15](https://nextjs.org/)** - React framework with App Router
- **[React 19](https://reactjs.org/)** - UI library
- **[TypeScript](https://www.typescriptlang.org/)** - Type safety
- **[Tailwind CSS](https://tailwindcss.com/)** - Styling
- **[shadcn/ui](https://ui.shadcn.com/)** - UI components
- **[Recharts](https://recharts.org/)** - Data visualization

### Backend
- **[Supabase](https://supabase.com/)** - Backend as a Service
- **[PostgreSQL](https://www.postgresql.org/)** - Database
- **[Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)** - Data security

### Development
- **[Vercel](https://vercel.com/)** - Deployment platform
- **[ESLint](https://eslint.org/)** - Code linting
- **[Prettier](https://prettier.io/)** - Code formatting
- **[Jest](https://jestjs.io/)** - Testing framework

## 📁 Project Structure

```
TinTin/
├── app/                    # Next.js app directory
│   ├── (auth)/            # Authentication pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── landing/           # Landing page components
│   ├── ui/                # Reusable UI components
│   └── ...                # Feature components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility functions
├── types/                 # TypeScript definitions
├── docs/                  # Documentation
├── backend/               # Backend services
└── public/                # Static assets
```

## 🎨 Screenshots

### Landing Page
Modern, conversion-optimized landing page with features, pricing, and testimonials.

### Dashboard
Comprehensive financial overview with interactive charts and key metrics.

### Budget Tracking
Visual budget management with progress indicators and category breakdowns.

### Investment Portfolio
Track your investments with performance analytics and allocation charts.

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. **One-click deployment**
   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/elicharlese/TinTin)

2. **Manual deployment**
   ```bash
   # Install Vercel CLI
   npm i -g vercel
   
   # Deploy
   vercel --prod
   ```

### Environment Variables for Production
Set these in your Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 📖 Documentation

- **[API Documentation](./docs/api/)** - Backend API reference
- **[Component Library](./docs/components/)** - UI component documentation
- **[Deployment Guide](./docs/DEPLOYMENT_GUIDE.md)** - Deployment instructions
- **[Performance Guide](./docs/PERFORMANCE_GUIDE.md)** - Performance optimization
- **[Contributing Guide](./docs/CONTRIBUTING.md)** - How to contribute

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./docs/CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **[Elias Estrada](https://github.com/elicharlese)** - Creator & Lead Developer

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/) and [Supabase](https://supabase.com/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Deployed on [Vercel](https://vercel.com/)

## 📞 Support

- **Documentation**: [docs/](./docs/)
- **Issues**: [GitHub Issues](https://github.com/elicharlese/TinTin/issues)
- **Email**: [elicharles.e@gmail.com](mailto:elicharles.e@gmail.com)

---

<div align="center">
  <p>Made with ❤️ by the TinTin team</p>
  <p>⭐ Star this repository if you find it helpful!</p>
</div>

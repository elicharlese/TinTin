# Production Deployment Guide

## Overview
This guide covers deploying TinTin to production environments with proper configuration and optimization.

## Deployment Options

### 1. Vercel (Recommended)
Vercel is optimized for Next.js applications and provides seamless deployment.

#### Prerequisites
- Vercel account (free tier available)
- GitHub repository access
- Environment variables configured

#### Steps
1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables**
   - Go to Vercel dashboard
   - Select your project
   - Navigate to Settings → Environment Variables
   - Add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Netlify
Alternative deployment option with similar features.

#### Steps
1. **Build the project**
   ```bash
   pnpm build
   ```

2. **Deploy to Netlify**
   - Connect GitHub repository
   - Set build command: `pnpm build`
   - Set publish directory: `.next`
   - Configure environment variables

### 3. Custom Server
Deploy to any hosting provider with Node.js support.

#### Steps
1. **Prepare for deployment**
   ```bash
   pnpm build
   ```

2. **Start production server**
   ```bash
   pnpm start
   ```

## Environment Variables

### Required Variables
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous key

### Payment Configuration (Cryptocurrency)
- `PRO_TREASURY_WALLET`: Solana wallet address for receiving Pro subscription payments
- `PRO_PRICE_LAMPORTS`: Price in lamports for Pro subscription (e.g., 99000000 for ~$9.99)
- `SOLANA_RPC_URL`: Solana RPC endpoint URL (defaults to mainnet-beta)

### Optional Variables
- `NEXT_PUBLIC_SITE_URL`: Your production domain
- `NEXT_PUBLIC_ENVIRONMENT`: Set to "production"
- `NEXT_PUBLIC_PRO_TREASURY_WALLET`: Public version of treasury wallet (for client-side display)
- `NEXT_PUBLIC_PRO_PRICE_LAMPORTS`: Public version of Pro price (for client-side display)
- `NEXT_PUBLIC_SOLANA_RPC_URL`: Public version of Solana RPC URL

## Post-Deployment Checklist

### Performance
- [ ] Verify Core Web Vitals scores
- [ ] Check bundle size optimization
- [ ] Test loading speeds
- [ ] Verify image optimization

### Security
- [ ] Ensure HTTPS is enabled
- [ ] Verify SSL certificates
- [ ] Check security headers
- [ ] Validate environment variable security

### Functionality
- [ ] Test all landing page features
- [ ] Verify authentication flow
- [ ] Check API endpoints
- [ ] Test mobile responsiveness

### Monitoring
- [ ] Set up error tracking
- [ ] Configure performance monitoring
- [ ] Set up uptime monitoring
- [ ] Enable analytics

## Troubleshooting

### Common Issues
1. **Build Failures**: Check environment variables and dependencies
2. **Supabase Connection**: Verify URL and key configuration
3. **Performance Issues**: Review bundle size and optimization
4. **SSL Issues**: Check domain configuration and certificates

### Support
- Check deployment logs for detailed error messages
- Review Vercel/Netlify documentation
- Consult Next.js deployment guides

## Maintenance

### Regular Tasks
- Monitor application performance
- Update dependencies regularly
- Review security updates
- Backup database and configurations

### Scaling
- Monitor traffic patterns
- Consider CDN implementation
- Optimize database queries
- Implement caching strategies

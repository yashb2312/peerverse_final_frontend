# Neon Database Setup for PeerSync

## ✅ Your app is already connected to Neon!

Your application is configured to use Neon PostgreSQL database with the connection string in your `.env` file.

## 🚀 Quick Setup

### 1. Test Connection
```bash
cd BACKEND
npm run test-db
```

### 2. Initialize Database Tables
```bash
cd BACKEND
npm run init-db
```

### 3. Deploy to Vercel
```bash
# Run from root directory
deploy-neon.bat
```

## 🔧 Environment Variables

Make sure these are set in your Vercel dashboard:

- `DATABASE_URL`: Your Neon connection string (already configured)
- `JWT_SECRET`: Your JWT secret key
- `MAILJET_API_KEY`: Your Mailjet API key
- `MAILJET_SECRET_KEY`: Your Mailjet secret key
- `MAILJET_SENDER_EMAIL`: Your sender email
- `NODE_ENV`: production

## 📊 Database Features

Your Neon database includes:
- ✅ User authentication (mentors & mentees)
- ✅ Mentor/Mentee profiles
- ✅ Video call sessions
- ✅ Blog system with likes/comments
- ✅ Community features
- ✅ Notifications system
- ✅ Favorites system

## 🔍 Monitoring

- **Neon Console**: Monitor your database at https://console.neon.tech
- **Connection Pooling**: Enabled for better performance
- **SSL**: Enabled for security

## 🛠️ Troubleshooting

If you encounter issues:

1. **Connection Error**: Check your DATABASE_URL in .env
2. **Table Missing**: Run `npm run init-db`
3. **Deployment Issues**: Ensure all environment variables are set in Vercel

## 📈 Performance Tips

- Connection pooling is already configured
- Indexes are created for better query performance
- SSL is enabled for security
- Prepared statements prevent SQL injection

Your PeerSync application is production-ready with Neon PostgreSQL! 🎉
export default () => ({
  mongodb: {
    uri:
      process.env.MONGODB_URI ||
      'mongodb+srv://shopai_user:Shopai123@cluster0.tdowe.mongodb.net/shopai',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },
  port: process.env.PORT || 3000,
});

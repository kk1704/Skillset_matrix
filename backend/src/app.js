const express = require('express');
const app = express();

app.use(express.json());

// Health check route
app.get('/health', (req, res) => {
  res.status(200).send('Server is healthy');
});

// API Routes
const categoryRoutes = require('./routes/categoryRoutes');
const serviceLineRoutes = require('./routes/serviceLineRoutes');
const vendorRoutes = require('./routes/vendorRoutes');

app.use('/api/categories', categoryRoutes);
app.use('/api/servicelines', serviceLineRoutes);
app.use('/api/vendors', vendorRoutes);

const skillRoutes = require('./routes/skillRoutes');
const certificationRoutes = require('./routes/certificationRoutes');

app.use('/api/skills', skillRoutes);
app.use('/api/certifications', certificationRoutes);

const reportRoutes = require('./routes/reportRoutes');
app.use('/api/reports', reportRoutes);


module.exports = app;

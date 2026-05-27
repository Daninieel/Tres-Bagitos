const app = require('./app');

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Tres Bagitos Server running on http://localhost:${PORT}`);
});

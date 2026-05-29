const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const progressRoutes = require('./routes/progress');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

app.use('/api/progress', progressRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});


const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");

const logger = require("./middleware/logger");

const {
    notFound,
    errorHandler
} = require("./middleware/errorhandler");


dotenv.config();


const app = express();


app.use(cors());
app.use(express.json());
app.use(logger);


app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "StudyAI server is running successfully!"
    });
});


app.use("/api/tasks", taskRoutes);


app.use(notFound);


app.use(errorHandler);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(
        `StudyAI server running on port ${PORT}`
    );
});

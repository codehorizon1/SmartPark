
import "dotenv/config";
import app from "./app.js";
import connectDatabase from "./config/database.js";

const PORT = process.env.PORT || 5001;

const startServer = async () => {
  try {
    // Connect to MongoDB before starting the API
    await connectDatabase();

    // Start Express server
    app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("       SMARTPARK BACKEND");
      console.log("-----------------------------------");
      console.log(`Server running at: http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log("-----------------------------------");
    });
  } catch (error) {
    console.error("Failed to start SmartPark:", error.message);
    process.exit(1);
  }
};

startServer();

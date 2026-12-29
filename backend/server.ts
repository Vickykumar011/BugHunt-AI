import express, { Request, Response } from "express";
import testRoutes from "./routes/testRoutes.js";
import path from "node:path";

const app = express();

const PORT = 3000;

app.use(express.json());


//app.get("/", (req: Request, res: Response) => {
//  res.send("Welcome to BugHunt-AI Backend!");
//});

app.get("/", (req: Request, res: Response) => {
  res.sendFile(path.resolve(process.cwd(), "frontend", "index.html"));
});


// Health Check API
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "BugHunt-AI backend is healthy",
    timestamp: new Date().toISOString()
  });
});

app.use(
  express.static(path.resolve(process.cwd(), "frontend"))
);


app.use("/api", testRoutes);

app.listen(PORT, () => {
  console.log(`BugHunt-AI server running at http://localhost:${PORT}`);
});
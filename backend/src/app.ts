import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { customerRoutes } from "./modules/customers/customers.routes.js";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes.js";
import { financeRoutes } from "./modules/finance/finance.routes.js";
import { productRoutes } from "./modules/products/products.routes.js";
import { reportRoutes } from "./modules/reports/reports.routes.js";
import { saleRoutes } from "./modules/sales/sales.routes.js";
import { settingsRoutes } from "./modules/settings/settings.routes.js";
import { stockRoutes } from "./modules/stock/stock.routes.js";
import { userRoutes } from "./modules/users/users.routes.js";
import { errorMiddleware, notFoundMiddleware } from "./middlewares/error.middleware.js";

export const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);
app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ success: true, data: { status: "ok" }, message: "API online" });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/users", userRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", settingsRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import walletRouter from "./wallet";
import servicesRouter from "./services";
import topupsRouter from "./topups";
import ordersRouter from "./orders";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(walletRouter);
router.use(servicesRouter);
router.use(topupsRouter);
router.use(ordersRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;

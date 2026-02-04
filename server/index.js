const express = require('express');
const bodyParser = require("body-parser");
const cors = require("cors");
const app = express();
const { runPlotAutomationJob } = require("./app/controller/farmer-controller");
var corsOptions = {
  origin: '*',
  credentials: true,            //access-control-allow-credentials:true
  optionSuccessStatus: 200,
};
app.use(cors(corsOptions));
// parse requests of content-type - application/json
app.use(bodyParser.json());
// parse requests of content-type - application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));


// connect db
const db = require("./app/models");
const { mongoose } = require("./app/models");
const automationConfig = {
  enabled: process.env.PLOT_AUTOMATION_ENABLED !== "false",
  intervalMinutes: parseInt(process.env.PLOT_AUTOMATION_INTERVAL_MINUTES || "60", 10),
  overwrite: process.env.PLOT_AUTOMATION_OVERWRITE === "true",
  dryRun: process.env.PLOT_AUTOMATION_DRY_RUN === "true",
  clusterId: process.env.PLOT_AUTOMATION_CLUSTER || null,
  initialDelayMs: parseInt(process.env.PLOT_AUTOMATION_INITIAL_DELAY_MS || "60000", 10)
};

let automationTimer = null;
let automationInFlight = false;

const triggerPlotAutomation = async (source = "scheduler") => {
  if (automationInFlight) {
    console.log(`[PlotAutomation] Skip ${source}, job already running`);
    return;
  }
  automationInFlight = true;
  try {
    const { payload } = await runPlotAutomationJob({
      overwrite: automationConfig.overwrite,
      clusterId: automationConfig.clusterId,
      dryRun: automationConfig.dryRun
    });
    const summary = payload.summary || {};
    console.log(
      `[PlotAutomation] ${payload.message} | Mode: ${payload.mode || "live"} | ` +
      `Farmers: ${summary.totalFarmers || 0}, Created: ${summary.plotsCreated || 0}, ` +
      `Updated: ${summary.plotsUpdated || 0}, Skipped: ${summary.plotsSkipped || 0}, ` +
      `Errors: ${summary.errorsCount || 0}`
    );
  } catch (error) {
    console.error("[PlotAutomation] Job failed:", error.message || error);
  } finally {
    automationInFlight = false;
  }
};

const startAutomationScheduler = () => {
  if (!automationConfig.enabled) {
    console.log("[PlotAutomation] Automatic sync disabled.");
    return;
  }

  if (!automationConfig.intervalMinutes || Number.isNaN(automationConfig.intervalMinutes)) {
    console.warn("[PlotAutomation] Invalid interval configuration. Disabling scheduler.");
    return;
  }

  const intervalMs = automationConfig.intervalMinutes * 60 * 1000;
  console.log(
    `[PlotAutomation] Automatic sync enabled. Interval: ${automationConfig.intervalMinutes} minutes` +
    (automationConfig.clusterId ? ` | Cluster filter: ${automationConfig.clusterId}` : "") +
    (automationConfig.overwrite ? " | Overwrite mode" : "") +
    (automationConfig.dryRun ? " | Dry run (no writes)" : "")
  );

  setTimeout(() => triggerPlotAutomation("initial"), automationConfig.initialDelayMs);
  automationTimer = setInterval(() => triggerPlotAutomation("interval"), intervalMs);
};

db.mongoose
  .connect(db.url, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => {
    console.log("Connected to the database!");
    startAutomationScheduler();
  })
  .catch(err => {
    console.log("Cannot connect to the database!", err);
    process.exit();
  });



require("./app/routes/farm-machine-route")(app);
require("./app/routes/cluster-route")(app);
require("./app/routes/farmer-route")(app);
require("./app/routes/plot-route")(app);
require("./app/routes/driver-route")(app);
require("./app/routes/state-route")(app);
require("./app/routes/district-route")(app);
require("./app/routes/common-route")(app);
require("./app/routes/owner-type-route")(app);
require("./app/routes/farm-season-route")(app);
require("./app/routes/crop-type-route")(app);
require("./app/routes/crop-sub-type-route")(app);
require("./app/routes/variety-route")(app);
require("./app/routes/user-route")(app);
require("./app/routes/clusterManager-route")(app);
require("./app/routes/auth-route")(app);
require("./app/routes/clusterId.route")(app);
require("./app/routes/machine-route")(app);
require("./app/routes/machine-history.routes")(app);
require("./app/routes/implement-name-route")(app);
require("./app/routes/category-route")(app);
require("./app/routes/implement-identifier-route")(app);
require("./app/routes/vendor-route")(app);
require("./app/routes/machine-hp-route")(app);
require("./app/routes/machine-brand-route")(app);
require("./app/routes/cultivation-route")(app);


// set port, listen for requests
const PORT = process.env.PORT || 8081;
app.get("/", (req, res) => res.json({ message: "Welcome to AgriX Delivery History Application!" }));



app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});

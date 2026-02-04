const { authJwt } = require("../middleware");
const controller = require("../controller/machine-history.controller");

module.exports = app => {
  const router = require("express").Router();

  // GET all machine history entries
  // Relaxed to any authenticated user so history can be viewed by non-admin roles
  router.get(
    "/",
    [authJwt.verifyToken],
    controller.getAllMachineHistory
  );

  // You can add more endpoints later like POST, PUT etc.

  app.use("/api/machine-history", router);
};
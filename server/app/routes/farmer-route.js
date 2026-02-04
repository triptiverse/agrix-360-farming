const authJwt = require("../middleware/authJwt.js");
module.exports = app => {
  const farmer = require("../controller/farmer-controller");
  var router = require("express").Router();

  router.get("/page", [authJwt.verifyToken, authJwt.isAdmin], farmer.farmer);
  router.get("/cluster/page/:_clusterId/",[authJwt.verifyToken, authJwt.isAdmin],farmer.farmerData);
  router.get("/", [authJwt.verifyToken, authJwt.isAdmin], farmer.allFarmer);
  router.get("/:id", [authJwt.verifyToken, authJwt.isAdmin], farmer.farmerById);
  router.get("/farmerSearch/data", [authJwt.verifyToken, authJwt.isAdmin], farmer.searchFarmer);
  router.post("/",[authJwt.verifyToken, authJwt.isAdmin], farmer.addFarmer);
  // router.post("/bulkUpdateClusterIds", farmer.bulkUpdateClusterIds);
  router.put("/:id", [authJwt.verifyToken, authJwt.isAdmin], farmer.updateFarmerById);
  router.delete("/:id", farmer.deleteFarmerById);
  router.get("/cluster/openApi/:clusterid",farmer.machineFarmersByClusterId);
  router.get("/clusterSearch/:key", [authJwt.verifyToken, authJwt.isAdmin], farmer.farmerCluster);
  router.get("/countFarmers/:clusterId",farmer.FarmersByClusterId);
  router.get("/countFarmersPlots/:farmerId",farmer.findPlotsByFarmerId);
  router.get("/countFarmersIds/:clusterId",farmer.FarmersByClusterIdFarm);
  router.post("/automate-plots", [authJwt.verifyToken, authJwt.isAdmin], farmer.automatePlotsWithFarmerDetails);
  router.get("/automate-plots", [authJwt.verifyToken, authJwt.isAdmin], farmer.automatePlotsWithFarmerDetails);

  // app.use('/api/farmer', [authJwt.verifyToken, authJwt.isAdmin], router);
  app.use('/api/farmer', router);

};
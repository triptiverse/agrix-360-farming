const { authJwt } = require("../middleware");
const multer = require("multer");

module.exports = app => {
  const plot = require("../controller/plot-controller");
  var router = require("express").Router();
  const storage = multer.memoryStorage();
const upload = multer({ storage: storage });



  router.get("/", [authJwt.verifyToken, authJwt.isAdmin], plot.plot);
  router.post("/", [authJwt.verifyToken, authJwt.isAdmin], plot.addPlot);
  router.get("/:farmerId", [authJwt.verifyToken, authJwt.isAdmin], plot.plotsByFarmerId);
  router.get("/openApi/:farmerId", plot.plotsByFarmerId);
  router.get("/plotById/:id", [authJwt.verifyToken, authJwt.isAdmin], plot.plotById);
  router.get("/plotSearch/data", [authJwt.verifyToken, authJwt.isAdmin], plot.searchPlot);
  router.get("/plotcount/:farmerId", [authJwt.verifyToken, authJwt.isAdmin], plot.plotCountByFarmerId);
  router.get("/page/:farmerId", [authJwt.verifyToken, authJwt.isAdmin], plot.plotListByPage);
  router.get("/farmer/:farmerId", plot.plotByfarmerId);
  router.put("/:id", [authJwt.verifyToken, authJwt.isAdmin], plot.updatePlotById);
  router.delete("/:id", [authJwt.verifyToken, authJwt.isAdmin], plot.deletePlotById);
  router.get("/clusterId/:_id", [authJwt.verifyToken, authJwt.isAdmin], plot.plotByClusterId);
  router.post("/upload/:id", upload.array("kmlFiles"), plot.uploadKMLFiles);
  router.delete('/deleteAllKMLFiles/:id/', plot.deleteAllKMLFiles);

  app.use('/api/plot', router);
};
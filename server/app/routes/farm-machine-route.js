const { authJwt } = require("../middleware");

module.exports = app => {
  const farmMachine = require("../controller/farm-machine-controller");
  var router = require("express").Router();

  router.post("/operation/start", farmMachine.operationStart);
  router.post("/operation/stop", farmMachine.operationStop);
  router.post("/operation/machine/stop", farmMachine.operationMachineStop);
  router.get("/operation", farmMachine.operationAll);
  router.get("/operationhistory/:phoneNumber" ,farmMachine.getHistoryByPhone)
  router.get("/operation-history/farmer/:farmerId" ,farmMachine.getHistoryByFarmerId)
  router.get("/operation/:key", farmMachine.operationByMachineId);
  router.delete("/:id",farmMachine.deleteMachineRecordById);
  router.get("/page", farmMachine.operationByPage);
  router.post('/update-all-driverids', farmMachine.updateAllDriverIds);
  router.get("/machineSearch/data" ,farmMachine.searchMachineId); 
  router.post("/", farmMachine.updateMachineHistory);
  router.post("/init", farmMachine.initMachineHistory);

  app.use('/api/farm-machine', router);
  
};
module.exports = app => {
    const clusterManager = require("../controller/clusterManager-controller")
    var router = require("express").Router();

    // router.post("/addCluster" , clusterId.addCluster);
    router.get("/" , clusterManager.allClusterManagers);
    // router.get("/:id" , clusterId.getByClusterId);
    
    app.use('/api/clusterManager', router);
};

const db = require("../models");
const ClusterManagers = db.clusterManager;

exports.allClusterManagers = (req, res) => {
    const condition = { role: "CLUSTER_MANAGER" };
  
    ClusterManagers.find(condition)
      .then(data => {
        res.send(data);
        console.log("clusterManager",data);
      })
      .catch(err => {
        res.status(500).send({
          message:
            err.message || "Some error occurred while retrieving Cluster Managers."
        });
      });
  }
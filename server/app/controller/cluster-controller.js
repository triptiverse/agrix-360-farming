const db = require("../models");
const Cluster = db.cluster;
const Farmer =db.farmer;
const Plot =db.plot;
const ClusterManager =db.clusterManager;

exports.cluster = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);

    const skip = (page - 1) * size;

    const cluster = await Cluster.find({
      $or: [
        { status: { $eq: "active" } },
        { status: { $exists: false } }
      ]
    }).skip(skip).limit(size);
    const totalActiveClusters = await Cluster.countDocuments({ status: "active" });
    const totalClustersWithNoStatus = await Cluster.countDocuments({ status: { $exists: false } });
    const total = totalActiveClusters + totalClustersWithNoStatus;
    res.json({
      cluster,
      total,
      page,
      size
    });
  } catch (error) {
    console.log(error)
    res.status(400).json(error)
  }
}


// Get Cluster
exports.allCluster = (req, res) => {
  const clusterCode = req.query.clusterCode;
  const condition = clusterCode 
  ? { 
      clusterCode: { $regex: new RegExp(clusterCode), $options: "i" },
      $or: [
        { status: 'active' },
        { status: { $exists: false } }
      ]
    } 
  : {
      $or: [
        { status: 'active' }, 
        { status: { $exists: false } }
      ]
    };

Cluster.find(condition)
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving cluster Code."
      });
    });
}


// Add Cluster
exports.addCluster = (req, res) => {
  const clusterCode = req.body.clusterCode;
  Cluster.findOne({ clusterCode: clusterCode })
    .then(existingCluster => {
      if (existingCluster) {
        return res.status(400).send({
          message: "ClusterId already exists in the database"
        });
      } else {
        const cluster = new Cluster({
          status:'active',
          clusterName: req.body.clusterName,
          clusterCode: req.body.clusterCode,
          clusterManager: req.body.clusterManager,
          upiId: req.body.upiId,
          village: req.body.village,
          district: req.body.district,
          state: req.body.state,
          officeAddress: req.body.officeAddress,
          contactDetail: req.body.contactDetail,
          customerState: req.body.customerState,
          sales: req.body.sales,
          purchase: req.body.purchase,
          expenditure: req.body.expenditure,
          hrBasicDetails: req.body.hrBasicDetails,
          leadDetails: req.body.leadDetails,
          latitude: req.body.latitude,
          longitude: req.body.longitude
        });
        return cluster.save()
        .then(data => {
          res.send(data);
        })
        .catch(error => {
          res.status(500).send({
            message: "Some error occurred while creating the cluster"
          });
        });
    }
  })
  .catch(error => {
    res.status(500).send({
      message: "Some error occurred while checking for existing cluster"
    });
  });
};

exports.clusterById = (req, res) => {
  const id = req.params.id;
  Cluster.findById(id)
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Cluster with id " + id });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving Cluster with id=" + id });
    });
};


// Get clusters by state
exports.getClustersByState = async (req, res) => {
  try {
    const state = req.params.stateId;
    const clusters = await Cluster.find({ state: state }); 
    res.status(200).json(clusters);
  } catch (error) {
    console.error("Error retrieving clusters by state:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//get farmer by cluster
exports.getFarmersInCluster = (req, res) => {
  const clusterId = req.params.clusterId; 
  Farmer.find({ clusterId: clusterId ,$or: [ { status: { $eq: "active" } },{ status: { $exists: false } } ]})
    .then(farmers => {
      return Plot.find({ clusterId: clusterId ,$or: [ { status: { $eq: "active" } }, { status: { $exists: false } }]})
        .then(plots => {
          res.status(200).send({ totalFarmers: farmers.length, totalPlots: plots.length});
        });
    })
    .catch(err => {
      res.status(500).send({
        message: "Error retrieving farmers in the cluster: " + err.message
      });
    });
};


// search api for cluster by ClusterCode or clusterName...
exports.searchCluster = (req, res) => {
  const searchTerm = req.query.clusterName ? req.query.clusterName.trim() : null;

  if (!searchTerm) {
    return res.status(400).send({ message: "Enter Cluster name" });
  }
  const clusterNameRegex = { $regex: new RegExp(".*" + searchTerm + ".*", "i") };

  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const skip = (page - 1) * size;

 const query = { clusterName: clusterNameRegex };

  Cluster.find(query)
  .skip(skip)
  .limit(size)
  .then(data => {
    if (!data || data.length === 0)
      res.status(404).send({ message: "Cluster Not found" });
    else {
      Cluster.countDocuments(query).then(total => {
        res.send({
          data,
          total,
        });
      });
    }
  })
  .catch(err => {
    res.status(500).send({ message: "Error retrieving machine with implement Code" + err });
  });
};



exports.updateClusterById = async (req, res) => {
  const clusterCode = req.body.clusterCode;
  const id = req.params.id;

  Cluster.findOne({ clusterCode: clusterCode, _id: { $ne: id } })
    .then(async existingCluster => {
      if (existingCluster) {
        return res.status(400).send({
          message: "ClusterId already exists in the database"
        });
      } else {
        if (!req.body) {
          return res.status(400).send({
            message: "Data to update cannot be empty!"
          });
        }

        const clusterManager = await ClusterManager.findOne({ _id: req.body.clusterManagerId });
        if (clusterManager) {
          req.body.clusterManager = `${clusterManager.firstName} ${clusterManager.lastName}`;
        }

        Cluster.findByIdAndUpdate(id, req.body, { new: true, useFindAndModify: false })
          .then(data => {
            if (!data) {
              res.status(404).send({
                message: `Cannot update Cluster with id=${id}. Maybe Cluster was not found!`
              });
            } else {
              res.send(data); 
            }
          })
          .catch(err => {
            res.status(500).send({
              message: "Error updating Cluster with id=" + id
            });
          });
      }
    })
    .catch(err => {
      res.status(500).send({
        message: "Error finding Cluster with clusterCode=" + clusterCode
      });
    });
};


//delete cluster
exports.deleteClusterById = async (req, res) => {
  try {
    const id = req.params.id;
    const clusterToDelete = await Cluster.findById(id);

    if (!clusterToDelete) {
      return res.status(404).send({
        message: `Cannot delete Cluster with id=${id}. Cluster not found!`,
      });
    }
    const clustersInState = await Cluster.find({ state: clusterToDelete.state });

    let highestCluster = null;
    for (const cluster of clustersInState) {
      if (!highestCluster || cluster._id > highestCluster._id) {
        highestCluster = cluster;
      }
    }
    if (highestCluster && highestCluster._id.equals(clusterToDelete._id)) {
      await Cluster.findByIdAndUpdate(id, { $set: { status: "inactive" } });

      // const previousInactiveClusters = await Cluster.find({
      //   state: clusterToDelete.state,
      //   status: "inactive",
      //   _id: { $lt: clusterToDelete._id },
      // });

      // if (previousInactiveClusters.length > 0) {
      //   await Cluster.deleteMany({
      //     state: clusterToDelete.state,
      //     status: "inactive",
      //     _id: { $lt: clusterToDelete._id },
      //   });
      // }
    } else {
      await Cluster.findByIdAndRemove(id);
    }
    res.send({ message: "Cluster deleted successfully!" });
  } catch (error) {
    console.error("Error deleting cluster:", error);
    res.status(500).send({ message: "Could not delete cluster" });
  }
};




// exports.deleteClusterById = (req, res) => {
//   const id = req.params.id;
//   Cluster.findByIdAndRemove(id)
//     .then(data => {
//       if (!data) {
//         res.status(404).send({
//           message: `Cannot delete Cluster with id=${id}. Maybe Cluster was not found!`
//         });
//       } else {
//         res.send({
//           message: "Cluster was deleted successfully!"
//         });
//       }
//     })
//     .catch(err => {
//       res.status(500).send({
//         message: "Could not delete Farmer with id=" + id
//       });
//     });
// };
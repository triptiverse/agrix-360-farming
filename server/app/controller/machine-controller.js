const db = require("../models");
const Machine = db.machine;

// Add Machine
exports.addMachine = async (req, res) => {
  try {
    const cluster = req.body.cluster;
    const machinesInCluster = await Machine.find({ cluster });
    let implementCodePrefix;
    if (machinesInCluster.length === 0) {
      implementCodePrefix = "0001";
    } else {
      const highestImplementCodeMachine = machinesInCluster.reduce((prev, current) => {
        const prevIndex = parseInt(prev.implementCode.match(/\d+$/)[0]);
        const currentIndex = parseInt(current.implementCode.match(/\d+$/)[0]);
        return prevIndex > currentIndex ? prev : current;
      });
      const highestIndex = parseInt(highestImplementCodeMachine.implementCode.match(/\d+$/)[0]);
      implementCodePrefix = (highestIndex + 1).toString().padStart(4, '0');
    }
    
    const implementCodePrefixs = cluster + req.body.implementIdentifier + implementCodePrefix;
  const machine = new Machine({
    status:"active",
    implementCode: implementCodePrefixs,
    implementNameId: req.body.implementNameId,
    implementCategoryId: req.body.implementCategoryId,
    ownershipId: req.body.ownershipId,
    horsePower: req.body.horsePower,
    wheelDrive: req.body.wheelDrive,
    machineBrand: req.body.machineBrand,
    model: req.body.model,
    cluster: req.body.cluster,
    clusterCode: req.body.clusterCode,
    implementIdentifier: req.body.implementIdentifier,
    imieNo: req.body.imieNo,
    simNo: req.body.simNo,
    simType: req.body.simType,
  });

  const savedMachine = await machine.save();
    
  res.send(savedMachine);
} catch (error) {
  console.error("Error adding machine:", error);
  res.status(500).send({
    message: error.message || "Some error occurred while creating the machine",
  });
}
};


exports.allMachine = (req, res) => {
  Machine.find()
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Machine " });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving Machine" });
    });
}


// Get Machine
exports.machine = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);

    const skip = (page - 1) * size;

    const query = {
      $or: [
        { status: { $exists: false } }, 
        { status: "active" } 
      ]
    };
    const total = await Machine.countDocuments(query);
    const machine = await Machine.find(query).skip(skip).limit(size);
    res.json({
      machine,
      total,
      page,
      size,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json(error);
  }
};


// get api for machine...
exports.machineById = (req, res) => {
  const id = req.params.id;
  Machine.findById(id)
    .then((data) => {
      if (!data)
        res.status(404).send({ message: "Not found Machine with id " + id });
      else res.send(data);
    })
    .catch((err) => {
      res.status(500).send({
        message: "Error retrieving Machine with id=" + err,
      });
    });
};


// search api for machine by implementCode...
exports.searchMachine = (req, res) => {
  const implementCodeSubstring = req.query.implementCode;
  const implementCode = { $regex: ".*" + implementCodeSubstring + ".*", $options: "i" };
   const page = parseInt(req.query.page) || 1;
   const size = parseInt(req.query.size) || 10;
  const skip = (page - 1) * size;

  const query = { implementCode: implementCode };

  if (!implementCodeSubstring) {
    return res.status(400).send({ message: "Enter Implement Code" });
  }
  Machine.find(query)
    .skip(skip)
    .limit(size)
    .then(data => {
      if (!data || data.length === 0)
        res.status(404).send({ message: "Implement Code Not found" });
      else {
        Machine.countDocuments(query).then(total => {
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



// Edit/update machine Id
exports.updateMachineById = (req, res) => {
  if (!req.body) {
    return res.status(400).send({
      message: "Data to update can not be empty!",
    });
  }
  const id = req.params.id;
  Machine.findByIdAndUpdate(id, req.body, { useFindAndModify: false })
    .then((data) => {
      if (!data) {
        res.status(404).send({
          message: `Cannot update machine with id=${id}. Maybe machine was not found!`,
        });
      } else res.send({ message: "machine was updated successfully." });
    })
    .catch((err) => {
      res.status(500).send({
        message: "Error updating machine with id=" + err,
      });
    });
};

// Get machines by cluster and implement identifier
exports.getMachinesByClusterAndIdentifier = async (req, res) => {
  try {
    const { cluster, implementIdentifier } = req.params;

    const machines = await Machine.find({ cluster, implementIdentifier });
    res.send(machines);
  } catch (error) {
    console.error("Error retrieving machines:", error);
    res.status(500).send({ message: "Could not retrieve machines: " + error });
  }
};

// delete api for machine...!
// exports.deleteMachineById = (req, res) => {
//   const id = req.params.id;
//   Machine.findByIdAndRemove(id)
//     .then((data) => {
//       if (!data) {
//         res.status(404).send({
//           message: `Cannot delete machine with id=${id}. Maybe machine was not found!`,
//         });
//       } else {
//         res.send({
//           message: "machine was deleted successfully!",
//         });
//       }
//     })
//     .catch((err) => {
//       res.status(500).send({
//         message: "Could not delete machine with id =" + err,
//       });
//     });
// };

exports.deleteMachineById = async (req, res) => {
  try {
    const id = req.params.id;
    const machineToDelete = await Machine.findById(id);
    
    if (!machineToDelete) {
      return res.status(404).send({
        message: `Cannot delete machine with id=${id}. Machine not found!`,
      });
    }

    const { cluster, implementIdentifier } = machineToDelete;
    const machinesInClusterAndIdentifier = await Machine.find({ cluster, implementIdentifier });

    const highestImplementCodeMachine = machinesInClusterAndIdentifier.reduce((prev, current) => {
      return prev.implementCode > current.implementCode ? prev : current;
    });

    const isHighestImplementCode = machineToDelete.implementCode === highestImplementCodeMachine.implementCode;

    const previousInactiveMachines = await Machine.find({
      cluster,
      implementIdentifier,
      status: 'inactive',
      implementCode: { $lt: machineToDelete.implementCode }
    });

    for (const prevMachine of previousInactiveMachines) {
      await prevMachine.remove();
    }

    if (isHighestImplementCode) {
      machineToDelete.status = 'inactive';
      await machineToDelete.save();
      return res.send({
        message: "Machine was set inactive successfully!",
      });
    } else {
      await machineToDelete.remove();
      return res.send({
        message: "Machine was deleted successfully!",
        previousInactiveMachines
      });
    }
  } catch (err) {
    return res.status(500).send({
      message: "Could not delete machine: " + err,
    });
  }
};



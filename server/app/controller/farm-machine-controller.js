const db = require("../models");
const FarmMachine = db.farmMachine;


// add Farm machine..
exports.operationStart = (req, res) => {
  if (!req.body.farmerId) {
    res.status(400).send({ message: "Content can not be empty" });
    return;
  }
  const farmMachine = new FarmMachine({
    machineId: req.body.machineId,
    scheduleDate: req.body.scheduleDate,
    clusterId: req.body.clusterId,
    driverId: req.body.driverId,
    attachmentId: req.body.attachmentId,
    phoneNumber: req.body.farmerId,
    farmerId: req.body.farmerId,
    plotId: req.body.plotId,
    cropTypeId:req.body.cropTypeId,
    cropTypeVal:req.body.cropTypeVal,
    farmingSeasonId:req.body.farmingSeasonId,
    startTime: req.body.startTime,
    stopTime: '',
    uniqueId: req.body.uniqueId,
  });

  farmMachine
    .save(farmMachine)
    .then(data => {
      res.send(data);
    })
    .catch(error => {
      res.status(500).send({
        message:
          error.message || "some error occurred while creating the farmMachine"
      });
    });
}

// update farm-machine...
exports.operationStop = (req, res) => {
  
  if (!req.body) {
    return res.status(400).send({
      message: "Data to update can not be empty!"
    });
  }
  const id = req.body._id;

  FarmMachine.findByIdAndUpdate(id, req.body, { useFindAndModify: false })
    .then(data => {
      if (!data) {
        res.status(404).send({
          message: `Cannot update FarmMachine with id=${id}. Maybe FarmMachine was not found!`
        });
      } else res.send({ message: "FarmMachine was updated successfully." });
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating FarmMachine with id=" + id
      });
    });

}

exports.operationMachineStop = (req, res) => {
  if (!req.body || !req.body.uniqueId) {
    return res.status(400).send({
      message: "Data to update cannot be empty, and a 'uniqueId' must be provided."
    });
  }

  const uniqueId = req.body.uniqueId;

  FarmMachine.findOneAndUpdate({ uniqueId: uniqueId.toString() }, { stopTime: req.body.stopTime }, { new: true })
    .then(updatedData => {
      if (!updatedData) {
        return res.status(204).send();
      }
      res.send(updatedData);
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating FarmMachine with uniqueId=" + uniqueId
      });
    });
};


exports.updateAllDriverIds = async (req, res) => {
  try {
    const farmMachines = await FarmMachine.find();
    for (const farmMachine of farmMachines) {
      const numericId = parseInt(farmMachine.driverId.replace('AGD', ''), 10);
      const updatedNumericId = numericId + 1;
      const newDriverId = 'AGD' + updatedNumericId.toString().padStart(5, '0');
            farmMachine.driverId = newDriverId;
      await farmMachine.save();
    }

    res.json({ message: 'All farm-machine driver IDs updated successfully.' });
  } catch (error) {
    console.error('An error occurred while updating farm-machine driver IDs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get Farm-machine..
exports.operationAll = (req, res) => {
  const farmerId = req.query.farmerId;
  var condition = farmerId ? { farmerId: { $regex: new RegExp(farmerId), $options: "i" } } : {};
  FarmMachine.find(condition)
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving FarmMachine."
      });
    });
}


//Get API for machine-history according to phone number
exports.getHistoryByPhone = (req, res) => {
  const phoneNumber = req.params.phoneNumber;
  FarmMachine.find({ phoneNumber: phoneNumber })
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found any history for this contact" })
      else res.send(data)
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving history" })
    })
}


//Get API for machine-history according to phone number
exports.getHistoryByFarmerId = (req, res) => {
  const farmerId = req.params.farmerId;
  FarmMachine.find({ farmerId: farmerId })
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found any history for this contact" })
      else res.send(data)
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving history" })
    })
}


// Get Farm-machine By page..
exports.operationByPage = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);

    const skip = (page - 1) * size;

    const total = await FarmMachine.countDocuments();
    // const farmMachine = await FarmMachine.find({}).sort({_id: -1}).skip(skip).limit(size);
    const farmMachine = await FarmMachine.find({}).sort({ scheduleDate: -1 }).skip(skip).limit(size);
    res.json({
      farmMachine,
      total,
      page,
      size,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json(error);
  }
};



exports.operationByMachineId = (req, resp) => {
  let data = FarmMachine.find(
    {
      "$or": [
        { machineId: { $regex: req.params.key } },
      ]
    }
  )
  resp.send(data);

}

exports.updateMachineHistory = (req, res) => {
  console.log("Machine update",req.body);
  if (!req.body) {
    return res.status(400).send({
      message: "Data to update can not be empty!"
    });
  }
  const id = req.body._id;

  FarmMachine.findByIdAndUpdate(id, req.body, { useFindAndModify: false })
    .then(data => {
      if (!data) {
        res.status(404).send({
          message: `Cannot update FarmMachine with id=${id}. Maybe FarmMachine was not found!`
        });
      } else res.send({ message: "FarmMachine was updated successfully." });
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating FarmMachine with id=" + id
      });
    });

}

exports.initMachineHistory = (req, res) => {
  if (!req.body.farmerId) {
    res.status(400).send({ message: "Content can not be empty" });
    return;
  }
  const farmMachine = new FarmMachine({
    machineId: req.body.machineId,
    scheduleDate: req.body.scheduleDate,
    clusterId: req.body.clusterId,
    _clusterId: req.body._clusterId,
    driverId: req.body.driverId,
    attachmentId: req.body.attachmentId,
    farmerId: req.body.farmerId,
    cropTypeId:req.body.cropTypeId,
    cropTypeVal:req.body.cropTypeVal,
    farmingSeason:req.body.farmingSeason,
    startTime: req.body.startTime,
    stopTime: req.body.stopTime,
    plotId:req.body.plotId,
  });

  farmMachine
    .save(farmMachine)
    .then(data => {
      res.send(data);
    })
    .catch(error => {
      res.status(500).send({
        message:
          error.message || "some error occurred while creating the farmMachine"
      });
    });
}

//Search Machine Record by machineId
exports.searchMachineId = (req, res) => {
  const machineIdSubstring = req.query.machineId;
  const machineId= { $regex: ".*" + machineIdSubstring + ".*", $options: "i" };
   const page = parseInt(req.query.page) || 1;
   const size = parseInt(req.query.size) || 10;
  const skip = (page - 1) * size;

  const query = { machineId: machineId };

  if (!machineIdSubstring) {
    return res.status(400).send({ message: "Enter Machine Id" });
  }
  FarmMachine.find(query)
  .skip(skip)
  .limit(size)
  .then(data => {
    if (!data || data.length === 0)
      res.status(404).send({ message: "Machine Id Not found " });
    else {
      FarmMachine.countDocuments(query).then(total => {
        res.send({
          data,
          total,
        });
      });
    }
  })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving machine with MachineId" + err });
    });
};



//delete api for machine record 
exports.deleteMachineRecordById = (req, res) => {
  const id = req.params.id;
  FarmMachine.findByIdAndRemove(id)
    .then((data) => {
      if (!data) { 
        res.status(404).send({
          message: `Cannot delete machine record with id=${id}. Maybe machine record was not found!`,
        });
      } else {
        res.send({
          message: "machine record was deleted successfully!",
        });
      }
    })
    .catch((err) => {
      res.status(500).send({
        message: "Could not delete machine with id =" + err,
      });
    });
};
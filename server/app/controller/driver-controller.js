const db = require("../models");
const Driver = db.driver;


// Get Driver Details
exports.allDriver = (req, res) => {
  const driverId = req.query.driverId;
  Driver.find(driverId)
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Driver with id " + driverId });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving Driver with id=" + driverId });
    });
}

// Update all driver IDs
// exports.updateAllDriverIds = async (req, res) => {
//   try {
//     const drivers = await Driver.find();
//     for (const driver of drivers) {
//       const numericId = parseInt(driver.driverId.replace('AGD', ''), 10);
//       const updatedNumericId = numericId + 1;
//       const newDriverId = 'AGD' + updatedNumericId.toString().padStart(5, '0');
//       driver.driverId = newDriverId;
//       await driver.save();
//     }

//     res.json({ message: 'All driver IDs updated successfully.' });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: 'An error occurred while updating driver IDs.' });
//   }
// };


// get Driver by page..
exports.Driver = async (req, res) => {
  try {
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);

    const skip = (page - 1) * size;

    const total = await Driver.countDocuments();
    const driver = await Driver.find().skip(skip).limit(size);

    res.json({
      driver,
      total,
      page,
      size
    });
  } catch (error) {
    console.log(error)
    res.status(400).json(error)
  }
}



// Add Driver
exports.addDriver = (req, res) => {
  Driver.findOne({ driverId: req.body.driverId })
    .then(existingDriver => {
      if (existingDriver) {
        return res.status(400).send({
          message: "DriverId already exists in the database"
        });
      } else {
        const driver = new Driver({
          status:"active",
          driverId: req.body.driverId,
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          contactDetails: req.body.contactDetails,
          village: req.body.village,
          district: req.body.district,
          state: req.body.state,
          clusterId: req.body.clusterId
        });

        return driver.save()
          .then(data => {
            res.send(data);
          })
          .catch(error => {
            res.status(500).send({
              message: "Some error occurred while creating the driver"
            });
          });
      }
    })
    .catch(error => {
      res.status(500).send({
        message: "Some error occurred while checking for existing driver"
      });
    });
};


// Get driver by Id
exports.driverById = (req, res) => {
  const id = req.params.id;
  Driver.findById(id)
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Driver with id " + id });
      else res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message: "Error retrieving Driver with id=" + id
      });
    });
};


// search api for driver by driverId or driverName
exports.searchDriver = (req, res) => {
  const searchTerm = req.query.firstName ? req.query.firstName.trim() : null;
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const skip = (page - 1) * size;
  const firstNameRegex = { $regex: new RegExp(".*" + searchTerm + ".*", "i") };

  const query = { firstName: firstNameRegex };

  if (!searchTerm) {
    return res.status(400).send({ message: "Enter First name" });
  }

  Driver.find(query)
    .skip(skip)
    .limit(size)
    .then(data => {
      if (!data || data.length === 0)
        res.status(404).send({ message: "Driver Not found" });
      else {
        Driver.countDocuments(query).then(total => {
          res.send({
            data,
            total,
          });
        });
      }
    })
    .catch(err => {
      res.status(500).send({ message: "Error retrieving driver data: " + err });
    });
};



// Edit/update  Driver Id
exports.updateDriverById = (req, res) => {
  const driverId = req.body.driverId;
  const id = req.params.id;
  Driver.findOne({ driverId: driverId, _id: { $ne: id } })
  .then(existingCluster => {
    if (existingCluster) {
      return res.status(400).send({
        message: "driverId already exists in the database"
      });
    } else {
      if (!req.body) {
        return res.status(400).send({
          message: "Data to update cannot be empty!"
        });
      }

  // const id = req.params.id;
  Driver.findByIdAndUpdate(id, req.body, { new: true, useFindAndModify: false })
    .then(data => {
      if (!data) {
        res.status(404).send({
          message: `Cannot update driver with id=${id}. Maybe driver was not found!`
        });
      } else res.send({
        message: "driver was updated successfully.",
        driver: data
      });
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating driver with id=" + id
      });
    });
  }
})
.catch(err => {
  res.status(500).send({
    message: "Error finding driver with driverId=" + driverId
  });
});
};

// delete api for Drivers...!
exports.deleteDriverById = async (req, res) => {
  try {
    const id = req.params.id;
    const driverToDelete = await Driver.findById(id);
    if (!driverToDelete) {
      return res.status(404).send({
        message: `Cannot delete Driver with id=${id}. Driver was not found!`
      });
    }
      const allDrivers = await Driver.find();
    let highestDriver = allDrivers.reduce((prev, current) => 
      (prev.driverId > current.driverId) ? prev : current
    );
    const previouslyInactiveDrivers = allDrivers.filter(driver => 
      driver.status === "inactive" && driver.driverId !== driverToDelete.driverId && driver.driverId !== highestDriver.driverId
    );
    for (const inactiveDriver of previouslyInactiveDrivers) {
      await Driver.findByIdAndRemove(inactiveDriver._id);
      console.log(`Deleted previously inactive driver with ID: ${inactiveDriver.driverId}`);
    }
    if (driverToDelete.driverId === highestDriver.driverId) {
      await Driver.findByIdAndUpdate(id, { status: "inactive" });
      return res.send({ message: "Driver with the highest ID was set as inactive." });
    }

    // Delete the driver
    const deletedDriver = await Driver.findByIdAndRemove(id);
    if (!deletedDriver) {
      return res.status(404).send({
        message: `Cannot delete Driver with id=${id}. Maybe Driver was not found!`
      });
    }

    return res.send({ message: "Driver was deleted successfully!" });

  } catch (err) {
    console.error("Error deleting driver:", err);
    return res.status(500).send({ message: "Could not delete Driver with id=" + id });
  }
};


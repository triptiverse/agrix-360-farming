const db = require("../models");
const Farmer = db.farmer;
const Plot =db.plot;

// Get All Farmer Details...
exports.allFarmer = (req, res) => {
  const farmerId = req.query.farmerId;
  var condition = farmerId ? { farmerId: { $regex: new RegExp(farmerId), $options: "i" } } : {};
  Farmer.find(condition)
    .then(data => {
      res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving FarmerId."
      });
    });
}


// Get All Farmer By page...
exports.farmerData = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const size = parseInt(req.query.size);
    const clusterId=req.params._clusterId;
    const skip = (page - 1) * size;
    let query = {};
    if (clusterId) {
      query._clusterId = clusterId;
    }
    const total = await Farmer.countDocuments(query);
    const farmer = await Farmer.find(query).skip(skip).limit(size);
    if (farmer.length === 0) {
      return res.status(404).json({ error: "No matching records found." });
    }
    res.json({
      farmer,
      total,
      page,
      size
    });
  } catch (error) {
    console.log(error)
    res.status(400).json(error)
  }
}

exports.farmer = async (req, res) => {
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
    const total = await Farmer.countDocuments(query);
    const farmer = await Farmer.find(query).skip(skip).limit(size).sort({ clusterId: 1 });

    res.json({
      farmer,
      total,
      page,
      size
    });
  } catch (error) {
    console.log(error)
    res.status(400).json(error)
  }
}
// Add for farmer...!
exports.addFarmer = (req, res) => {
  const farmerId = req.body.farmerId;
  Farmer.findOne({ farmerId: farmerId })
    .then(existingFarmer => {
      if (existingFarmer) {
        return res.status(400).send({ message: 'Farmer ID already exists in the database' });
      } else {
        const farmer = new Farmer({
          status:'active',
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          alias: req.body.alias,
          farmerId: req.body.farmerId,
          clusterCode: req.body.clusterCode,
          ownerType: req.body.ownerType,
          address: req.body.address,
          contact: req.body.contact,
          clusterId: req.body.clusterId,
          _clusterId: req.body._clusterId,
          farmingSeason: req.body.farmingSeason,
          cropType: req.body.cropType,
          cropSubType: req.body.cropSubType,
        });
        farmer
             .save(farmer)
             .then(data => {
              res.send(data);
           })
          .catch(error => {
            res.status(500).send({
              message: error.message || 'Some error occurred while creating the farmer',
            });
          });
      }
    })
};


// Get farmer by Id
exports.farmerById = (req, res) => {
  const id = req.params.id;
  Farmer.findById(id)
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Farmer with id " + id });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving Farmer with id=" + id });
    });
};


exports.searchFarmer = (req, res) => {
  const firstName = req.query.firstName ? req.query.firstName.trim() : null;
  const farmerId = req.query.farmerId ? req.query.farmerId.trim() : null;
  const clusterId = req.query.clusterId ? req.query.clusterId.trim() : null;

  const firstNameRegex = firstName ? { $regex: new RegExp(firstName + "$", "i") } : null;
  const farmerIdRegex = farmerId ? { $regex: new RegExp(farmerId + "$", "i") } : null;
  const clusterIdRegex = clusterId && clusterId.toLowerCase() !== 'all' ? { $regex: new RegExp(clusterId + "$", "i") } : null;
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const skip = (page - 1) * size;
  const query = {};

  if (clusterIdRegex !==null ) {
    query.clusterId = clusterIdRegex;
  }
  
  if (firstNameRegex !==null) {
    query.firstName = firstNameRegex;
  }

  if (farmerIdRegex !== null) {
    query.farmerId = farmerIdRegex;
  }

  Farmer.find(query)
    .skip(skip)
    .limit(size)
    .then(data => {
      // if (!data || data.length === 0)
      //   res.status(404).send({ message: "Farmer Not found" });
      // else {
        Farmer.countDocuments(query).then(total => {
          res.send({
            data,
            total,
          });
        });
      // }
    })
    .catch(err => {
      res.status(500).send({ message: "Error retrieving farmer data: " + err });
    });
};

//count farmer's plots 
exports.findPlotsByFarmerId = async (req, res) => {
  try {
    const farmerId = req.params.farmerId;
    const plots = await Plot.find({ farmerId: farmerId });
    if (!plots || plots.length === 0) {
      return res.status(404).json({ message: "No active plots found for farmer with id " + farmerId });
    }
    res.json(plots);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};



//count farmers based on clusterId
exports.FarmersByClusterId = async (req, res) => {
  try {
    const clusterId = req.params.clusterId;
    const farmers = await Farmer.find({ clusterId: clusterId});
    res.json(farmers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

exports.FarmersByClusterIdFarm = async (req, res) => {
  try {
    const clusterId = req.params.clusterId;
    // Find farmers by clusterId and project only the farmerId field
    const farmers = await Farmer.find({ clusterId: clusterId }).select('farmerId -_id');
    // Extract the farmerId from each farmer document
    const farmerIds = farmers.map(farmer => farmer.farmerId);
    // Return only the farmerIds
    res.json(farmerIds);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};


// update farmer by Id..
exports.updateFarmerById = (req, res) => {
  if (!req.body) {
    return res.status(400).send({
      message: "Data to update can not be empty!"
    });
  }
  const id = req.params.id;
  Farmer.findByIdAndUpdate(id, req.body, { useFindAndModify: false })
    .then(data => {
      if (!data) {
        res.status(404).send({
          message: `Cannot update Farmer with id=${id}. Maybe Farmer was not found!`
        });
      } else res.send({ message: "Farmer was updated successfully." });
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating Farmer with id=" + id
      });
    });
}



exports.machineFarmersByClusterId = async (req, res) => {
  try {
    const clusterId = req.params.clusterid;

    const regex = new RegExp(clusterId, "i");

    const filteredData = await Farmer.find({
      $or: [
        { clusterId: { $regex: regex } },
        { _clusterId: { $regex: regex } },
      ],
      farmerId: { $ne: null }
    });
    
    res.json(filteredData);
  } catch (error) {
    console.log(error);
    res.status(500).json(error);
  }
}

// delete farmer by Id
// exports.deleteFarmerById = async (req, res) => {
//   const id = req.params.id;
//   try {
//     const id = req.params.id;
//     const farmer = await Farmer.findById(id);
//     if (!farmer) {
//       return res.status(404).send({
//         message: `Cannot delete Farmer with id=${id}. Farmer not found!`
//       });
//     }
//     const plots = await Plot.find({ farmerId: id });
//     await Plot.deleteMany({ farmerId: id });
//     await Farmer.findByIdAndRemove(id);
//     res.send({
//       message: "Farmer and associated plots were deleted successfully!"
//     });
//   } catch (err) {
//     res.status(500).send({
//       message: "Could not delete Farmer with id=" + id
//     });
//   }
// };



exports.deleteFarmerById = async (req, res) => {
  const id = req.params.id;
  try {
    const farmerToDelete = await Farmer.findById(id);
    if (!farmerToDelete) {
      return res.status(404).send({
        message: `Cannot delete Farmer with id=${id}. Farmer not found!`,
      });
    }

    if (!farmerToDelete.clusterId) {
      return res.status(400).send({
        message: `Cannot delete Farmer with id=${id}. Cluster ID not found!`,
      });
    }

    const clusterId = farmerToDelete.clusterId;

    const farmersInCluster = await Farmer.find({ clusterId: clusterId }).sort({ _id: -1 });
    const isMaxFarmerId = farmersInCluster[0].farmerId === farmerToDelete.farmerId;
    console.log("isMaxFarmerId", isMaxFarmerId);

    if (isMaxFarmerId) {
      farmerToDelete.status = "Inactive";
      await farmerToDelete.save();

      const previousInactiveFarmer = farmersInCluster.find(
        (farmer) => farmer.status === "Inactive" && farmer._id.toString() !== farmerToDelete._id.toString()
      );
      console.log("previousInactiveFarmer", previousInactiveFarmer);
      if (previousInactiveFarmer) {
        await previousInactiveFarmer.remove();
      }
      return res.send({ message: "Farmer was marked as inactive successfully!" });
    } else {
      await farmerToDelete.remove();
      return res.send({ message: "Farmer was deleted successfully!" });
    }
  } catch (err) {
    console.error("Error deleting farmer:", err);
    return res.status(500).send({ message: "Could not delete Farmer with id=" + id });
  }
};





exports.farmerCluster = (req, res) => {
  // const  clusterId= req.query.clusterId;
  //   var condition = clusterId ? { clusterId: { $regex: new RegExp(clusterId), $options: "i" } } : {};
  Farmer.find(
    {
      "$or": [
        { clusterId: { $regex: req.params.key } }
      ]
    }
  )
    .then(data => {
      const d = res.send(data);
    })
    .catch(err => {
      res.status(500).send({
        message:
          err.message || "Some error occurred while retrieving ClusterId."
      });
    });
}

// Helpers for plot automation
const parseBooleanFlag = (value = false) => value === "true" || value === true;

const runPlotAutomation = async ({ overwrite = false, clusterId = null, dryRun = false } = {}) => {
  const overwriteMode = parseBooleanFlag(overwrite);
  const isDryRun = parseBooleanFlag(dryRun);

  let farmerQuery = {
    $or: [
      { status: { $exists: false } },
      { status: "active" }
    ]
  };

  if (clusterId && clusterId !== "All" && clusterId !== "") {
    farmerQuery = {
      $and: [
        {
          $or: [
            { status: { $exists: false } },
            { status: "active" }
          ]
        },
        {
          $or: [
            { clusterId: clusterId },
            { _clusterId: clusterId },
            { clusterCode: clusterId }
          ]
        }
      ]
    };
  }

  const farmers = await Farmer.find(farmerQuery);

  if (!farmers || farmers.length === 0) {
    return {
      statusCode: 404,
      payload: {
        message: "No active farmers found",
        summary: {
          totalFarmers: 0,
          plotsCreated: 0,
          plotsUpdated: 0,
          plotsSkipped: 0,
          errors: []
        }
      }
    };
  }

  const results = {
    totalFarmers: farmers.length,
    plotsCreated: 0,
    plotsUpdated: 0,
    plotsSkipped: 0,
    errors: [],
    details: []
  };

  for (const farmer of farmers) {
    try {
      const existingPlots = await Plot.find({ farmerId: farmer._id });
      const addressParts = farmer.address ? farmer.address.split(",").map((s) => s.trim()) : [];

      if (existingPlots.length === 0) {
        let plotId = `${farmer.farmerId}-PLOT-001`;
        let plotCounter = 1;
        const maxAttempts = 999;

        let existingPlotWithId = await Plot.findOne({ plotId: plotId });
        while (
          existingPlotWithId &&
          existingPlotWithId.farmerId.toString() !== farmer._id.toString() &&
          plotCounter <= maxAttempts
        ) {
          plotCounter++;
          plotId = `${farmer.farmerId}-PLOT-${String(plotCounter).padStart(3, "0")}`;
          existingPlotWithId = await Plot.findOne({ plotId: plotId });
        }

        if (plotCounter > maxAttempts) {
          results.errors.push({
            farmerId: farmer.farmerId,
            farmerName: `${farmer.firstName} ${farmer.lastName}`,
            error: "Could not generate unique plotId after 999 attempts"
          });
          continue;
        }

        if (existingPlotWithId && existingPlotWithId.farmerId.toString() === farmer._id.toString()) {
          results.plotsSkipped++;
          results.details.push({
            farmerId: farmer.farmerId,
            farmerName: `${farmer.firstName} ${farmer.lastName}`,
            plotId: plotId,
            action: "skipped",
            reason: `Plot with ID ${plotId} already exists for this farmer`
          });
          continue;
        }

        const newPlot = new Plot({
          status: "active",
          farmerId: farmer._id,
          plotId: plotId,
          clusterId: farmer.clusterId || null,
          _clusterId: farmer._clusterId || null,
          location: farmer.address || addressParts[0] || null,
          village: addressParts.length > 1 ? addressParts[1] : null,
          district: addressParts.length > 2 ? addressParts[2] : null,
          state: addressParts.length > 3 ? addressParts[3] : null
        });

        if (!isDryRun) {
          await newPlot.save();
        }
        results.plotsCreated++;
        results.details.push({
          farmerId: farmer.farmerId,
          farmerName: `${farmer.firstName} ${farmer.lastName}`,
          plotId: plotId,
          action: "created",
          reason: "No plots existed for this farmer"
        });
      } else {
        for (const plot of existingPlots) {
          let updated = false;
          const updateData = {};

          if (farmer.clusterId && plot.clusterId !== farmer.clusterId) {
            updateData.clusterId = farmer.clusterId;
            updated = true;
          }

          if (farmer._clusterId && plot._clusterId !== farmer._clusterId) {
            updateData._clusterId = farmer._clusterId;
            updated = true;
          }

          if (overwriteMode || !plot.location) {
            if (farmer.address) {
              updateData.location = farmer.address;
              updated = true;
            } else if (addressParts.length > 0) {
              updateData.location = addressParts[0];
              updated = true;
            }
          }

          if (overwriteMode || !plot.village) {
            if (addressParts.length > 1 && addressParts[1] !== plot.village) {
              updateData.village = addressParts[1];
              updated = true;
            }
          }

          if (overwriteMode || !plot.district) {
            if (addressParts.length > 2 && addressParts[2] !== plot.district) {
              updateData.district = addressParts[2];
              updated = true;
            }
          }

          if (overwriteMode || !plot.state) {
            if (addressParts.length > 3 && addressParts[3] !== plot.state) {
              updateData.state = addressParts[3];
              updated = true;
            }
          }

          if ((!plot.status || plot.status !== "active") && farmer.status === "active") {
            updateData.status = "active";
            updated = true;
          }

          if (updated) {
            if (!isDryRun) {
              await Plot.findByIdAndUpdate(plot._id, updateData, { new: true });
            }
            results.plotsUpdated++;
            results.details.push({
              farmerId: farmer.farmerId,
              farmerName: `${farmer.firstName} ${farmer.lastName}`,
              plotId: plot.plotId,
              action: "updated",
              updatedFields: Object.keys(updateData),
              reason: overwriteMode ? "Overwrite mode enabled" : "Missing fields updated"
            });
          } else {
            results.plotsSkipped++;
            results.details.push({
              farmerId: farmer.farmerId,
              farmerName: `${farmer.firstName} ${farmer.lastName}`,
              plotId: plot.plotId,
              action: "skipped",
              reason: "No updates needed"
            });
          }
        }
      }
    } catch (error) {
      console.error(`Error processing farmer ${farmer.farmerId}:`, error);
      results.errors.push({
        farmerId: farmer.farmerId,
        farmerName: `${farmer.firstName} ${farmer.lastName}`,
        error: error.message
      });
    }
  }

  return {
    statusCode: 200,
    payload: {
      message: isDryRun
        ? "Plot automation preview completed (dry run - no changes made)"
        : "Plot automation completed successfully",
      mode: isDryRun ? "dry-run" : "live",
      summary: {
        totalFarmers: results.totalFarmers,
        plotsCreated: results.plotsCreated,
        plotsUpdated: results.plotsUpdated,
        plotsSkipped: results.plotsSkipped,
        errorsCount: results.errors.length
      },
      details: results.details,
      errors: results.errors.length > 0 ? results.errors : undefined
    }
  };
};

// Automate plots with farmer details (HTTP handler)
exports.automatePlotsWithFarmerDetails = async (req, res) => {
  try {
    const queryParams = Object.keys(req.query).length > 0 ? req.query : req.body;
    const { statusCode, payload } = await runPlotAutomation(queryParams);
    res.status(statusCode).json(payload);
  } catch (error) {
    console.error("Error in automatePlotsWithFarmerDetails:", error);
    res.status(500).json({
      message: "Internal server error during plot automation",
      error: error.message
    });
  }
};

// Expose automation logic for schedulers or other services
exports.runPlotAutomationJob = runPlotAutomation;


const db = require("../models");
const Plot = db.plot;
const Farmer=db.farmer;
const path = require('path');
const dbConfig = require("../config/db.config.js");
// const azureStorage = require("azure-storage");

// Azure Storage was previously configured here with an access key.
// That configuration has been removed to avoid committing secrets to source control.
// If you still need Azure Storage, load credentials from environment variables or
// a secure secret manager instead of hard-coding them.

const { Storage } = require('@google-cloud/storage');

// Google Cloud service account credentials should not be committed to Git.
// Instead, set the GOOGLE_APPLICATION_CREDENTIALS environment variable to point
// to a JSON key file stored outside of the repository, or configure workload identity.
//
// Example (local development):
//   set GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\agrix360-service-account.json
//
// The Storage client will then pick up credentials automatically.
const storage = new Storage();

const bucketName = dbConfig.bucket;
const bucket = storage.bucket(bucketName);


// Get All Plot Details...
exports.plot = (req, res) => {
  // const farmerId = req.query.farmerId;
  Plot.find()
    .then(data => {
      console.log("plots",data)
      if (!data)
        res.status(404).send({ message: "Not found Farmer plot with id " + farmerId });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving Farmer plot with id=" + farmerId });
    });
}


// exports.uploadKMLFiles = async (req, res) => {
//   try {
//     const plotId = req.params.id;
//     if (!req.files || req.files.length === 0) {
//       return res.status(400).send({ message: "No files were uploaded." });
//     }

//     const promises = req.files.map(async (file, index) => {
//       const uniqueIdentifier = Date.now();
//       const blobName = `${plotId}/kml_${index + 1}_${uniqueIdentifier}.kml`;

//       return new Promise((resolve, reject) => {
//         azureBlobService.createBlockBlobFromText("agrix-kml-data", blobName, file.buffer, { contentType: "application/vnd.google-earth.kml+xml" }, (error, result, response) => {
//           if (error) {
//             reject(error);
//           } else {
//             const publicLink = azureBlobService.getUrl("agrix-kml-data", blobName);
//             Plot.findByIdAndUpdate(
//               plotId,
//               { $push: { kmlFileLinks: publicLink } },
//               { new: true },
//               (err, updatedPlot) => {
//                 if (err) {
//                   reject(err);
//                 } else {
//                   resolve(result);
//                 }
//               }
//             );
//           }
//         });
//       });
//     });

//     await Promise.all(promises);

//     // res.send({ message: "KML files uploaded successfully." });
//     res.json({ message: "KML files uploaded successfully." });
//   } catch (error) {
//     console.error(error);
//     res.status(500).send({ message: "Error uploading KML files." });
//   }
// };

// exports.deleteAllKMLFiles = async (req, res) => {
//   try {
//     const plotId = req.params.id;
//     const plot = await Plot.findById(plotId);
//     const filesToDelete = plot.kmlFileLinks || [];

//     if (filesToDelete.length === 0) {
//       return res.status(400).send({ message: "No files to delete." });
//     }

//     const promises = filesToDelete.map(async (fileLink) => {
//       const fileName = fileLink.split('/').pop();
//       const blobName = `${plotId}/${fileName}`;

//       return new Promise((resolve, reject) => {
//         azureBlobService.deleteBlobIfExists("agrix-kml-data", blobName, (error, result, response) => {
//           if (error) {
//             reject(error);
//           } else {
//             Plot.findByIdAndUpdate(
//               plotId,
//               { $pull: { kmlFileLinks: fileLink } },
//               { new: true },
//               (err, updatedPlot) => {
//                 if (err) {
//                   reject(err);
//                 } else {
//                   resolve(result);
//                 }
//               }
//             );
//           }
//         });
//       });
//     });

//     await Promise.all(promises);

//     res.send({ message: "All KML files deleted successfully." });
//   } catch (error) {
//     console.error(error);
//     res.status(500).send({ message: "Error deleting KML files." });
//   }
// };


// Add Plot

exports.uploadKMLFiles = async (req, res) => {
  try {
    const plotId = req.params.id;
    if (!req.files || req.files.length === 0) {
      return res.status(400).send({ message: "No files were uploaded." });
    }

    const promises = req.files.map(async (file, index) => {
      const uniqueIdentifier = Date.now();
      const blobName = `${plotId}/kml_${index + 1}_${uniqueIdentifier}.kml`;
      const blob = bucket.file(blobName);

      return new Promise((resolve, reject) => {
        const stream = blob.createWriteStream({
          metadata: {
            contentType: 'application/vnd.google-earth.kml+xml',
          },
        });

        stream.on('error', (err) => {
          reject(err);
        });

        stream.on('finish', async () => {
          const publicLink = `https://storage.googleapis.com/${bucketName}/${blobName}`;
          
          Plot.findByIdAndUpdate(
            plotId,
            { $push: { kmlFileLinks: publicLink } },
            { new: true },
            (err, updatedPlot) => {
              if (err) {
                reject(err);
              } else {
                resolve(publicLink);
              }
            }
          );
        });

        stream.end(file.buffer);
      });
    });

    await Promise.all(promises);

    res.json({ message: "KML files uploaded successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error uploading KML files." });
  }
};

exports.deleteAllKMLFiles = async (req, res) => {
  try {
    const plotId = req.params.id;
    const plot = await Plot.findById(plotId);
    const filesToDelete = plot.kmlFileLinks || [];

    if (filesToDelete.length === 0) {
      return res.status(400).send({ message: "No files to delete." });
    }

    const promises = filesToDelete.map(async (fileLink) => {
      const fileName = fileLink.split('/').pop();
      const blobName = `${plotId}/${fileName}`;
      const blob = bucket.file(blobName);

      return new Promise((resolve, reject) => {
        blob.delete((err, apiResponse) => {
          if (err) {
            reject(err);
          } else {
            Plot.findByIdAndUpdate(
              plotId,
              { $pull: { kmlFileLinks: fileLink } },
              { new: true },
              (err, updatedPlot) => {
                if (err) {
                  reject(err);
                } else {
                  resolve(apiResponse);
                }
              }
            );
          }
        });
      });
    });

    await Promise.all(promises);

    res.send({ message: "All KML files deleted successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "Error deleting KML files." });
  }
};

exports.addPlot = (req, res) => {
  const id = req.body._id;
  Plot.findOne({ plotId: req.body.plotId })
    .then(existingPlot => {
      if (existingPlot) {
        return res.status(400).send({
          message: "PlotId already exists in the database"
        });
      } else {
        const plot = new Plot({
          status:"active",
          farmerId: req.body.farmerId,
          location: req.body.location,
          state: req.body.state,
          village: req.body.village,
          district: req.body.district,
          latitude: req.body.latitude,
          long: req.body.long,
          areaOfPlot: req.body.areaOfPlot,
          perimeterOfPlot: req.body.perimeterOfPlot,
          plotShape: req.body.plotShape,
          soilType: req.body.soilType,
          nutrientContentAnalysis: req.body.nutrientContentAnalysis,
          waterSource: req.body.waterSource,
          plotId: req.body.plotId,
          clusterId: req.body.clusterId,
          _clusterId: req.body._clusterId,
          googleEarthLink: req.body.googleEarthLink
        });

        return plot.save()
          .then(data => {
            res.send(data);
          })
          .catch(error => {
            res.status(500).send({
              message: "Some error occurred while creating the farmer plot"
            });
          });
      }
    })
    .catch(error => {
      res.status(500).send({
        message: "Some error occurred while checking for existing plot"
      });
    });
};



exports.plotsByFarmerId = (req, res) => {
  const farmerId = req.params.farmerId;
  Plot.find({ 'farmerId': farmerId })
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Farmer plot with id " + farmerId });
      else res.send(data);
    })
    .catch(err => {
      console.log(err);
      res
        .status(500)
        .send({ message: "Error retrieving Farmer plot with id=" + farmerId });
    });
}

// search api for plot by clusterId...
exports.plotByClusterId = (req, res) => {
  const clusterId = req.params._id
  Plot.find({ "_clusterId": clusterId })
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found plot with clusterId" });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving plot with clusterId" + err });
    });
};


exports.plotById = (req, res) => {
  const id = req.params.id;
  Plot.findById(id)
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Plot with id " + id });
      else res.send(data);
    })
    .catch(err => {
      res
        .status(500)
        .send({ message: "Error retrieving Plot with id=" + id });
    });
};


// search api for plot by plotId...
exports.searchPlot = (req, res) => {
  const plotId = { $regex: ".*" + req.query.plotId + ".*", $options: "i" }
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const skip = (page - 1) * size;

 const query = { plotId: plotId };
  Plot.find(query)
  .skip(skip)
  .limit(size)
  .then(data => {
    if (!data || data.length === 0)
      res.status(404).send({ message: "Plot Id Not found" });
    else {
      Plot.countDocuments(query).then(total => {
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



//Get PlotList By Page and FarmerId..
exports.plotListByPage = async (req, res) => {
  try {
    const farmerId = req.params.farmerId;
    const page = parseInt(req.query.page);
    const size = parseInt(req.query.size);
    const skip = (page - 1) * size;
    const plot = await Plot.find({ 'farmerId': farmerId, $or: [{ status: 'active' }, { status: { $exists: false } }] }).skip(skip).limit(size);
    res.json({
      plot,
      page,
      size,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json(error);
  }
};


exports.plotByfarmerId =async (req, res) => {
  const farmerId = req.params.farmerId;
  Plot.find({ 'farmerId': farmerId , $or: [{ status: 'active' }, { status: { $exists: false } }] })
    .then(data => {
      if (!data)
        res.status(404).send({ message: "Not found Farmer plot with id " + farmerId });
      else res.send(data);
    })
    .catch(err => {
      console.log(err);
      res
        .status(500)
        .send({ message: "Error retrieving Farmer plot with id=" + farmerId });
    });
}

// count the plot by farmerId.. 
exports.plotCountByFarmerId = (req, res) => {
  const farmerId = req.params.farmerId;
  Plot.find({ 'farmerId': farmerId, $or: [{ status: 'active' }, { status: { $exists: false } }] })
    .then((plotList) => {
      if (!plotList) {
        res
          .status(404)
          .send({ message: "Not found Farmer plot with id" + farmerId });
      } else if (plotList) {
        plotCount = plotList.length;
        res.json({
          plotList,
          plotCount,
        });
      }
    })
    .catch((err) => {
      res
        .status(500)
        .send({ message: "Error retrieving Farmer plot with id=" + farmerId });
    });
};


exports.updatePlotById = (req, res) => {
  if (!req.body) {
    return res.status(400).send({
      message: "Data to update can not be empty!"
    });
  }
  const id = req.params.id;
  Plot.findByIdAndUpdate(id, req.body, { useFindAndModify: false })
    .then(data => {
      if (!data) {
        res.status(404).send({
          message: `Cannot update Plot with id=${id}. Maybe Plot was not found!`
        });
      } else res.send({ message: "Plot was updated successfully." });
    })
    .catch(err => {
      res.status(500).send({
        message: "Error updating Plot with id =" + id
      });
    });
}

exports.deletePlotById = async (req, res) => {
  try {
    const id = req.params.id;
    const plotToDelete = await Plot.findById(id);
    if (!plotToDelete) {
      return res.status(404).send({
        message: `Cannot delete Plot with id=${id}. Plot not found!`
      });
    }
    const highestPlot = await Plot.findOne({ farmerId: plotToDelete.farmerId }).sort({ plotId: -1 });
    if (highestPlot && highestPlot.plotId === plotToDelete.plotId) {
      await Plot.findByIdAndUpdate(id, { $set: { status: 'inactive' } });
      // const previousInactivePlot = await Plot.findOne({ farmerId: plotToDelete.farmerId, status: 'inactive', plotId: { $lt: plotToDelete.plotId } }).sort({ plotId: -1 });
      // if (previousInactivePlot) {
      //   await Plot.findByIdAndRemove(previousInactivePlot._id);
      // }
    } else {
      await Plot.findByIdAndRemove(id);
    }
    res.send({ message: "Plot deleted successfully!" });
  } catch (error) {
    console.error("Error deleting plot:", error);
    res.status(500).send({ message: "Could not delete plot" });
  }
};


// exports.deletePlotById = (req, res) => {
//   const id = req.params.id;
//   Plot.findByIdAndRemove(id)
//     .then(data => {
//       if (!data) {
//         res.status(404).send({
//           message: `Cannot delete Plot with id=${id}. Maybe Plot was not found!`
//         });
//       } else {
//         res.send({
//           message: "Plot was deleted successfully!"
//         });
//       }
//     })
//     .catch(err => {
//       res.status(500).send({
//         message: "Could not delete Plot with id=" + id
//       });
//     });
// };



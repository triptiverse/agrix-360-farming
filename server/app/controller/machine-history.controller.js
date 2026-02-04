const db = require("../models");
const MachineHistory = db.machineHistory;
const Machine = db.machine;
const mongoose = require("mongoose");

// GET all
exports.getAllMachineHistory = async (req, res) => {
  try {
    // Get the actual collection name from the Machine model
    const machineCollectionName = Machine.collection.name;
    console.log(`Machine collection name: ${machineCollectionName}`);
    
    // Use aggregation with $lookup for more reliable joining
    const data = await MachineHistory.aggregate([
      {
        $sort: { createdAt: -1 }
      },
      {
        $lookup: {
          from: machineCollectionName, // Use actual collection name
          localField: "machineId",
          foreignField: "_id",
          as: "machineInfo"
        }
      },
      {
        $unwind: {
          path: "$machineInfo",
          preserveNullAndEmptyArrays: true // Keep records even if machine not found
        }
      },
      {
        $project: {
          _id: 1,
          machineId: 1,
          startTime: 1,
          stopTime: 1,
          location: 1,
          status: 1,
          remarks: 1,
          createdAt: 1,
          updatedAt: 1,
          machineCode: "$machineInfo.implementCode"
        }
      }
    ]);
    
    // Handle empty data
    if (!data || !Array.isArray(data)) {
      console.log("No machine history records found or invalid data format");
      return res.status(200).json([]);
    }
    
    // Log for debugging
    if (data.length > 0) {
      console.log(`Fetched ${data.length} machine history records using aggregation`);
      const sample = data[0];
      console.log("Sample record:", {
        machineId: sample.machineId,
        machineCode: sample.machineCode,
        hasMachineCode: !!sample.machineCode,
        machineInfoPresent: !!sample.machineInfo
      });
      
      const recordsWithCodes = data.filter(r => r.machineCode).length;
      console.log(`Records with machine codes: ${recordsWithCodes} out of ${data.length}`);
      
      // If no machine codes found, log why
      if (recordsWithCodes === 0 && data.length > 0) {
        console.log("WARNING: No machine codes found. Check if machines exist in database.");
        console.log("First record machineId:", data[0].machineId);
      }
    }
    
    res.status(200).json(data);
  } catch (err) {
    console.error("Error fetching machine history:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({ 
      message: "Internal server error",
      error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
  }
};

// POST new
exports.addMachineHistory = async (req, res) => {
  try {
    const {
      machineId,
      startTime,
      stopTime,
      location,
      status,
      remarks
    } = req.body;

    const newHistory = new MachineHistory({
      machineId,
      startTime,
      stopTime,
      location,
      status,
      remarks
    });

    const saved = await newHistory.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Error adding machine history:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};
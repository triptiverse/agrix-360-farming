module.exports = (mongoose) => {
  // Check if model already exists to prevent overwrite error
  if (mongoose.models.MachineHistory) {
    return mongoose.models.MachineHistory;
  }

  const MachineHistory = mongoose.model(
    "MachineHistory",
    new mongoose.Schema(
      {
        machineId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Machine",
          required: true,
        },
        startTime: {
          type: Date,
          required: true,
        },
        stopTime: {
          type: Date,
          // Removed redundant required: false since it's optional by default
        },
        location: {
          type: String,
          // Optional field - no required property needed
        },
        status: {
          type: String,
          enum: ["active", "stopped"],
          default: "active",
        },
        remarks: {
          type: String,
          // Optional field - no required property needed
        },
      },
      { timestamps: true } // adds createdAt & updatedAt
    )
  );

  return MachineHistory;
};
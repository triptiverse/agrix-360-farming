module.exports = (mongoose) => {
    const MachineHistory = mongoose.model(
      "machine_history",
      new mongoose.Schema(
        {
          machineId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "machine",
            required: true,
          },
          startTime: {
            type: Date,
            required: true,
          },
          stopTime: {
            type: Date,
          },
          location: {
            type: String,
          },
          status: {
            type: String,
            enum: ["active", "stopped"],
            default: "active",
          },
          remarks: {
            type: String,
          },
        },
        { timestamps: true }
      )
    );
  
    return MachineHistory;
  };
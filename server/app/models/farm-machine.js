module.exports = mongoose => {
  const farmMachine_start = mongoose.model(
    "farm-machine-operation",
    mongoose.Schema(
      {
        machineId:String,
        scheduleDate:String,
        phoneNumber:String,
        farmerId:String,
        plotId:String,
        cropTypeId:String,
        cropTypeVal:String,
        farmingSeasonId:String,
        clusterId:String,
        _clusterId:String,
        driverId:String,
        attachmentId:String,
        startTime:String,
        stopTime:String,
        uniqueId:String,
      },
      { timestamps: true }
    )
  );
  return farmMachine_start;
};
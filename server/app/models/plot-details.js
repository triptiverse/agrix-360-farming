module.exports = mongoose => {
  const AddPlotDetails = mongoose.model(
    "Plot-detail",
    mongoose.Schema(
      {
        farmerId: { type: mongoose.Schema.Types.ObjectId, ref: "farmer" },
        status:String,
        state: String,
        location: String,
        village: String,
        district: String,
        latitude: Number,
        long: Number,
        areaOfPlot: Number,
        perimeterOfPlot: Number,
        plotShape: String,
        soilType: String,
        nutrientContentAnalysis: String,
        waterSource: String,
        plotId: String,
        clusterId: String,
        _clusterId: String,
        googleEarthLink: String,
        kmlFileLinks: [{
          type: String,
          required: false
        }],
      
      },
      { timestamps: true }
    )
  );
  return AddPlotDetails;
};
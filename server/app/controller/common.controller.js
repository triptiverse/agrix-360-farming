const db = require("../models");
const Farmer = db.farmer;
const Plot = db.plot;
const Cluster = db.cluster;
const Machine = db.machine;
const Driver = db.driver;
const FarmMachineHistory = db.farmMachine;

exports.countData = async (req, res) => {
    const response = {
        farmerStat: 0,
        plotStat: 0,
        clusterStat: 0,
        driverStat: 0,
        farmMachineHistoryStat: 0,
        machineStat: 0,
        totalArea: 0
    };
    try{
    response.farmerStat = await Farmer.countDocuments();
        
    const farmers =await Farmer.find({$or:[{status:'active'},{status:{$exists:false}}]});
        response.farmerStat = farmers.length;

        const plotscount =await Plot.find({$or:[{status:'active'},{status:{$exists:false}}]});
        response.plotStat = plotscount.length;
    
    const clusters = await Cluster.find({ $or: [{ status: 'active' }, { status: { $exists: false } }] });
    response.clusterStat = clusters.length;

    await FarmMachineHistory.count().then(function (count, err) {
        response.farmMachineHistoryStat = count
    });
    await Machine.count().then(function (count, err) {
        response.machineStat = count
    });
    await Driver.count().then(function (count, err) {
        response.driverStat = count
    });

    const plots = await Plot.find({ areaOfPlot: { $exists: true } }).select('areaOfPlot');
    let totalArea = 0;
        plots.forEach(plot => {
            if (!isNaN(plot.areaOfPlot) && plot.areaOfPlot !== null) {
                totalArea += parseInt(plot.areaOfPlot);
            }
        });
    response.totalArea = totalArea;
    res.status(200).send(response);
} catch (err) {
    res.status(500).send("Internal Server Error");
}
    // res.status(200).send(response);
}
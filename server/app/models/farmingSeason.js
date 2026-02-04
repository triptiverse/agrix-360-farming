const { Schema } = require("mongoose");

module.exports=mongoose =>{
    const FarmingSeason = mongoose.model(
        "FarmingSeason",
        mongoose.Schema(
            {
                FarmingSeasonId:String,
                FarmingSeason:String,
            },
            {timestamps:true}
        )
    );
    return FarmingSeason;
};
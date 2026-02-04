const mongoose = require("mongoose");
const moment = require("moment");
const db = require("./app/models");

// Pull config from env so we can switch machines/collections without edits
const machineId = process.env.TRACKER_MACHINE_ID || "6889041ebd31b41fa86e7bd6";
const trackerCollection =
  process.env.TRACKER_COLLECTION || "BH001AHRSD002";
const trackerMongoUri =
  process.env.TRACKER_MONGO_URI ||
  "mongodb+srv://agrix:agrix1234@cluster0.1r955.mongodb.net/vehicle-tracker?retryWrites=true&w=majority";

// Main app DB (Agrix) uses the default mongoose connection.
const connectAppDb = () =>
  db.mongoose.connect(db.url, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

// Tracker DB uses a separate connection to avoid polluting the default one.
const trackerConnection = mongoose.createConnection(trackerMongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const trackingSchema = new mongoose.Schema({}, { strict: false });
const Tracking = trackerConnection.model(
  trackerCollection,
  trackingSchema,
  trackerCollection
);

const MachineHistory = db.machineHistory;

const run = async () => {
  try {
    // Connect to both databases
    await Promise.all([connectAppDb(), trackerConnection.asPromise()]);

    const data = await Tracking.find({}).sort({ Datetime: 1 }).lean();
    console.log(`Found ${data.length} tracking records to process`);

    if (!data.length) {
      console.log("No tracking data found to process. Exiting.");
      return;
    }

    const machineObjectId = new mongoose.Types.ObjectId(machineId);

    // Clean existing history for this machine before recreating sessions
    await MachineHistory.deleteMany({ machineId: machineObjectId });

    let inSession = false;
    let session = {};
    let sessionCount = 0;

    for (const record of data) {
      const speed = parseFloat(record.Speed);
      const time = moment(record.Datetime, "DD-MM-YYYY HH:mm:ss");

      // Basic validation
      if (
        !record.Datetime ||
        Number.isNaN(speed) ||
        !record.Latitude ||
        !record.Longitude
      ) {
        console.warn("Skipping invalid record:", record);
        continue;
      }

      if (!inSession && speed > 0) {
        inSession = true;
        session = {
          machineId: machineObjectId,
          startTime: time.toDate(),
          location: `${record.Latitude}, ${record.Longitude}`,
          remarks: "Auto-generated",
        };
      }

      if (inSession && speed === 0) {
        session.stopTime = time.toDate();
        await MachineHistory.create(session);
        sessionCount++;
        inSession = false;
      }
    }

    console.log(
      `✅ Machine history generation completed. Created ${sessionCount} sessions.`
    );
  } catch (error) {
    console.error("❌ Error during machine history generation:", error);
  } finally {
    await Promise.allSettled([
      trackerConnection.close(),
      db.mongoose.connection.close(),
    ]);
  }
};

run();
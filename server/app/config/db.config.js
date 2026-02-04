module.exports = {

  // Use environment variables for sensitive configuration.
  // Define these in a .env file (not committed to Git) or in your hosting provider config.
  //
  // Example .env entries:
  //   MONGO_URL=mongodb+srv://<user>:<password>@<cluster>/<database>?retryWrites=true&w=majority
  //   STORAGE_BUCKET=agrix-storage

  url: process.env.MONGO_URL,
  bucket: process.env.STORAGE_BUCKET,

};
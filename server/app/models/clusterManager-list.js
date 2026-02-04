module.exports = mongoose => {
    const ClusterManager = mongoose.model(
        "User",
        mongoose.Schema(
        {
            isSuperAdmin: Boolean,
            mobileNumberVerified: Boolean,
            emailVerified: Boolean,
            status: Boolean,
            orderDelivered: Number,
            orderPurchased: Number,
            firstName: String,
            lastName: String,
            email: String,
            password: String,
            mobileNumber: String,
            countryCode: String,
            role: String,
            salt: String,
            emailVerificationId: String,
            emailVerificationExpiry: Number,
            playerId: String,
            language: String,
            clusterId: String,
            createdAt: Date,
            updatedAt: Date
        },
        { timestamps: true }
      )
    );
    return ClusterManager;
};
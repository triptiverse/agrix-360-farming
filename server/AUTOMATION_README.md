# Plot Automation with Farmer Details

## Overview
This automation feature syncs plot data with farmer details automatically. It creates plots for farmers who don't have any plots and updates existing plots with farmer information like clusterId, address, location, etc.

## Endpoint
**POST/GET** `/api/farmer/automate-plots`

**Authentication**: Requires admin token (JWT)

## Query Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `overwrite` | boolean | `false` | If `true`, overwrites existing plot data with farmer details. If `false`, only fills missing fields. |
| `clusterId` | string | `null` | Filter farmers by clusterId. If not provided, processes all active farmers. |
| `dryRun` | boolean | `false` | If `true`, previews what would be done without making any changes to the database. |

## Functionality

### For Farmers Without Plots
- Creates a default plot with plotId format: `{farmerId}-PLOT-001`
- Automatically generates unique plotId if conflicts exist
- Copies farmer details: clusterId, _clusterId, address (parsed into location, village, district, state)
- Sets plot status to "active"

### For Farmers With Existing Plots
- Updates plots with farmer's clusterId and _clusterId if they differ
- Updates location/address fields if missing (or if overwrite mode is enabled)
- Parses farmer's address field and splits into location, village, district, state
- Ensures plot status matches farmer status

### Overwrite Protection
- **Default mode (`overwrite=false`)**: Only updates missing/empty fields. Won't overwrite existing plot data.
- **Overwrite mode (`overwrite=true`)**: Updates all fields with farmer details, even if plot already has data.

## Usage Examples

### 1. Preview (Dry Run) - Recommended First Step
```bash
GET /api/farmer/automate-plots?dryRun=true
```
This shows what would happen without making any changes.

### 2. Run Automation for All Farmers
```bash
POST /api/farmer/automate-plots
```
Processes all active farmers without overwriting existing plot data.

### 3. Run with Overwrite Mode
```bash
POST /api/farmer/automate-plots?overwrite=true
```
Updates all plots with farmer details, overwriting existing data.

### 4. Process Specific Cluster
```bash
POST /api/farmer/automate-plots?clusterId=CLUSTER001
```
Only processes farmers in the specified cluster.

### 5. Preview for Specific Cluster
```bash
GET /api/farmer/automate-plots?clusterId=CLUSTER001&dryRun=true
```

## Response Format

```json
{
  "message": "Plot automation completed successfully",
  "mode": "live",
  "summary": {
    "totalFarmers": 100,
    "plotsCreated": 25,
    "plotsUpdated": 50,
    "plotsSkipped": 25,
    "errorsCount": 0
  },
  "details": [
    {
      "farmerId": "FARMER001",
      "farmerName": "John Doe",
      "plotId": "FARMER001-PLOT-001",
      "action": "created",
      "reason": "No plots existed for this farmer"
    },
    {
      "farmerId": "FARMER002",
      "farmerName": "Jane Smith",
      "plotId": "FARMER002-PLOT-001",
      "action": "updated",
      "updatedFields": ["clusterId", "location"],
      "reason": "Missing fields updated"
    }
  ],
  "errors": []
}
```

## Response Fields

- **message**: Status message
- **mode**: Either "dry-run" or "live"
- **summary**: Overall statistics
  - `totalFarmers`: Number of farmers processed
  - `plotsCreated`: Number of new plots created
  - `plotsUpdated`: Number of existing plots updated
  - `plotsSkipped`: Number of plots that didn't need changes
  - `errorsCount`: Number of errors encountered
- **details**: Array of detailed actions taken for each farmer/plot
- **errors**: Array of errors (if any)

## Action Types

- **created**: A new plot was created
- **updated**: An existing plot was updated
- **skipped**: No action was taken (plot already up-to-date or conflict)

## Notes

1. **Always run with `dryRun=true` first** to preview changes
2. The automation respects existing plot data by default (won't overwrite)
3. Address parsing splits by commas: `"Street, Village, District, State"`
4. PlotId generation automatically handles conflicts by incrementing (e.g., PLOT-001, PLOT-002, etc.)
5. Only processes active farmers (status="active" or status not set)
6. The endpoint is idempotent - safe to run multiple times

## Automatic Scheduler

The backend now triggers plot automation automatically after the server connects to MongoDB and then repeats on a timer. You can control this behaviour with environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PLOT_AUTOMATION_ENABLED` | `true` | Set to `false` to disable automatic runs |
| `PLOT_AUTOMATION_INTERVAL_MINUTES` | `60` | Minutes between automatic runs |
| `PLOT_AUTOMATION_INITIAL_DELAY_MS` | `60000` | Delay (ms) before the first automatic run |
| `PLOT_AUTOMATION_DRY_RUN` | `false` | Run scheduler in preview mode (no writes) |
| `PLOT_AUTOMATION_OVERWRITE` | `false` | Enable overwrite mode for scheduler runs |
| `PLOT_AUTOMATION_CLUSTER` | _empty_ | Optional cluster filter for scheduler runs |

The scheduler shares the same logic as the manual endpoint, so logs printed to the server console mirror the response payload you would receive via HTTP.

## Error Handling

Errors are logged but don't stop the entire process. Each error includes:
- `farmerId`: The farmer ID that caused the error
- `farmerName`: The farmer's name
- `error`: Error message

## MongoDB Connection

The automation connects to MongoDB using the configuration in `server/app/config/db.config.js`. Make sure your MongoDB connection is properly configured and accessible via MongoDB Compass or the application.

## Testing

1. Connect to MongoDB Compass using the connection string from `db.config.js`
2. Review farmer and plot collections
3. Run with `dryRun=true` to see what will happen
4. Review the response details
5. Run without `dryRun` to apply changes
6. Verify changes in MongoDB Compass









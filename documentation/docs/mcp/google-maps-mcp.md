---
title: Google Maps Extension
description: Add Google Maps MCP Server as a dynamo Extension
unlisted: true
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';
import YouTubeShortEmbed from '@site/src/components/YouTubeShortEmbed';
import dynamoDesktopInstaller from '@site/src/components/dynamoDesktopInstaller';

Server archived

This tutorial covers how to add the [Google Maps MCP Server](https://www.pulsemcp.com/servers/google-maps-docs) as a dynamo extension to enable geocoding, place searching, distance calculations, elevation data retrieval, and directions.

:::tip Quick Install
<Tabs groupId="interface">
  <TabItem value="ui" label="dynamo Desktop" default>
  [Launch the installer](dynamo://extension?cmd=npx&arg=-y&arg=%40modelcontextprotocol%2Fserver-google-maps&id=google-maps&name=Google%20Maps&description=Google%20Maps%20API%20integration&env=GOOGLE_MAPS_API_KEY%3DGoogle%20Maps%20API%20key)
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
  **Command**
  ```sh
  npx -y @modelcontextprotocol/server-google-maps
  ```
  </TabItem>
</Tabs>
  **Environment Variable**
  ```
  GOOGLE_MAPS_API_KEY: <YOUR_TOKEN>
  ```
:::

## Configuration

:::info
Note that you'll need [Node.js](https://nodejs.org/) installed on your system to run this command, as it uses `npx`.
:::

<Tabs groupId="interface" defaultValue="ui">
  <TabItem value="ui" label="dynamo Desktop">
  <dynamoDesktopInstaller
    extensionId="google-maps"
    extensionName="Google Maps"
    description="Google Maps API integration"
    command="npx"
    args={["-y", "@modelcontextprotocol/server-google-maps"]}
    envVars={[
      { name: "GOOGLE_MAPS_API_KEY", label: "Google Maps API Key" }
    ]}
    apiKeyLink="https://developers.google.com/maps/documentation/javascript/get-api-key"
    apiKeyLinkText="Google Maps API Key"
  />
  </TabItem>
  <TabItem value="cli" label="dynamo CLI">
  1. Run the `configure` command:
  ```sh
  dynamo configure
  ```

  2. Choose to add a `Command-line Extension`
  ```sh
    â”Œ   dynamo-configure 
    â”‚
    â—‡  What would you like to configure?
    â”‚  Add Extension (Connect to a new extension) 
    â”‚
    â—†  What type of extension would you like to add?
    â”‚  â—‹ Built-in Extension 
    // highlight-start    
    â”‚  â— Command-line Extension (Run a local command or script)
    // highlight-end
    â”‚  â—‹ Remote Extension (Streamable HTTP) 
    â”” 
  ```

  3. Give your extension a name
  ```sh
    â”Œ   dynamo-configure 
    â”‚
    â—‡  What would you like to configure?
    â”‚  Add Extension (Connect to a new extension) 
    â”‚
    â—‡  What type of extension would you like to add?
    â”‚  Command-line Extension 
    â”‚
    // highlight-start
    â—†  What would you like to call this extension?
    â”‚  Google Maps
    // highlight-end
    â”” 
  ```

  4. Enter the command
  ```sh
    â”Œ   dynamo-configure 
    â”‚
    â—‡  What would you like to configure?
    â”‚  Add Extension (Connect to a new extension) 
    â”‚
    â—‡  What type of extension would you like to add?
    â”‚  Command-line Extension 
    â”‚
    â—‡  What would you like to call this extension?
    â”‚  Google Maps
    â”‚
    // highlight-start
    â—†  What command should be run?
    â”‚  npx -y @modelcontextprotocol/server-google-maps
    // highlight-end
    â”” 
  ``` 

  5. Enter the number of seconds dynamo should wait for actions to complete before timing out. Default is 300s
   ```sh
    â”Œ   dynamo-configure 
    â”‚
    â—‡  What would you like to configure?
    â”‚  Add Extension (Connect to a new extension) 
    â”‚
    â—‡  What type of extension would you like to add?
    â”‚  Command-line Extension 
    â”‚
    â—‡  What would you like to call this extension?
    â”‚  Google Maps
    â”‚
    â—‡  What command should be run?
    â”‚  npx -y @modelcontextprotocol/server-google-maps
    â”‚
    // highlight-start
    â—†  Please set the timeout for this tool (in secs):
    â”‚  300
    // highlight-end
    â”” 
  ``` 

  6. Choose to add a description. If you select "Yes" here, you will be prompted to enter a description for the extension.
   ```sh
    â”Œ   dynamo-configure 
    â”‚
    â—‡  What would you like to configure?
    â”‚  Add Extension (Connect to a new extension) 
    â”‚
    â—‡  What type of extension would you like to add?
    â”‚  Command-line Extension 
    â”‚
    â—‡  What would you like to call this extension?
    â”‚  Google Maps
    â”‚
    â—‡  What command should be run?
    â”‚  npx -y @modelcontextprotocol/server-google-maps
    â”‚
    â—†  Please set the timeout for this tool (in secs):
    â”‚  300
    â”‚
    // highlight-start
    â—‡  Would you like to add a description?
    â”‚  No
    // highlight-end
    â”‚
    â”” 
  ```

  7. Obtain a [Google Maps API Key](https://developers.google.com/maps/documentation/javascript/get-api-key) and paste it in.

   ```sh
    â”Œ   dynamo-configure 
    â”‚
    â—‡  What would you like to configure?
    â”‚  Add Extension (Connect to a new extension) 
    â”‚
    â—‡  What type of extension would you like to add?
    â”‚  Command-line Extension 
    â”‚
    â—‡  What would you like to call this extension?
    â”‚  Google Maps
    â”‚
    â—‡  What command should be run?
    â”‚  npx -y @modelcontextprotocol/server-google-maps
    â”‚
    â—‡  Please set the timeout for this tool (in secs):
    â”‚  300
    â”‚
    â—‡  Would you like to add a description?
    â”‚  No
    â”‚   
    // highlight-start
    â—†  Would you like to add environment variables?
    â”‚  Yes 
    â”‚
    â—‡  Environment variable name:
    â”‚  GOOGLE_MAPS_API_KEY
    â”‚
    â—‡  Environment variable value:
    â”‚  â–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ªâ–ª
    â”‚
    â—‡  Add another environment variable?
    â”‚  No 
    // highlight-end
    â””  Added github extension
  ```  

  </TabItem>
</Tabs>

## Example Usage

dynamo acts as an autonomous agent that tracks a delivery driverâ€™s location, updates the customer in real-time, and adjusts ETAs dynamically based on Google Maps traffic data.

dynamo can:

**Monitor Driver Location**
* dynamo gets the driverâ€™s GPS coordinates every few seconds.
* If the driverâ€™s location is significantly behind schedule, dynamo recalculates the ETA.

**Traffic-Aware ETA Adjustments**
* dynamo queries Google Maps for live traffic conditions.
* If delays are detected, dynamo updates the customerâ€™s tracker with a new estimated time.

**Dynamic Customer Notifications**
* If the driver is stuck in traffic, dynamo sends an alert to the customer: â€œYour driver is running late due to traffic. Updated ETA: 7:25 PM.â€
* If the driver is ahead of schedule, dynamo notifies the restaurant to prepare the food earlier.


### dynamo Prompt
```
Track the live GPS location of driver ID #12345. Query Google Maps for real-time traffic data and adjust the estimated delivery time if delays exceed 5 minutes. If ETA changes, update the customerâ€™s live tracker and send an SMS notification. If the delay is greater than 20 minutes, check if another driver within a 1-mile radius can take over the delivery.
```

### dynamo Output

:::note CLI
Okay, I will track Driver #12345, query Google Maps for traffic data, adjust the ETA, and notify the customer.

**Track Driver's GPS Location**

*   **Driver ID:** #12345
*   **Starting Point:** 1955 Broadway, Suite 600, Oakland, CA 94612

Driver #12345's movement:

```
2025-02-23 08:20:00: Latitude: 37.8074, Longitude: -122.2697 (Starting point)
2025-02-23 08:21:00: Latitude: 37.8080, Longitude: -122.2690
2025-02-23 08:22:00: Latitude: 37.8090, Longitude: -122.2680
2025-02-23 08:23:00: Latitude: 37.8100, Longitude: -122.2670
```


**Geocode Destination Address**

*   **Customer Address:** 2111 Mission Street, San Francisco, CA

I will convert this address into geographic coordinates:


`â”€â”€â”€ maps_geocode | googlemaps â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€`

address: 2111 Mission Street, San Francisco, CA

```
Latitude: 37.7631446
Longitude: -122.4192073
```


**Get Initial Directions and ETA**

I will get the initial route and ETA from the driver's starting point to the customer's address.


`â”€â”€â”€ maps_directions | googlemaps â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€`

destination: 2111 Mission St, San Francisco, CA
mode: driving
origin: ...

```
Distance: 12.1 miles
Initial ETA: 21 minutes
Estimated arrival at: 08:41 AM
```


**Monitor Traffic and Adjust ETA**

I will monitor traffic updates and recalculate the ETA periodically.

```
Remaining Distance: 8 miles
Updated ETA: 15 minutes
Estimated arrival at: 08:45 AM
```

There is no significant delay.

*At 08:35 AM:* There's a traffic incident. 


`â”€â”€â”€ maps_directions | googlemaps â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€`

destination: 2111 Mission St, San Francisco, CA
mode: driving
origin: Latitude: 37.8100, Longitude: -122.2670


I apologize, I am unable to use the lat/long for the request. I will call google maps api with names instead.

`â”€â”€â”€ maps_directions | googlemaps â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€`

destination: 2111 Mission St, San Francisco, CA
mode: driving
origin: ...

```
Remaining Distance: 7 miles
Updated ETA: 26 minutes
Estimated arrival at: 08:46 AM
```


The ETA has increased by 5 minutes from the original ETA of 08:41 AM. The directions now include a message: "Expect delays due to congestion."

**Update Customer and Send SMS**

[... other extensions used (e.g. Webhooks, MySQL, ClickSend)...]

*   **Update Live Tracker:** The customer's live tracking interface is updated to reflect the new ETA of 08:46 AM.
*   **Send SMS Notification:** _"Your delivery is now expected to arrive at approximately 08:46 AM due to traffic. We apologize for the inconvenience."_
:::

---
description: Learn how to create and use dynamo vectors with this comprehensive tutorial covering prompts, parameters, and MCP servers
---

# vectors

dynamo vectors are files that contain all the details to allow dynamo to do one specific task. Since they are contained in just one file, they are easy to share through all the normal ways we share files, including version management systems like git. Let's get started with the simplest vector possible.

## The Simplest vector

The simplest vector is basically just a prompt. This might seem not all that usefulâ€”after all I can just share my prompt on Slack or emailâ€”but it turns out that the most important reason users can't get agents to do what they want is that their prompts are too short and that they don't iterate enough on those prompts. Keeping prompts in a text file helps with both these things. 

Here's a vector that will plan a trip to Europe:

```yaml
title: Trip planner
description: Plan your next trip
prompt: |
 Help the user plan a trip to Europe for 14 days.
 Create a detailed itinerary that includes:
  - places to visit
  - activities to do
  - local cuisine to try
  - a rough budget estimate
```

You can run it from the command line using:

```sh
dynamo run --vector trip.yaml
```

## Extensions

dynamo vectors have a section where you can specify which [extensions](/docs/guides/vectors/vector-reference#extensions) dynamo can use during execution. dynamo will only use the ones you specify. 

Let's say we want to make sure we have good weather during our Europe trip. We can just add a weather extension (this example uses the [weather-mcp-server](https://github.com/TuanKiri/weather-mcp-server) by TuanKiri under the MIT License) to our vector, modify the prompt a bit and now dynamo will check the weather before adding a city to our trip.

```yaml
title: Trip planner
description: Plan your next trip
prompt: |
 Help the user plan a trip to Europe for 14 days. Create a detailed itinerary that includes:
  - places to visit
  - activities to do
  - local cuisine to try
  - a rough budget estimate
 Ensure that the user has good weather throughout their trip. Optimize their trip based on the forecast in potential locations.
extensions:
  - type: stdio
    name: weathermcpserver
    cmd: /Users/svega/Development/weather-mcp-server/weather-mcp-server
    args: []
    timeout: 300
    description: "Weather data for trip planning"
    env_keys:
      - WEATHER_API_KEY
```

## Parameters

We can make our vectors dynamic by adding parameters. Parameters are variables that are provided by the user of our vectors. They each have a data type and a requirement field that defines if they are required, optional or provided by the user. We can generalize our trip vector by adding a parameter for the destination and the length of the trip:

```yaml
parameters:
  - key: destination
    input_type: string
    requirement: required
    description: Destination for the trip. Should be a large region with multiple climates.
  - key: duration
    input_type: number
    requirement: required
    description: Number of days for the trip.
```

vectors use a template system that lets you insert variables like `{{ destination }}` which get filled in with the actual values you provide. Once you've updated the prompt with the right details, you can run your new vector like this to get a plan for a 14 day trip to Africa:

```sh
dynamo run --vector trip.yaml --params destination=Africa --params duration=14
```


## Settings

By default, dynamo uses the `temperature` and `model` you've already chosen, which usually works just fine. But sometimes you might want more control. For example, when performing a subjective task like planning a trip, it can help to turn up the `temperature` setting. Think of temperature like a creativity dial - the higher it is, the more varied and unexpected the results. If the first suggestion isn't quite right, the user can just run the vector again to get a new one.

You can also specify which AI provider and model to use for a specific vector:

```yaml
settings:
  dynamo_provider: "anthropic"
  dynamo_model: "claude-sonnet-4-20250514"
  temperature: 0.8
```

The available settings are:
- `dynamo_provider`: The AI provider (e.g., "anthropic", "openai")
- `dynamo_model`: The specific model name
- `temperature`: Controls creativity/randomness (0.0-1.0, higher = more creative)

These settings will override your default dynamo configuration when this vector runs.

## External Files

Sometimes, you'll want to give the agent access to extra information without cramming all that data into the prompt. Instead of pasting everything in, you can keep the data in a separate file and point the vector to it.

To help with this, vectors include a built-in variable called `{{ vector_dir }}`, which lets you reference files stored alongside your vector. For example, you could download the UNESCO list from [Kaggle](https://www.kaggle.com/datasets/ramjasmaurya/unesco-heritage-sites2021?resource=download) and use it in your travel planning vector.

Then we reference the file in our prompt like:

```yaml
prompt: |
 You can use the \{\{ vector_dir \}\}/unesco.csv file to 
 check information on UNESCO world heritage sites to
 include in your travel plan.
```

We also need to specify an extension to read files:

```yaml
extensions:
 - type: builtin
   name: developer
   display_name: Developer
   timeout: 300
   bundled: true
```

Here we add the [Developer extension](/docs/mcp/developer-mcp) which provides the ability to read files for relevant information.

:::info Example vector Output

<details>
<summary>View detailed 10-day European itinerary</summary>

Based on the UNESCO World Heritage site information and the current weather forecasts, here's a detailed 10-day European itinerary:

# 10-Day European Adventure Itinerary

This itinerary takes you through three of Europe's most beautiful and culturally rich countries: France, Italy, and the Czech Republic. You'll experience world-class museums, UNESCO World Heritage sites, delicious cuisine, and vibrant local culture.

#### Day 1-3: Paris, France ðŸ‡«ðŸ‡·

**Day 1: Arrival in Paris**
- **Morning**: Arrive at Charles de Gaulle Airport, transfer to hotel
- **Afternoon**: Leisurely walk along the Seine River, visit Notre-Dame Cathedral (exterior view due to reconstruction)
- **Evening**: Dinner in the Latin Quarter (Budget: â‚¬30-40)
  - Try classic French onion soup and coq au vin

**Weather forecast**: Pleasant temperatures around 27Â°C (81Â°F), partly cloudy

**Day 2: Paris Highlights**
- **Morning**: Visit the Louvre Museum (Budget: â‚¬17)
- **Afternoon**: Explore Tuileries Garden and Champs-Ã‰lysÃ©es
- **Evening**: Eiffel Tower visit for sunset views (Budget: â‚¬26.80 for summit access)
  - Dinner near TrocadÃ©ro (Budget: â‚¬35-45)
  - Try escargot and beef bourguignon

**Weather forecast**: Warm at 31Â°C (88Â°F), clear skies

**Day 3: Versailles Day Trip**
- **Morning**: Day trip to Palace of Versailles, UNESCO World Heritage Site (Budget: â‚¬21 for palace access)
- **Afternoon**: Explore the magnificent gardens
- **Evening**: Return to Paris, dinner in Montmartre (Budget: â‚¬30-40)
  - Try crÃªpes and duck confit

**Weather forecast**: Warm at 30Â°C (86Â°F), slight chance of rain

#### Day 4-6: Rome, Italy ðŸ‡®ðŸ‡¹

**Day 4: Travel to Rome**
- **Morning**: Flight from Paris to Rome (Budget: â‚¬100-150)
- **Afternoon**: Check in to hotel, explore the Spanish Steps and Trevi Fountain
- **Evening**: Dinner in Trastevere neighborhood (Budget: â‚¬25-35)
  - Try authentic cacio e pepe and carbonara pasta

**Weather forecast**: Hot at 35Â°C (95Â°F), clear skies

**Day 5: Ancient Rome**
- **Morning**: Visit the Colosseum and Roman Forum (Budget: â‚¬16 combined ticket)
- **Afternoon**: Palatine Hill and Circus Maximus
- **Evening**: Dinner near Campo de' Fiori (Budget: â‚¬30-40)
  - Try Roman-style pizza and saltimbocca alla romana

**Weather forecast**: Hot at 35Â°C (95Â°F), mostly sunny

**Day 6: Vatican City**
- **Morning**: Vatican Museums and Sistine Chapel (Budget: â‚¬17)
- **Afternoon**: St. Peter's Basilica and Square (UNESCO World Heritage Site)
- **Evening**: Dinner in Prati district (Budget: â‚¬30-40)
  - Try suppli (rice balls) and osso buco

**Weather forecast**: Hot at 34Â°C (93Â°F), partly cloudy

#### Day 7-10: Prague, Czech Republic ðŸ‡¨ðŸ‡¿

**Day 7: Travel to Prague**
- **Morning**: Flight from Rome to Prague (Budget: â‚¬100-150)
- **Afternoon**: Check in to hotel, explore Old Town Square
- **Evening**: Dinner in Old Town (Budget: â‚¬20-30)
  - Try traditional goulash and svÃ­ÄkovÃ¡ (marinated beef)

**Weather forecast**: Pleasant at 29Â°C (84Â°F), partly cloudy

**Day 8: Prague Castle and Lesser Town**
- **Morning**: Visit Prague Castle complex (UNESCO World Heritage Site) (Budget: 250 CZK/â‚¬10)
- **Afternoon**: Explore Lesser Town and Charles Bridge
- **Evening**: Dinner with views of the Vltava River (Budget: â‚¬25-35)
  - Try trdelnÃ­k (sweet pastry) and roast duck with dumplings

**Weather forecast**: Cooler at 22Â°C (72Â°F), chance of thunderstorms

**Day 9: Jewish Quarter and Cultural Sites**
- **Morning**: Visit the Jewish Quarter (Josefov) and synagogues
- **Afternoon**: Municipal House and Powder Tower
- **Evening**: Traditional Czech folklore dinner with performance (Budget: â‚¬35-45)
  - Try Czech beer and kolache pastries

**Weather forecast**: Pleasant at 24Â°C (75Â°F), mostly sunny

**Day 10: Departure**
- **Morning**: Last-minute shopping in Prague's boutiques
- **Afternoon**: Transfer to airport for departure flight

**Weather forecast**: Pleasant at 24Â°C (75Â°F), mostly sunny

#### Budget Breakdown (Per Person)

**Accommodation (9 nights)**
- Paris: â‚¬120/night Ã— 3 nights = â‚¬360
- Rome: â‚¬100/night Ã— 3 nights = â‚¬300
- Prague: â‚¬80/night Ã— 3 nights = â‚¬240
- **Total accommodation**: â‚¬900

**Transportation**
- International flights to/from Europe: â‚¬600-800 (varies by origin)
- Paris to Rome flight: â‚¬100-150
- Rome to Prague flight: â‚¬100-150
- Local transportation (metro, bus, tram): â‚¬15/day Ã— 10 days = â‚¬150
- **Total transportation**: â‚¬950-1,250

**Attractions & Activities**
- Paris museums and attractions: â‚¬100
- Rome museums and attractions: â‚¬80
- Prague museums and attractions: â‚¬70
- **Total attractions**: â‚¬250

**Food & Dining**
- Breakfast: â‚¬10/day Ã— 10 days = â‚¬100
- Lunch: â‚¬15/day Ã— 10 days = â‚¬150
- Dinner: â‚¬35/day Ã— 10 days = â‚¬350
- Snacks and drinks: â‚¬10/day Ã— 10 days = â‚¬100
- **Total food**: â‚¬700

**Miscellaneous**
- Travel insurance: â‚¬50
- Souvenirs and shopping: â‚¬200
- Contingency fund: â‚¬150
- **Total miscellaneous**: â‚¬400

**Grand Total**
- **â‚¬3,200-3,500** per person (excluding international flights to/from Europe)

#### UNESCO World Heritage Sites Included
- Palace and Park of Versailles (France)
- Historic Centre of Rome (Italy)
- Vatican City (Italy)
- Historic Centre of Prague (Czech Republic)

#### Travel Tips
1. **Weather**: Based on forecasts, pack for warm weather in all destinations, with temperatures ranging from 20-35Â°C (68-95Â°F). Bring a light jacket for cooler evenings in Prague.
2. **Currency**: Euros (â‚¬) for France and Italy, Czech Koruna (CZK) for the Czech Republic.
3. **Transportation**: Purchase metro/public transport passes in each city to save money.
4. **Reservations**: Book major attractions in advance to avoid long lines, especially the Louvre, Vatican Museums, and Eiffel Tower.
5. **Water**: Carry a refillable water bottle, especially in Rome where temperatures will be hot.
6. **Language**: Learn a few basic phrases in each language, though English is widely spoken in tourist areas.

This itinerary offers a perfect blend of history, culture, and cuisine across three distinct European regions. The weather should be excellent for sightseeing, with mostly sunny days and warm temperatures. Enjoy your European adventure!

</details>

:::

## Learn More
Check out the [vectors](/docs/guides/vectors) guide for more docs, tools, and resources to help you master dynamo vectors.

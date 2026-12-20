// The word list. Each entry is "Word|hint".
// The hint is the only thing the imposter sees (when hints are on): a loose association that
// helps them bluff a clue without giving the word away (Penguin -> tuxedo, Carbonara -> eggs).
// To add a word, add another "Word|hint" string. To add a category, copy a block and give it a
// new id (app.js has a small picture for each id; an unknown id gets a plain dot).
const CATEGORIES = [
  { id: "food", name: "Food", words: [
    "Carbonara|eggs", "Sushi|rice", "Pizza|Friday night", "Tacos|messy", "Ramen|instant",
    "Burger|stack", "Pancakes|butter", "Lasagna|layers", "Curry|mild", "Dumplings|steam",
    "Guacamole|ripe", "Croissant|French", "Burrito|foil", "Steak|sizzle", "Fondue|melted",
    "Omelette|breakfast", "Caesar Salad|dressing", "Mac and Cheese|comfort", "Hot Dog|bun", "Waffles|grid"
  ] },
  { id: "snacks", name: "Snacks & Drinks", words: [
    "Popcorn|handful", "Coffee|dark", "Bubble Tea|straw", "Champagne|celebration", "Donut|frosting",
    "Ice Cream|summer", "Chocolate|Swiss", "Pretzel|dough", "Milkshake|brain freeze", "Lemonade|squeeze",
    "Cotton Candy|cloud", "Nachos|cheesy", "Cheesecake|New York", "Energy Drink|can", "Marshmallow|roasted",
    "Wine|aged", "Cookie|crumbs", "Honey|jar", "Potato Chips|dip", "Tea|leaves"
  ] },
  { id: "animals", name: "Animals", words: [
    "Penguin|tuxedo", "Giraffe|spots", "Elephant|memory", "Octopus|squishy", "Kangaroo|jump",
    "Owl|forest", "Dolphin|playful", "Flamingo|pink", "Sloth|hanging", "Bee|worker",
    "Zebra|herd", "Shark|teeth", "Camel|oasis", "Peacock|confident", "Bat|wings",
    "Chameleon|tongue", "Wolf|villain", "Parrot|cage", "Hedgehog|prickly", "Lion|cub"
  ] },
  { id: "objects", name: "Everyday Objects", words: [
    "Umbrella|puddles", "Mirror|outfit", "Toothbrush|minty", "Candle|spa", "Scissors|blades",
    "Backpack|school", "Pillow|fluffy", "Key|jingle", "Wallet|cash", "Sunglasses|squint",
    "Ladder|superstition", "Clock|hands", "Remote|couch", "Blanket|cozy", "Stapler|office",
    "Balloon|pop", "Fridge|leftovers", "Headphones|bass", "Lightbulb|switch", "Zipper|stuck"
  ] },
  { id: "places", name: "Places", words: [
    "Airport|overpriced", "Library|due date", "Casino|luck", "Hospital|corridors", "Gym|mirrors",
    "Zoo|field trip", "Cinema|sold out", "Beach|towel", "Museum|tour", "Gas Station|road trip",
    "Hotel|suitcase", "Farm|muddy", "Aquarium|gift shop", "Bakery|flour", "Laundromat|coins",
    "Prison|guard", "Campsite|mosquitoes", "Nightclub|sticky floor", "Supermarket|discount", "Playground|dizzy"
  ] },
  { id: "world", name: "Cities & Landmarks", words: [
    "Paris|romance", "Eiffel Tower|stairs", "Pyramids|camel", "Great Wall of China|long", "Statue of Liberty|harbor",
    "Tokyo|neon", "New York|honking", "London|bridge", "Venice|sinking", "Las Vegas|jackpot",
    "Hollywood|director", "Grand Canyon|echo", "Mount Everest|oxygen", "Niagara Falls|raincoat", "Dubai|skyscraper",
    "Rome|roads", "Hawaii|honeymoon", "Antarctica|expedition", "Taj Mahal|marble", "Stonehenge|pillars"
  ] },
  { id: "jobs", name: "Jobs", words: [
    "Firefighter|siren", "Dentist|nervous", "Pilot|uniform", "Chef|tasting", "Teacher|patience",
    "Lifeguard|whistle", "Detective|notebook", "Astronaut|floating", "Plumber|toolbox", "Barista|the usual",
    "Lawyer|suit", "Farmer|harvest", "Surgeon|steady", "Photographer|smile", "Mechanic|overalls",
    "Librarian|glasses", "DJ|crowd", "Magician|cards", "Journalist|deadline", "Waiter|tray"
  ] },
  { id: "sports", name: "Sports & Games", words: [
    "Soccer|tackle", "Basketball|jersey", "Tennis|serve", "Golf|club", "Swimming|lanes",
    "Boxing|bell", "Baseball|strike", "Surfing|balance", "Skiing|goggles", "Bowling|shoes",
    "Ice Hockey|Canada", "Volleyball|net", "Chess|castle", "Poker|expression", "Darts|pub",
    "Marathon|blisters", "Karate|barefoot", "Archery|bullseye", "Gymnastics|chalk", "Fencing|mask"
  ] },
  { id: "hobbies", name: "Hobbies", words: [
    "Knitting|grandma", "Fishing|lake", "Gardening|backyard", "Painting|strokes", "Yoga|sunrise",
    "Karaoke|bar", "Baking|timer", "Hiking|boots", "Dancing|partner", "Video Games|pause",
    "Birdwatching|whisper", "Pottery|handmade", "Skydiving|scream", "Scuba Diving|flippers", "Jigsaw Puzzle|rainy day",
    "Thrifting|vintage", "Origami|delicate", "Rock Climbing|grip", "Stargazing|looking up", "Roller Skating|disco"
  ] },
  { id: "brands", name: "Brands", words: [
    "Nike|check", "Apple|bite", "McDonald's|golden", "Starbucks|sizes", "IKEA|meatballs",
    "Netflix|password", "Lego|pieces", "Coca-Cola|fizz", "Amazon|tracking", "Disney|magic",
    "Tesla|charging", "Google|curious", "Spotify|shuffle", "TikTok|screen time", "Uber|rating",
    "Red Bull|awake", "Adidas|stripes", "Rolex|crown", "Ferrari|engine", "Crocs|socks"
  ] },
  { id: "tech", name: "Tech & Internet", words: [
    "Wi-Fi|lag", "Emoji|texting", "Selfie|angle", "Hashtag|caption", "Podcast|episodes",
    "Drone|footage", "Robot|factory", "Bluetooth|pairing", "Screenshot|proof", "Meme|viral",
    "Phone Charger|tangled", "Laptop|hinge", "Virtual Reality|headset", "Email|subject", "QR Code|menu",
    "Smartwatch|steps", "Autocorrect|spelling", "Group Chat|muted", "Printer|jam", "Chatbot|assistant"
  ] },
  { id: "nature", name: "Nature & Weather", words: [
    "Volcano|smoke", "Rainbow|seven", "Thunderstorm|blackout", "Desert|heat", "Waterfall|shower",
    "Snow|melt", "Moon|glow", "Sun|freckles", "Tornado|spin", "Ocean|deep",
    "Forest|trail", "Earthquake|fault", "Fog|headlights", "Iceberg|polar bear", "Cave|damp",
    "Island|coconut", "River|canoe", "Mountain|goat", "Sunset|postcard", "Wind|kite"
  ] },
  { id: "music", name: "Music", words: [
    "Guitar|lessons", "Piano|pedals", "Drums|tapping", "Violin|strings", "Jazz|solo",
    "Hip-Hop|graffiti", "Opera|gown", "Concert|wristband", "Saxophone|smooth", "Choir|angels",
    "Vinyl Record|crackle", "K-Pop|choreography", "Country Music|Texas", "Playlist|mood", "Harmonica|blues",
    "Ukulele|tropical", "Musical|audition", "Lullaby|yawn", "Bagpipes|lungs", "Microphone|speech"
  ] },
  { id: "events", name: "Holidays & Events", words: [
    "Christmas|list", "Halloween|doorbell", "Wedding|cake", "Birthday|wish", "New Year's Eve|kiss",
    "Valentine's Day|crush", "Easter|hunt", "Thanksgiving|relatives", "Graduation|stage", "Baby Shower|gifts",
    "Prom|photos", "Road Trip|snacks", "Sleepover|pajamas", "Picnic|frisbee", "Job Interview|tie",
    "First Date|butterflies", "Surprise Party|lights off", "Fireworks|rooftop", "Olympics|rings", "Super Bowl|stadium"
  ] },
];

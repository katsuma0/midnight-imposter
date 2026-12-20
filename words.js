// The word list. Each entry is "Word|hint|hint|hint": three hints, one picked at random each round.
// The hint is the only thing the imposter sees (when hints are on): a loose association that
// helps them bluff a clue without giving the word away (Penguin -> tuxedo, Carbonara -> eggs).
// To add a word, add another "Word|hint|hint|hint" string. To add a category, copy a block and give it a
// new id (app.js has a small picture for each id; an unknown id gets a plain dot).
const CATEGORIES = [
  { id: "food", name: "Food", words: [
    "Carbonara|eggs|bacon|Rome", "Sushi|rice|chopsticks|platter", "Pizza|Friday night|delivery|slice", "Tacos|messy|street food|salsa", "Ramen|instant|broth|late night",
    "Burger|stack|grill|drive-thru", "Pancakes|butter|brunch|syrup", "Lasagna|layers|oven|Garfield", "Curry|mild|takeaway|spices", "Dumplings|steam|folding|chopsticks",
    "Guacamole|ripe|mashed|party", "Croissant|French|cafe|crumbs", "Burrito|foil|wrapped|beans", "Steak|sizzle|knife|grill", "Fondue|melted|Swiss|sharing",
    "Omelette|breakfast|frying pan|fillings", "Caesar Salad|dressing|parmesan|croutons", "Mac and Cheese|comfort|orange|kids menu", "Hot Dog|bun|mustard|barbecue", "Waffles|grid|syrup|Belgium"
  ] },
  { id: "snacks", name: "Snacks & Drinks", words: [
    "Popcorn|handful|salty|bucket", "Coffee|dark|Monday|refill", "Bubble Tea|straw|chewy|Taiwan", "Champagne|celebration|victory|toast", "Donut|frosting|dozen|police",
    "Ice Cream|summer|freezer|cone", "Chocolate|Swiss|gift|wrapper", "Pretzel|dough|knot|Oktoberfest", "Milkshake|brain freeze|blender|diner", "Lemonade|squeeze|refreshing|stand",
    "Cotton Candy|cloud|fair|sugar rush", "Nachos|cheesy|triangle|jalapeno", "Cheesecake|New York|crust|slice", "Energy Drink|can|caffeine|all-nighter", "Marshmallow|roasted|squishy|campfire",
    "Wine|aged|vintage|date night", "Cookie|crumbs|jar|milk", "Honey|jar|sore throat|sticky", "Potato Chips|dip|vending machine|party bowl", "Tea|leaves|kettle|British"
  ] },
  { id: "animals", name: "Animals", words: [
    "Penguin|tuxedo|waddle|ice", "Giraffe|spots|treetops|safari", "Elephant|memory|trunk|circus", "Octopus|squishy|suction|ink", "Kangaroo|jump|Australia|boxing",
    "Owl|forest|big eyes|night shift", "Dolphin|playful|clever|splash", "Flamingo|pink|long legs|pool float", "Sloth|hanging|lazy|slow motion", "Bee|worker|flowers|fuzzy",
    "Zebra|herd|barcode|savanna", "Shark|teeth|fin|beach closed", "Camel|oasis|thirsty|sandstorm", "Peacock|confident|ball gown|show-off", "Bat|wings|cave|upside down",
    "Chameleon|tongue|camouflage|mood", "Wolf|villain|moon|pack", "Parrot|cage|pirate|chatty", "Hedgehog|prickly|hibernate|ball", "Lion|cub|king|Africa"
  ] },
  { id: "objects", name: "Everyday Objects", words: [
    "Umbrella|puddles|forecast|London", "Mirror|outfit|makeup|bathroom", "Toothbrush|minty|two minutes|bedtime", "Candle|spa|birthday|romantic", "Scissors|blades|haircut|crafts",
    "Backpack|school|straps|hiking", "Pillow|fluffy|fight|sleepover", "Key|jingle|lost|door", "Wallet|cash|leather|receipts", "Sunglasses|squint|summer|celebrity",
    "Ladder|superstition|painter|rungs", "Clock|hands|ticking|wall", "Remote|couch|lost|channels", "Blanket|cozy|fort|winter", "Stapler|office|paper|click",
    "Balloon|pop|party|helium", "Fridge|leftovers|groceries|magnets", "Headphones|bass|tangled|commute", "Lightbulb|switch|ceiling|glass", "Zipper|stuck|jacket|teeth"
  ] },
  { id: "places", name: "Places", words: [
    "Airport|overpriced|goodbye|announcements", "Library|due date|studying|shelves", "Casino|luck|chips|Vegas", "Hospital|corridors|visitors|waiting room", "Gym|mirrors|membership|locker",
    "Zoo|field trip|cages|feeding time", "Cinema|sold out|back row|popcorn", "Beach|towel|seagulls|barefoot", "Museum|tour|ancient|statues", "Gas Station|road trip|snacks|fill up",
    "Hotel|suitcase|balcony|room service", "Farm|muddy|barn|tractor", "Aquarium|gift shop|glass|tanks", "Bakery|flour|early|smell", "Laundromat|coins|folding|spin",
    "Prison|guard|escape|bars", "Campsite|mosquitoes|tent|marshmallows", "Nightclub|sticky floor|guest list|bouncer", "Supermarket|discount|aisle|trolley", "Playground|dizzy|swings|childhood"
  ] },
  { id: "world", name: "Cities & Landmarks", words: [
    "Paris|romance|croissant|fashion", "Eiffel Tower|stairs|postcard|sparkle", "Pyramids|camel|ancient|blocks", "Great Wall of China|long|bricks|ancient", "Statue of Liberty|harbor|torch|ferry",
    "Tokyo|neon|crowded|sushi", "New York|honking|subway|skyline", "London|bridge|rainy|royal", "Venice|sinking|gondola|masks", "Las Vegas|jackpot|desert|neon",
    "Hollywood|director|red carpet|audition", "Grand Canyon|echo|layers|Arizona", "Mount Everest|oxygen|climbers|summit", "Niagara Falls|raincoat|mist|border", "Dubai|skyscraper|desert|luxury",
    "Rome|roads|ancient|pizza", "Hawaii|honeymoon|paradise|surfboard", "Antarctica|expedition|blizzard|penguins", "Taj Mahal|marble|love|India", "Stonehenge|pillars|mystery|circle"
  ] },
  { id: "jobs", name: "Jobs", words: [
    "Firefighter|siren|helmet|ladder", "Dentist|nervous|drill|appointment", "Pilot|uniform|runway|jet lag", "Chef|tasting|knives|kitchen", "Teacher|patience|quiz|whiteboard",
    "Lifeguard|whistle|tower|red", "Detective|notebook|footprints|evidence", "Astronaut|floating|helmet|rocket", "Plumber|toolbox|drip|leak", "Barista|the usual|steam|tip jar",
    "Lawyer|suit|court|argue", "Farmer|harvest|tractor|rooster", "Surgeon|steady|mask|gloves", "Photographer|smile|lens|wedding", "Mechanic|overalls|garage|grease",
    "Librarian|glasses|whisper|shelves", "DJ|crowd|dance floor|requests", "Magician|cards|volunteer|secret", "Journalist|deadline|headline|interview", "Waiter|tray|tip|menu"
  ] },
  { id: "sports", name: "Sports & Games", words: [
    "Soccer|tackle|stadium|chanting", "Basketball|jersey|sneakers|buzzer", "Tennis|serve|headband|umpire", "Golf|club|cart|polo shirt", "Swimming|lanes|towel|breath",
    "Boxing|bell|gloves|rounds", "Baseball|strike|glove|catch", "Surfing|balance|wetsuit|waves", "Skiing|goggles|lift|chalet", "Bowling|shoes|date night|lane",
    "Ice Hockey|Canada|skates|teeth", "Volleyball|net|sand|spike", "Chess|castle|queen|thinking", "Poker|expression|stakes|dealer", "Darts|pub|aim|board",
    "Marathon|blisters|training|medal", "Karate|barefoot|kick|discipline", "Archery|bullseye|aim|string", "Gymnastics|chalk|flexible|beam", "Fencing|mask|sword|white"
  ] },
  { id: "hobbies", name: "Hobbies", words: [
    "Knitting|grandma|scarf|needles", "Fishing|lake|patience|boat", "Gardening|backyard|gloves|seeds", "Painting|strokes|canvas|easel", "Yoga|sunrise|breathing|mat",
    "Karaoke|bar|courage|lyrics", "Baking|timer|oven|flour", "Hiking|boots|trail|views", "Dancing|partner|rhythm|wedding", "Video Games|pause|controller|lives",
    "Birdwatching|whisper|camouflage|early morning", "Pottery|handmade|clay|wheel", "Skydiving|scream|nerves|plane", "Scuba Diving|flippers|coral|wetsuit", "Jigsaw Puzzle|rainy day|missing|thousand",
    "Thrifting|vintage|bargain|secondhand", "Origami|delicate|paper|squares", "Rock Climbing|grip|chalk|harness", "Stargazing|looking up|rooftop|countryside", "Roller Skating|disco|wheels|knee pads"
  ] },
  { id: "brands", name: "Brands", words: [
    "Nike|check|swoosh|sneakers", "Apple|bite|expensive|charger", "McDonald's|golden|fries|clown", "Starbucks|sizes|morning|cup", "IKEA|meatballs|instructions|Sweden",
    "Netflix|password|subtitles|couch", "Lego|pieces|click|childhood", "Coca-Cola|fizz|red|polar bear", "Amazon|tracking|cardboard|returns", "Disney|magic|princess|castle",
    "Tesla|charging|electric|quiet", "Google|curious|answers|argument", "Spotify|shuffle|playlist|green", "TikTok|screen time|viral|teenagers", "Uber|rating|ride|surge",
    "Red Bull|awake|extreme sports|can", "Adidas|stripes|tracksuit|Germany", "Rolex|crown|gold|luxury", "Ferrari|engine|pit stop|millionaire", "Crocs|socks|slippers|holes"
  ] },
  { id: "tech", name: "Tech & Internet", words: [
    "Wi-Fi|lag|signal|buffering", "Emoji|texting|faces|reaction", "Selfie|angle|filter|arm", "Hashtag|caption|topic|symbol", "Podcast|episodes|commute|hosts",
    "Drone|footage|hover|buzzing", "Robot|factory|beep|metal", "Bluetooth|pairing|wireless|speaker", "Screenshot|proof|gallery|evidence", "Meme|viral|funny|template",
    "Phone Charger|tangled|bedside|outlet", "Laptop|hinge|keyboard|battery", "Virtual Reality|headset|another world|goggles", "Email|subject|unread|signature", "QR Code|menu|scan|square",
    "Smartwatch|steps|wrist|notifications", "Autocorrect|spelling|keyboard|apology", "Group Chat|muted|notifications|family", "Printer|jam|ink|office", "Chatbot|assistant|essay|customer service"
  ] },
  { id: "nature", name: "Nature & Weather", words: [
    "Volcano|smoke|temper|Hawaii", "Rainbow|seven|colors|storm", "Thunderstorm|blackout|flash|rumble", "Desert|heat|thirsty|horizon", "Waterfall|shower|cliff|hike",
    "Snow|melt|footprints|silent", "Moon|glow|howl|rocket", "Sun|freckles|sunscreen|morning", "Tornado|spin|siren|Kansas", "Ocean|deep|salty|blue",
    "Forest|trail|shade|fairy tale", "Earthquake|fault|shaking|crack", "Fog|headlights|grey|morning", "Iceberg|polar bear|floating|hidden", "Cave|damp|echo|hideout",
    "Island|coconut|ferry|paradise", "River|canoe|winding|bridge", "Mountain|goat|peak|snow", "Sunset|postcard|evening|orange", "Wind|kite|invisible|direction"
  ] },
  { id: "music", name: "Music", words: [
    "Guitar|lessons|campfire|strap", "Piano|pedals|keys|recital", "Drums|tapping|heartbeat|sticks", "Violin|strings|bow|orchestra", "Jazz|solo|lounge|brass",
    "Hip-Hop|graffiti|beat|baggy", "Opera|gown|dramatic|velvet", "Concert|wristband|tickets|front row", "Saxophone|smooth|brass|jazz", "Choir|angels|rehearsal|robes",
    "Vinyl Record|crackle|retro|turntable", "K-Pop|choreography|dyed hair|members", "Country Music|Texas|heartbreak|boots", "Playlist|mood|shuffle|road trip", "Harmonica|blues|pocket|cowboy",
    "Ukulele|tropical|beginner|strum", "Musical|audition|curtain|costumes", "Lullaby|yawn|crib|soft", "Bagpipes|lungs|parade|Scotland", "Microphone|speech|announcement|podium"
  ] },
  { id: "events", name: "Holidays & Events", words: [
    "Christmas|list|sweater|pine", "Halloween|doorbell|costume|candy", "Wedding|cake|aisle|tears", "Birthday|wish|candles|older", "New Year's Eve|kiss|countdown|glitter",
    "Valentine's Day|crush|reservation|teddy bear", "Easter|hunt|bunny|spring", "Thanksgiving|relatives|autumn|long table", "Graduation|stage|cap|diploma", "Baby Shower|gifts|due date|cupcakes",
    "Prom|photos|teenagers|corsage", "Road Trip|snacks|backseat|map", "Sleepover|pajamas|pillows|midnight", "Picnic|frisbee|grass|sandwiches", "Job Interview|tie|nervous|resume",
    "First Date|butterflies|nervous|restaurant", "Surprise Party|lights off|secret|planning", "Fireworks|rooftop|crowd|bang", "Olympics|rings|medal|torch", "Super Bowl|stadium|halftime|commercials"
  ] },
];

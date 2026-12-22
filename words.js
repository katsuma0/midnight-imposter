// The word list. Each entry is "Word|hint|hint|hint": three hints, one picked at random each round.
// The hint is the only thing the imposter sees (when hints are on): a loose association that
// helps them bluff a clue without giving the word away (Penguin -> tuxedo, Carbonara -> eggs).
// To add a word, add another "Word|hint|hint|hint" string. To add a category, copy a block and give it a
// new id (app.js has a small picture for each id; an unknown id gets a plain dot).
const CATEGORIES = [
  { id: "food", name: "Food", words: [
    "Carbonara|eggs|pepper|creamy", "Sushi|expensive|chef|fresh", "Pizza|leftovers|box|crust", "Tacos|messy|folded|crunchy", "Ramen|student|cheap|midnight",
    "Burger|stack|napkins|sesame", "Pancakes|weekend|tower|flat", "Lasagna|oven|family|heavy", "Curry|yellow|takeaway|sweat", "Dumplings|pinch|soft|steam",
    "Guacamole|ripe|party|green", "Croissant|morning|crumbs|cafe", "Burrito|foil|lunch|wrapped", "Steak|Sunday|sizzle|bloody", "Fondue|melted|sharing|winter",
    "Omelette|breakfast|fold|pan", "Caesar Salad|garlic|dressing|healthy", "Mac and Cheese|orange|kids|baked", "Hot Dog|summer|stand|stadium", "Waffles|grid|crispy|syrup"
  ] },
  { id: "snacks", name: "Snacks & Drinks", words: [
    "Popcorn|salty|bucket|fluffy", "Coffee|dark|ritual|queue", "Bubble Tea|straw|chewy|sweet", "Champagne|celebration|expensive|pop", "Donut|frosting|ring|dozen",
    "Ice Cream|summer|drip|toppings", "Chocolate|gift|wrapper|melt", "Pretzel|dough|knot|Germany", "Milkshake|diner|cold|vanilla", "Lemonade|yellow|ice|homemade",
    "Cotton Candy|cloud|fair|sticky", "Nachos|cheesy|triangle|sharing", "Cheesecake|New York|crust|rich", "Energy Drink|can|exam|gamer", "Marshmallow|squishy|white|campfire",
    "Wine|fancy|aged|cork", "Cookie|oven|chips|warm", "Honey|sore throat|spoon|golden", "Potato Chips|dip|greasy|bag", "Tea|leaves|cup|British"
  ] },
  { id: "animals", name: "Animals", words: [
    "Penguin|tuxedo|ice|slide", "Giraffe|spots|safari|patient", "Elephant|wrinkles|ears|circus", "Octopus|squishy|clever|ink", "Kangaroo|baby|jump|boxing",
    "Owl|forest|night shift|branch", "Dolphin|splash|smile|squeak", "Flamingo|lake|balance|lawn", "Sloth|hanging|tree|jungle", "Bee|flowers|fuzzy|garden",
    "Zebra|herd|barcode|savanna", "Shark|deep|movie|teeth", "Camel|ride|oasis|thirsty", "Peacock|confident|colorful|fan", "Bat|wings|echo|night",
    "Chameleon|slow|eyes|mood", "Wolf|villain|grey|pack", "Parrot|cage|loud|copy", "Hedgehog|hibernate|ball|cute", "Lion|lazy|golden|cub"
  ] },
  { id: "objects", name: "Everyday Objects", words: [
    "Umbrella|puddles|forecast|London", "Mirror|outfit|makeup|bathroom", "Toothbrush|minty|two minutes|bedtime", "Candle|spa|blackout|birthday", "Scissors|blades|haircut|crafts",
    "Backpack|school|heavy|zip", "Pillow|fluffy|fight|case", "Key|jingle|lost|door", "Wallet|cash|pocket|cards", "Sunglasses|summer|celebrity|beach",
    "Ladder|superstition|painter|tall", "Clock|wall|round|numbers", "Remote|couch|buttons|batteries", "Blanket|fort|winter|wool", "Stapler|office|paper|click",
    "Balloon|float|string|pop", "Fridge|groceries|hum|midnight", "Headphones|bass|commute|quiet", "Lightbulb|ceiling|idea|glass", "Zipper|stuck|jacket|teeth"
  ] },
  { id: "places", name: "Places", words: [
    "Airport|trolley|queue|announcements", "Library|card|studying|whisper", "Casino|chips|lights|carpet", "Hospital|waiting|visitors|gown", "Gym|mirrors|headphones|January",
    "Zoo|keeper|school|field trip", "Cinema|sold out|back row|dark", "Beach|salty|umbrella|summer", "Museum|quiet|old|bones", "Gas Station|snacks|smell|highway",
    "Hotel|breakfast|suitcase|balcony", "Farm|muddy|early|fresh", "Aquarium|gift shop|glass|blue", "Bakery|warm|flour|bread", "Laundromat|coins|folding|spin",
    "Prison|guard|bars|uniform", "Campsite|mosquitoes|tent|stars", "Nightclub|loud|sticky floor|bouncer", "Supermarket|discount|receipt|list", "Playground|dizzy|sand|scraped knee"
  ] },
  { id: "world", name: "Cities & Landmarks", words: [
    "Paris|river|art|bread", "Eiffel Tower|stairs|postcard|metal", "Pyramids|camel|blocks|sand", "Great Wall of China|long|bricks|visible", "Statue of Liberty|harbor|torch|green",
    "Tokyo|crowded|trains|bright", "New York|honking|yellow|busy", "London|bridge|royal|red", "Venice|sinking|masks|romance", "Las Vegas|jackpot|desert|wedding",
    "Hollywood|director|red carpet|audition", "Grand Canyon|layers|deep|view", "Mount Everest|oxygen|snow|flag", "Niagara Falls|raincoat|mist|border", "Dubai|luxury|gold|heat",
    "Rome|pizza|roads|ancient", "Hawaii|flowers|garland|paradise", "Antarctica|expedition|blizzard|research", "Taj Mahal|marble|love|white", "Stonehenge|pillars|mystery|circle"
  ] },
  { id: "jobs", name: "Jobs", words: [
    "Firefighter|siren|helmet|calendar", "Dentist|mint|white|nervous", "Pilot|uniform|runway|jet lag", "Chef|yelling|hat|tasting", "Teacher|summer|apple|patience",
    "Lifeguard|whistle|tower|tan", "Detective|notebook|coat|evidence", "Astronaut|floating|training|suit", "Plumber|van|emergency|toolbox", "Barista|the usual|steam|names",
    "Lawyer|court|expensive|talking", "Farmer|rooster|boots|early", "Surgeon|mask|gloves|hands", "Photographer|wedding|flash|smile", "Mechanic|overalls|engine|garage",
    "Librarian|glasses|whisper|shelves", "DJ|crowd|booth|late", "Magician|volunteer|secret|cape", "Journalist|deadline|interview|headline", "Waiter|menu|apron|tray"
  ] },
  { id: "sports", name: "Sports & Games", words: [
    "Soccer|tackle|stadium|chanting", "Basketball|sneakers|tall|court", "Tennis|grunt|white|grass", "Golf|quiet|green|club", "Swimming|towel|breath|lanes",
    "Boxing|bell|gloves|ring", "Baseball|summer|strike|glove", "Surfing|balance|tan|waves", "Skiing|lift|snow|goggles", "Bowling|date night|socks|rental",
    "Ice Hockey|Canada|teeth|cold", "Volleyball|net|sand|beach", "Chess|clock|black and white|patience", "Poker|expression|dealer|stakes", "Darts|pub|board|throw",
    "Marathon|blisters|medal|water", "Karate|barefoot|bow|kick", "Archery|string|steady|bullseye", "Gymnastics|chalk|flip|flexible", "Fencing|mask|sword|duel"
  ] },
  { id: "hobbies", name: "Hobbies", words: [
    "Knitting|scarf|cozy|wool", "Fishing|early|lake|waiting", "Gardening|backyard|gloves|seeds", "Painting|brush|gallery|frame", "Yoga|sunrise|morning|breathing",
    "Karaoke|bar|courage|screen", "Baking|timer|apron|flour", "Hiking|views|boots|backpack", "Dancing|wedding|music|rhythm", "Video Games|couch|pause|lives",
    "Birdwatching|whisper|camouflage|early morning", "Pottery|wheel|messy|handmade", "Skydiving|scream|nerves|plane", "Scuba Diving|coral|tank|bubbles", "Jigsaw Puzzle|rainy day|missing|corners",
    "Thrifting|vintage|bargain|secondhand", "Origami|paper|squares|delicate", "Rock Climbing|chalk|wall|rope", "Stargazing|looking up|rooftop|countryside", "Roller Skating|disco|wheels|rink"
  ] },
  { id: "brands", name: "Brands", words: [
    "Nike|check|athletes|running", "Apple|bite|expensive|charger", "McDonald's|golden|clown|happy", "Starbucks|sizes|morning|cup", "IKEA|flat|maze|meatballs",
    "Netflix|password|red|subtitles", "Lego|click|childhood|barefoot", "Coca-Cola|secret|fizz|polar bear", "Amazon|tracking|doorstep|boxes", "Disney|mouse|songs|magic",
    "Tesla|charging|quiet|billionaire", "Google|curious|argument|colors", "Spotify|green|ads|wrapped", "TikTok|teenagers|dance|screen time", "Uber|late night|rating|ride",
    "Red Bull|awake|can|wings", "Adidas|stripes|Germany|sneakers", "Rolex|crown|gold|luxury", "Ferrari|engine|pit stop|millionaire", "Crocs|socks|slippers|holes"
  ] },
  { id: "tech", name: "Tech & Internet", words: [
    "Wi-Fi|bars|buffering|password", "Emoji|texting|reaction|yellow", "Selfie|angle|filter|arm", "Hashtag|caption|topic|symbol", "Podcast|commute|weekly|episodes",
    "Drone|footage|buzzing|sky", "Robot|factory|beep|future", "Bluetooth|speaker|blue|connect", "Screenshot|proof|gallery|evidence", "Meme|share|template|viral",
    "Phone Charger|tangled|bedside|borrow", "Laptop|keyboard|battery|lap", "Virtual Reality|headset|another world|goggles", "Email|signature|work|forward", "QR Code|menu|scan|square",
    "Smartwatch|steps|notifications|heartbeat", "Autocorrect|spelling|apology|ducking", "Group Chat|muted|family|plans", "Printer|jam|office|slow", "Chatbot|assistant|essay|customer service"
  ] },
  { id: "nature", name: "Nature & Weather", words: [
    "Volcano|smoke|temper|Hawaii", "Rainbow|storm|gold|seven", "Thunderstorm|flash|loud|dogs", "Desert|horizon|heat|sand", "Waterfall|shower|cliff|hike",
    "Snow|melt|silent|day off", "Moon|rocket|glow|howl", "Sun|freckles|sunscreen|morning", "Tornado|spin|siren|chase", "Ocean|horizon|salty|ship",
    "Forest|trail|shade|fairy tale", "Earthquake|crack|drill|rumble", "Fog|headlights|grey|thick", "Iceberg|polar bear|floating|hidden", "Cave|damp|hideout|dark",
    "Island|palm|coconut|ferry", "River|bridge|fish|canoe", "Mountain|goat|snow|climb", "Sunset|postcard|orange|romantic", "Wind|direction|hair|kite"
  ] },
  { id: "music", name: "Music", words: [
    "Guitar|lessons|campfire|strap", "Piano|black and white|bench|pedals", "Drums|tapping|heartbeat|neighbors", "Violin|screech|chin|strings", "Jazz|solo|lounge|brass",
    "Hip-Hop|graffiti|beat|baggy", "Opera|gown|velvet|Italian", "Concert|lights|earplugs|wristband", "Saxophone|smooth|curved|jazz", "Choir|angels|rehearsal|robes",
    "Vinyl Record|crackle|spin|collection", "K-Pop|choreography|dyed hair|members", "Country Music|Texas|boots|trucks", "Playlist|mood|shuffle|road trip", "Harmonica|blues|pocket|cowboy",
    "Ukulele|tropical|beginner|tiny", "Musical|audition|curtain|costumes", "Lullaby|yawn|crib|soft", "Bagpipes|lungs|parade|loud", "Microphone|speech|announcement|podium"
  ] },
  { id: "events", name: "Holidays & Events", words: [
    "Christmas|cookies|list|family", "Halloween|doorbell|night|costume", "Wedding|cake|aisle|white", "Birthday|older|presents|wish", "New Year's Eve|glitter|midnight|party",
    "Valentine's Day|reservation|single|crush", "Easter|Sunday|basket|chocolate", "Thanksgiving|stuffed|relatives|autumn", "Graduation|stage|cap|gown", "Baby Shower|gifts|due date|cupcakes",
    "Prom|photos|dress|dance", "Road Trip|gas|playlist|snacks", "Sleepover|midnight|ghost stories|pillows", "Picnic|frisbee|grass|park", "Job Interview|tie|handshake|suit",
    "First Date|restaurant|flowers|nervous", "Surprise Party|lights off|secret|hiding", "Fireworks|rooftop|crowd|sky", "Olympics|world|ceremony|anthem", "Super Bowl|stadium|February|halftime"
  ] },
];

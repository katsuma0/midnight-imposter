// Each entry is "Word|hint". The hint is what the imposter sees (if hints are on):
// a loose association that points at the neighbourhood, never the word itself.
const CATEGORIES = [
  { id: "food", name: "Food", icon: "🍝", words: [
    "Carbonara|eggs", "Sushi|seaweed", "Pizza|slices", "Tacos|Tuesday", "Ramen|slurp", "Burger|stack",
    "Pancakes|flip", "Lasagna|layers", "Curry|simmer", "Dumplings|steam", "Guacamole|green", "Croissant|flaky",
    "Burrito|foil", "Steak|rare", "Fondue|dipping", "Omelette|folded", "Caesar Salad|emperor", "Mac and Cheese|elbows" ] },
  { id: "snacks", name: "Snacks & Drinks", icon: "🧋", words: [
    "Popcorn|theater", "Coffee|morning", "Bubble Tea|straw", "Champagne|toast", "Donut|sprinkles", "Ice Cream|melting",
    "Chocolate|Valentine", "Pretzel|twist", "Milkshake|diner", "Lemonade|stand", "Cotton Candy|carnival", "Nachos|loaded",
    "Cheesecake|New York", "Energy Drink|jitters", "Marshmallow|campfire", "Wine|cork", "Cookie|crumbs", "Honey|sticky" ] },
  { id: "animals", name: "Animals", icon: "🐧", words: [
    "Penguin|tuxedo", "Giraffe|tall", "Elephant|memory", "Octopus|eight", "Kangaroo|pocket", "Owl|wise",
    "Dolphin|playful", "Flamingo|lawn", "Sloth|hanging", "Bee|busy", "Zebra|crosswalk", "Shark|teeth",
    "Camel|Wednesday", "Peacock|showoff", "Bat|cave", "Chameleon|blend", "Wolf|pack", "Parrot|repeat",
    "Hedgehog|prickly", "Lion|pride" ] },
  { id: "objects", name: "Everyday Objects", icon: "☂️", words: [
    "Umbrella|puddles", "Mirror|vanity", "Toothbrush|dentist", "Candle|flicker", "Scissors|rock", "Backpack|school",
    "Pillow|fluffy", "Key|jingle", "Wallet|fold", "Sunglasses|squint", "Ladder|superstition", "Clock|hands",
    "Remote|couch", "Blanket|cozy", "Stapler|office", "Balloon|pop", "Fridge|magnets", "Headphones|commute",
    "Lightbulb|idea", "Zipper|stuck" ] },
  { id: "places", name: "Places", icon: "🎰", words: [
    "Airport|delayed", "Library|whisper", "Casino|luck", "Hospital|beeping", "Gym|sweat", "Zoo|field trip",
    "Cinema|previews", "Beach|sunburn", "Museum|tour", "Gas Station|road trip", "Hotel|checkout", "Farm|muddy",
    "Aquarium|tank", "Bakery|flour", "Laundromat|quarters", "Prison|bars", "Campsite|mosquitoes", "Nightclub|stamp",
    "Supermarket|cart", "Playground|recess" ] },
  { id: "world", name: "Cities & Landmarks", icon: "🗼", words: [
    "Paris|romance", "Eiffel Tower|iron", "Pyramids|sand", "Great Wall of China|long", "Statue of Liberty|gift", "Tokyo|neon",
    "New York|taxi", "London|queue", "Venice|sinking", "Las Vegas|jackpot", "Hollywood|stars", "Grand Canyon|echo",
    "Mount Everest|oxygen", "Niagara Falls|barrel", "Dubai|skyscraper", "Rome|roads", "Hawaii|volcano", "Antarctica|research",
    "Taj Mahal|marble", "Stonehenge|circle" ] },
  { id: "jobs", name: "Jobs", icon: "🧑‍🚒", words: [
    "Firefighter|pole", "Dentist|floss", "Pilot|captain", "Chef|tasting", "Teacher|grades", "Lifeguard|whistle",
    "Detective|clues", "Astronaut|floating", "Plumber|wrench", "Barista|apron", "Lawyer|suit", "Farmer|sunrise",
    "Surgeon|steady", "Photographer|smile", "Mechanic|grease", "Librarian|overdue", "DJ|booth", "Magician|sleeve",
    "Journalist|deadline", "Waiter|tray" ] },
  { id: "sports", name: "Sports & Games", icon: "🎾", words: [
    "Soccer|cleats", "Basketball|rebound", "Tennis|love", "Golf|birdie", "Swimming|chlorine", "Boxing|bell",
    "Baseball|diamond", "Surfing|wax", "Skiing|goggles", "Bowling|rental", "Ice Hockey|Canada", "Volleyball|net",
    "Chess|sacrifice", "Poker|face", "Darts|pub", "Marathon|wall", "Karate|belt", "Archery|apple",
    "Gymnastics|chalk", "Fencing|mask" ] },
  { id: "hobbies", name: "Hobbies", icon: "🧶", words: [
    "Knitting|grandma", "Fishing|patience", "Gardening|weeds", "Painting|strokes", "Yoga|stretch", "Karaoke|off-key",
    "Baking|timer", "Hiking|blisters", "Dancing|partner", "Video Games|levels", "Birdwatching|binoculars", "Pottery|spinning",
    "Skydiving|waiver", "Scuba Diving|bubbles", "Jigsaw Puzzle|corner", "Thrifting|vintage", "Origami|crane", "Rock Climbing|grip",
    "Stargazing|wishes", "Roller Skating|disco" ] },
  { id: "screen", name: "Movies & TV", icon: "🎬", words: [
    "Titanic|door", "Jaws|boat", "Star Wars|father", "The Lion King|circle", "Frozen|sisters", "Jurassic Park|fences",
    "Shrek|swamp", "Finding Nemo|lost", "The Matrix|pill", "Toy Story|bedroom", "Avatar|blue", "Home Alone|traps",
    "Friends|apartment", "The Office|paper", "Game of Thrones|winter", "Stranger Things|lights", "Squid Game|marbles", "Breaking Bad|chemistry",
    "Forrest Gump|bench", "Back to the Future|lightning" ] },
  { id: "characters", name: "Fictional Characters", icon: "🦸", words: [
    "Harry Potter|scar", "Batman|butler", "Spider-Man|neighborhood", "Mario|mustache", "Pikachu|cheeks", "Sherlock Holmes|violin",
    "Darth Vader|breathing", "Cinderella|pumpkin", "SpongeBob|square", "Mickey Mouse|gloves", "Superman|glasses", "James Bond|shaken",
    "Winnie the Pooh|bother", "Yoda|backwards", "Homer Simpson|bald", "The Joker|cards", "Scooby-Doo|van", "Pinocchio|strings",
    "Dracula|garlic", "Peter Pan|shadow" ] },
  { id: "celebs", name: "Famous People", icon: "🌟", words: [
    "Taylor Swift|cats", "Beyoncé|queen", "Lionel Messi|left foot", "Cristiano Ronaldo|Portugal", "Elon Musk|tweets", "Albert Einstein|tongue",
    "Michael Jackson|glove", "Oprah|book club", "Gordon Ramsay|raw", "Kim Kardashian|famous", "LeBron James|headband", "The Rock|eyebrow",
    "Shakespeare|skull", "Leonardo DiCaprio|yacht", "Cleopatra|Nile", "Marilyn Monroe|blonde", "Elvis Presley|hips", "Napoleon|island",
    "Usain Bolt|pose", "Bob Ross|trees" ] },
  { id: "brands", name: "Brands", icon: "🏷️", words: [
    "Nike|check", "Apple|bite", "McDonald's|golden", "Starbucks|names", "IKEA|meatballs", "Netflix|binge",
    "Lego|barefoot", "Coca-Cola|fizz", "Amazon|doorstep", "Disney|castle", "Tesla|charging", "Google|lucky",
    "Spotify|shuffle", "TikTok|dances", "Uber|rating", "Red Bull|wings", "Adidas|stripes", "Rolex|crown",
    "Ferrari|horse", "Crocs|holes" ] },
  { id: "tech", name: "Tech & Internet", icon: "📱", words: [
    "Wi-Fi|password", "Emoji|yellow", "Selfie|angle", "Hashtag|trending", "Podcast|episodes", "Drone|delivery",
    "Robot|vacuum", "Bluetooth|pairing", "Screenshot|receipts", "Meme|viral", "Phone Charger|borrow", "Laptop|hinge",
    "Virtual Reality|dizzy", "Email|attachment", "QR Code|menu", "Smartwatch|steps", "Autocorrect|ducking", "Group Chat|muted",
    "Printer|jam", "Chatbot|prompt" ] },
  { id: "nature", name: "Nature & Weather", icon: "🌋", words: [
    "Volcano|ash", "Rainbow|seven", "Thunderstorm|counting", "Desert|mirage", "Waterfall|roar", "Snow|shovel",
    "Moon|cheese", "Sun|freckles", "Tornado|Kansas", "Ocean|deep", "Forest|moss", "Earthquake|fault",
    "Fog|headlights", "Iceberg|tip", "Cave|drip", "Island|stranded", "River|bank", "Mountain|goat",
    "Sunset|postcard", "Wind|kite" ] },
  { id: "music", name: "Music", icon: "🎸", words: [
    "Guitar|pick", "Piano|pedals", "Drums|neighbors", "Violin|chin", "Jazz|improvise", "Hip-Hop|rhyme",
    "Opera|glass", "Concert|earplugs", "Saxophone|smooth", "Choir|harmony", "Vinyl Record|crackle", "K-Pop|idols",
    "Country Music|truck", "Playlist|mood", "Harmonica|blues", "Ukulele|tiny", "Musical|jazz hands", "Lullaby|yawn",
    "Bagpipes|kilt", "Microphone|drop" ] },
  { id: "events", name: "Holidays & Events", icon: "🎉", words: [
    "Christmas|wrapping", "Halloween|doorbell", "Wedding|speech", "Birthday|wish", "New Year's Eve|confetti", "Valentine's Day|arrow",
    "Easter|hunt", "Thanksgiving|leftovers", "Graduation|stage", "Baby Shower|stork", "Prom|limo", "Road Trip|detour",
    "Sleepover|whispering", "Picnic|ants", "Job Interview|tie", "First Date|butterflies", "Surprise Party|hiding", "Fireworks|finale",
    "Olympics|rings", "Super Bowl|commercials" ] },
  { id: "transport", name: "Travel & Transport", icon: "🚁", words: [
    "Train|platform", "Submarine|yellow", "Helicopter|rescue", "Bicycle|balance", "Taxi|meter", "Hot Air Balloon|drifting",
    "Cruise Ship|buffet", "Scooter|ankle", "Rocket|countdown", "Bus|back seat", "Motorcycle|helmet", "Sailboat|knots",
    "Ambulance|urgent", "Tractor|field", "Limousine|stretch", "Canoe|paddle", "Subway|turnstile", "Elevator|awkward",
    "Airplane|legroom", "Sled|hill" ] },
];

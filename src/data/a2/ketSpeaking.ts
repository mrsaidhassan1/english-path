// The A2 Key-style Speaking Exams: three per unit, at Lessons 1, 3 and 5, each on its own lesson's topic.
// 20 exams come from EFL Instructor Agent/build/ket_speaking/export_app.py (moved to their topic's lesson);
// 22 were written for the app (Units 7-14) with emoji picture cards (public/a2/speaking/u*-d*.svg).
// Lessons 2 and 4 keep their Speaking Part 1 / Part 2.
export interface KetSpeakingExam { title: string; theme: string; picture: string; pics?: string[]; warm: string[]; say: string[] }

export const KET_SPEAKING: Record<string, KetSpeakingExam> = {
  "a2-u1-d1": {
    "title": "Meet My Family",
    "theme": "family activities",
    "picture": "a2/speaking/w3-l1.png",
    "warm": [
      "How many brothers have you got?",
      "Where are your grandparents from?",
      "Who do you look like in your family?",
      "What is your father’s job?",
      "What do you do with your family at the weekend?"
    ],
    "say": [
      "I’m from Saudi Arabia. My father is Saudi.",
      "I have got two brothers and a sister.",
      "My uncle and my cousins live in Jeddah.",
      "We often have dinner together."
    ]
  },
  "a2-u1-d3": {
    "title": "What Do They Do?",
    "theme": "jobs",
    "picture": "a2/speaking/w9-l2.png",
    "warm": [
      "What does your uncle do?",
      "What do doctors do?",
      "Where does a teacher work?",
      "Do you like working with people?",
      "What job do you want when you finish college?"
    ],
    "say": [
      "He is a teacher. He teaches students.",
      "He works in a hospital.",
      "He fixes cars / cooks food.",
      "I’d like to be a ______."
    ]
  },
  "a2-u1-d5": {
    "title": "Applying for a Job",
    "theme": "things people do to get a job",
    "picture": "a2/speaking/w9-l3.png",
    "warm": [
      "Do you want to work in a big company?",
      "What can you do well?",
      "Can you use a computer?",
      "What time can you start work?",
      "Who can help you find a job?"
    ],
    "say": [
      "I’d like to apply for this job.",
      "I’m good at using computers.",
      "I can speak English and Arabic.",
      "I can start next month."
    ]
  },
  "a2-u2-d1": {
    "title": "My Home",
    "theme": "rooms and places in a home",
    "picture": "a2/speaking/w13-l1.png",
    "warm": [
      "How many rooms are there in your home?",
      "Is there a garden at your home?",
      "What is upstairs in your home?",
      "Who cooks at your home?",
      "Which job do you do at home?"
    ],
    "say": [
      "There is a big living room.",
      "There are four bedrooms upstairs.",
      "My favourite room is the kitchen.",
      "I help my mother at home."
    ]
  },
  "a2-u2-d3": {
    "title": "My Favourite Breakfast",
    "theme": "breakfasts",
    "picture": "a2/speaking/w1-l1.png",
    "warm": [
      "Do you like eggs?",
      "How many pieces of bread do you eat?",
      "Do you eat fruit in the morning?",
      "Is breakfast important?",
      "Who makes breakfast in your family?"
    ],
    "say": [
      "I usually have some bread and an egg.",
      "I don’t eat much in the morning.",
      "I drink a glass of milk.",
      "Breakfast is good for you."
    ]
  },
  "a2-u2-d5": {
    "title": "My Classroom",
    "theme": "things in a classroom",
    "picture": "a2/speaking/w3-l3.png",
    "warm": [
      "Is your classroom big?",
      "What must you bring to class?",
      "What mustn’t you do in class?",
      "Do you like your desk?",
      "What does your teacher use?"
    ],
    "say": [
      "We must arrive on time.",
      "We mustn’t use phones in class.",
      "There is some equipment on the desk.",
      "I sit next to my friend."
    ]
  },
  "a2-u3-d1": {
    "title": "My Favourite Teacher",
    "theme": "ways of learning",
    "picture": "a2/speaking/w7-l1.png",
    "warm": [
      "Did you like school?",
      "Which teacher was strict?",
      "What did your teacher say to you last week?",
      "Do you do your homework?",
      "Can a good teacher change your life?"
    ],
    "say": [
      "He taught me English.",
      "He suggested reading every day.",
      "He was very kind to me.",
      "I learnt a lot from him."
    ]
  },
  "a2-u3-d3": {
    "title": "My Best Friend",
    "theme": "things friends do together",
    "picture": "a2/speaking/w1-l3.png",
    "warm": [
      "Who is your best friend?",
      "What do you and your friend argue about?",
      "Does your friend make you laugh?",
      "Does your friend keep promises?",
      "What do you tell jokes about?"
    ],
    "say": [
      "We often play football together.",
      "He makes me laugh.",
      "He promised to help me.",
      "We sometimes argue about football."
    ]
  },
  "a2-u3-d5": {
    "title": "My Likes",
    "theme": "things people like",
    "picture": "a2/speaking/w5-l2.png",
    "warm": [
      "Which restaurant do you recommend?",
      "What do you like especially about it?",
      "Do you like all kinds of sport?",
      "What book do you recommend?",
      "Which film do you like most?"
    ],
    "say": [
      "I like football, especially at night.",
      "Although it is expensive, I like it.",
      "I recommend trying the fish.",
      "I think it’s a great place."
    ]
  },
  "a2-u4-d1": {
    "title": "My Favourite Snacks",
    "theme": "snacks",
    "picture": "a2/speaking/w6-l1.png",
    "warm": [
      "Do you take snacks to college?",
      "What do you eat instead of chips?",
      "What should you avoid eating at night?",
      "How much chocolate do you eat?",
      "Do you make your own snacks?"
    ],
    "say": [
      "I eat fruit instead of chips.",
      "I try to avoid eating late.",
      "I like a bit of honey on my yoghurt.",
      "I buy a bar of chocolate on Fridays."
    ]
  },
  "a2-u4-d3": {
    "title": "My Hobby",
    "theme": "hobbies",
    "picture": "a2/speaking/w1-l2.png",
    "warm": [
      "What is your hobby? How often do you do it?",
      "Is your hobby cheap or expensive?",
      "Who do you do it with?",
      "Do you prefer hobbies inside or outside? Why?",
      "Would you like to try a new hobby?"
    ],
    "say": [
      "I’m keen on fishing.",
      "I go fishing / go camping / go cycling.",
      "I go every Friday / twice a month.",
      "I go with my cousins and my friends."
    ]
  },
  "a2-u4-d5": {
    "title": "My Favourite Football Team",
    "theme": "sports",
    "picture": "a2/speaking/w10-l1.png",
    "warm": [
      "Did your team win the last match?",
      "How often does your team train?",
      "Which team did your team beat?",
      "Who is your favourite player?",
      "Do you play football at college?"
    ],
    "say": [
      "My team beat their rivals last week.",
      "They won the match 2–1.",
      "The players train for two hours a day.",
      "My favourite player scored two goals."
    ]
  },
  "a2-u5-d1": {
    "title": "My Favourite Movie",
    "theme": "kinds of films",
    "picture": "a2/speaking/w6-l2.png",
    "warm": [
      "Do you like watching films?",
      "What is your favourite kind of film?",
      "Do you like scary films? Why (not)?",
      "Who do you watch films with?",
      "How do you feel after a funny film?"
    ],
    "say": [
      "The film is exciting. I was excited.",
      "It’s a review of a new film.",
      "I felt scared, because it was scary.",
      "I’m interested in action films."
    ]
  },
  "a2-u5-d3": {
    "title": "My Favourite Car",
    "theme": "vehicles",
    "picture": "a2/speaking/w7-l2.png",
    "warm": [
      "Can you drive?",
      "Do you ride a motorcycle?",
      "Do you travel by car or by bus?",
      "Is an electric vehicle good for the city?",
      "Which car do you like most?"
    ],
    "say": [
      "I go to college by car.",
      "My brother drives a big car.",
      "He rides a motorcycle.",
      "I’d like an electric vehicle."
    ]
  },
  "a2-u5-d5": {
    "title": "My Favourite Season",
    "theme": "seasons",
    "picture": "a2/speaking/w10-l2.png",
    "warm": [
      "How many seasons are there in a year?",
      "What is the weather like in your city in winter?",
      "Is it hotter in summer or in autumn?",
      "What do you wear in winter?",
      "What do you like doing in summer?"
    ],
    "say": [
      "In winter the weather is cool.",
      "On average it is 20 degrees.",
      "The temperature rises in summer.",
      "It falls at night."
    ]
  },
  "a2-u6-d1": {
    "title": "At the Shops",
    "theme": "places to shop",
    "picture": "a2/speaking/w9-l1.png",
    "warm": [
      "Do you spend a lot of money?",
      "Do you save money every month?",
      "Do you borrow money from friends?",
      "Do you wait for a sale?",
      "What did you buy last week?"
    ],
    "say": [
      "I spend too much money on clothes.",
      "I try to save money every month.",
      "I never borrow money from my friends.",
      "Things are cheaper on sale."
    ]
  },
  "a2-u6-d3": {
    "title": "An Invitation",
    "theme": "celebrations",
    "picture": "a2/speaking/w12-l1.png",
    "warm": [
      "Who invited you last time?",
      "Do you invite friends to dinner?",
      "Do you offer to help at a party?",
      "Do you take a present to a party?",
      "Which celebration do you like best?"
    ],
    "say": [
      "He invited me to his birthday party.",
      "I accepted the invitation.",
      "I offered to help in the kitchen.",
      "I had to refuse, because I was busy."
    ]
  },
  "a2-u6-d5": {
    "title": "A Place I Visited",
    "theme": "places to visit",
    "picture": "a2/speaking/w8-l2.png",
    "warm": [
      "Where did you go on your last trip?",
      "Did you take photos?",
      "What was the view like?",
      "Who did you go with?",
      "Would you go back there?"
    ],
    "say": [
      "We visited the old fort.",
      "There was a view of the mountains.",
      "The fort was built in 1800.",
      "We took a lot of photos."
    ]
  },
  "a2-u7-d1": {
    "title": "Countries and the World",
    "theme": "famous places in the world",
    "picture": "a2/speaking/w8-l3.png",
    "warm": [
      "Have you ever been abroad?",
      "What is the largest city in your country?",
      "Which country is on the coast?",
      "What is the longest river in the world?",
      "Where is your favourite place in the world?"
    ],
    "say": [
      "I have never been abroad.",
      "Riyadh is the largest city in Saudi Arabia.",
      "Jeddah is on the coast.",
      "Japan is the most interesting country."
    ]
  },
  "a2-u7-d3": {
    "title": "Review: People and Study",
    "theme": "places to study",
    "picture": "a2/speaking/w2-l1.png",
    "warm": [
      "What did you use to do when you were a child?",
      "Who helps you to study?",
      "Where do you study at home?",
      "How long do you study every day?",
      "What helps you to learn English?"
    ],
    "say": [
      "I used to play football every day.",
      "My brother helps me study.",
      "He promised to help me.",
      "I study for two hours."
    ]
  },
  "a2-u7-d5": {
    "title": "Money and Places",
    "theme": "ways to spend a free day",
    "picture": "a2/speaking/u7-d5.svg",
    "pics": [
      "shopping",
      "a restaurant",
      "a museum",
      "a park with a view",
      "an event"
    ],
    "warm": [
      "How do you usually spend your money?",
      "Have you ever borrowed money from a friend?",
      "What place in your city has a great view?",
      "Did you attend an event last month?",
      "Would you like to earn money while you study?"
    ],
    "say": [
      "I usually spend my money on food and clothes.",
      "I borrowed some money from my brother.",
      "Fortunately, I found a good guide.",
      "The view from the tower is amazing."
    ]
  },
  "a2-u8-d1": {
    "title": "Appointments and ID",
    "theme": "places where you need an appointment",
    "picture": "a2/speaking/u8-d1.svg",
    "pics": [
      "a clinic",
      "a dentist",
      "a barber",
      "a passport office",
      "a bank"
    ],
    "warm": [
      "How do you make an appointment with a doctor?",
      "Do you have a passport?",
      "What forms have you filled in this year?",
      "Where do you keep your ID card?",
      "Do you arrive early for appointments?"
    ],
    "say": [
      "I made an appointment for Monday morning.",
      "You need a photograph for the form.",
      "I showed my ID card at reception.",
      "Please write your signature here."
    ]
  },
  "a2-u8-d3": {
    "title": "Light at Night",
    "theme": "lights at night",
    "picture": "a2/speaking/u8-d3.svg",
    "pics": [
      "city lights",
      "stars in the sky",
      "a lamp",
      "a phone screen",
      "a candle"
    ],
    "warm": [
      "Can you see the stars from your home?",
      "Do you sleep with the light on or off?",
      "How can we save electricity at home?",
      "Do you use your phone late at night?",
      "Is your city very bright at night?"
    ],
    "say": [
      "We can't see the stars in the city.",
      "I switch off the lamp before I sleep.",
      "Too much light gives me a headache.",
      "We should reduce light pollution."
    ]
  },
  "a2-u8-d5": {
    "title": "Learning to Drive",
    "theme": "ways to learn a new skill",
    "picture": "a2/speaking/u8-d5.svg",
    "pics": [
      "driving lessons",
      "a teacher",
      "online videos",
      "a book",
      "help from your father"
    ],
    "warm": [
      "Can you drive?",
      "Is traffic a problem in your city?",
      "Were you nervous before your last test?",
      "Who taught you to ride a bike or drive?",
      "How do you stay calm before an exam?"
    ],
    "say": [
      "I passed my driving test last year.",
      "I was very nervous, but I stayed calm.",
      "My father taught me to drive.",
      "You need to practise a lot."
    ]
  },
  "a2-u9-d1": {
    "title": "Going Shopping",
    "theme": "places to go shopping",
    "picture": "a2/speaking/u9-d1.svg",
    "pics": [
      "a supermarket",
      "a mall",
      "a market",
      "an online shop",
      "a small corner shop"
    ],
    "warm": [
      "Where do you usually go shopping?",
      "Do you make a shopping list?",
      "Do you like waiting in a queue?",
      "What was the last bargain you found?",
      "Do you keep your receipts?"
    ],
    "say": [
      "I usually go to the supermarket on Thursday.",
      "I always make a list first.",
      "The queue at the checkout was very long.",
      "It was a bargain, only twenty riyals."
    ]
  },
  "a2-u9-d3": {
    "title": "Good at Business",
    "theme": "jobs in business",
    "picture": "a2/speaking/u9-d3.svg",
    "pics": [
      "a manager",
      "a hotel owner",
      "a tour guide",
      "a shop owner",
      "an online seller"
    ],
    "warm": [
      "Would you like to have your own business?",
      "Who is the most hard-working person you know?",
      "What makes a company successful?",
      "Is tourism important in your country?",
      "Have you ever had a good business idea?"
    ],
    "say": [
      "I would like to start my own company.",
      "My uncle is very hard-working.",
      "A good manager listens to the staff.",
      "Tourism brings many opportunities."
    ]
  },
  "a2-u9-d5": {
    "title": "Meeting Friends in the City",
    "theme": "places to meet friends",
    "picture": "a2/speaking/u9-d5.svg",
    "pics": [
      "a café",
      "a metro station",
      "a mall",
      "a square",
      "a stadium"
    ],
    "warm": [
      "Where do you meet your friends?",
      "How do you arrange to meet?",
      "Are you usually early or late?",
      "Do you use the metro or the bus?",
      "What snack do you buy when you go out?"
    ],
    "say": [
      "Let's meet at the station entrance.",
      "I'm sorry I'm late. The metro was crowded.",
      "Instead of the mall, let's go to a café.",
      "I'll buy the tickets online."
    ]
  },
  "a2-u10-d1": {
    "title": "Technology Every Day",
    "theme": "technology we use",
    "picture": "a2/speaking/u10-d1.svg",
    "pics": [
      "a smartphone",
      "a laptop",
      "a games console",
      "a robot",
      "a smart watch"
    ],
    "warm": [
      "What technology do you use every day?",
      "Do you shop online?",
      "Have you ever repaired your phone?",
      "Would you like a robot at home?",
      "Do you spend too much time on screens?"
    ],
    "say": [
      "I use my phone every day for messages.",
      "I bought new sports equipment online.",
      "My laptop broke, so I took it for repair.",
      "Technology makes my life easier."
    ]
  },
  "a2-u10-d3": {
    "title": "Amazing Buildings",
    "theme": "buildings to visit",
    "picture": "a2/speaking/u10-d3.svg",
    "pics": [
      "a tall tower",
      "an old mosque",
      "a stadium",
      "a factory",
      "a museum"
    ],
    "warm": [
      "Do you like modern buildings?",
      "What is the most famous building in your city?",
      "What happens to the rubbish in your town?",
      "Would you like to be an architect?",
      "Have you ever been skiing or would you like to try?"
    ],
    "say": [
      "I prefer modern buildings.",
      "The roof of the building is a ski slope.",
      "The factory makes energy from rubbish.",
      "I'd like to be an architect one day."
    ]
  },
  "a2-u10-d5": {
    "title": "A Night Away",
    "theme": "places to sleep away from home",
    "picture": "a2/speaking/u10-d5.svg",
    "pics": [
      "a tent",
      "a hotel",
      "a relative's house",
      "a university room",
      "a camper van"
    ],
    "warm": [
      "Have you ever slept in a tent?",
      "What do you take when you go camping?",
      "What furniture is in your bedroom?",
      "What do you do when it rains on a trip?",
      "Do you unpack as soon as you arrive?"
    ],
    "say": [
      "I always take a torch and a sleeping bag.",
      "Our tent got wet in the rain.",
      "I put my clothes in the wardrobe.",
      "I prefer a hotel to a tent."
    ]
  },
  "a2-u11-d1": {
    "title": "Sounds Around Us",
    "theme": "sounds we hear",
    "picture": "a2/speaking/u11-d1.svg",
    "pics": [
      "birds",
      "traffic",
      "a bell",
      "rain",
      "an alarm clock"
    ],
    "warm": [
      "What sounds can you hear at home?",
      "Is your street noisy or quiet?",
      "What wakes you up in the morning?",
      "Do you prefer quiet places or busy places?",
      "Have you ever heard a fire alarm?"
    ],
    "say": [
      "I can hear birds in the morning.",
      "The traffic is very loud near my house.",
      "My alarm wakes me up at six.",
      "Please keep your phone silent."
    ]
  },
  "a2-u11-d3": {
    "title": "Eating Out",
    "theme": "places to eat",
    "picture": "a2/speaking/u11-d3.svg",
    "pics": [
      "a restaurant",
      "a fast-food place",
      "a seafood restaurant",
      "a café",
      "a picnic"
    ],
    "warm": [
      "Do you like eating in restaurants?",
      "Do you book a table before you go?",
      "What is your favourite dish?",
      "Do you like seafood?",
      "Is the waiter important in a good restaurant?"
    ],
    "say": [
      "I'd like to book a table for four.",
      "The fish was very fresh.",
      "The chef is proud of his dishes.",
      "The waiter served us quickly."
    ]
  },
  "a2-u11-d5": {
    "title": "An Invitation",
    "theme": "places to visit with friends",
    "picture": "a2/speaking/u11-d5.svg",
    "pics": [
      "a picnic in a valley",
      "a friend's flat",
      "the beach",
      "the desert",
      "a bowling centre"
    ],
    "warm": [
      "Have you invited friends to your home?",
      "Do you like picnics?",
      "What food do you take on a picnic?",
      "How do you thank someone for an invitation?",
      "Do you prefer visiting friends or inviting them?"
    ],
    "say": [
      "Would you like to come to a picnic?",
      "Thank you for inviting me.",
      "I'll bring a blanket and a flask of tea.",
      "The food was delicious."
    ]
  },
  "a2-u12-d1": {
    "title": "Saving Money",
    "theme": "things people save for",
    "picture": "a2/speaking/u12-d1.svg",
    "pics": [
      "a car",
      "a new phone",
      "a trip",
      "a gift",
      "a course"
    ],
    "warm": [
      "Do you save money?",
      "What are you saving for?",
      "Do you look for discounts?",
      "Is it easy to save money?",
      "How do you travel to college?"
    ],
    "say": [
      "I'm saving for a new phone.",
      "There is a discount for members.",
      "I take a different route because of the roadworks.",
      "The total was fifty riyals."
    ]
  },
  "a2-u12-d3": {
    "title": "Recycling",
    "theme": "things we can recycle",
    "picture": "a2/speaking/u12-d3.svg",
    "pics": [
      "bottles",
      "paper",
      "cans",
      "old clothes",
      "boxes"
    ],
    "warm": [
      "What do you recycle at home?",
      "Why is plastic a problem?",
      "Are there recycling bins in your street?",
      "Would you like to be an engineer?",
      "What can we make from old bottles?"
    ],
    "say": [
      "We put plastic bottles in a special bin.",
      "They make new roads from recycled plastic.",
      "We should reduce waste.",
      "I collect old paper for recycling."
    ]
  },
  "a2-u12-d5": {
    "title": "Feeling Ill on Holiday",
    "theme": "things to do on holiday",
    "picture": "a2/speaking/u12-d5.svg",
    "pics": [
      "a theme park",
      "a mall",
      "a fountain show",
      "the beach",
      "resting at the hotel"
    ],
    "warm": [
      "Where would you like to go on holiday?",
      "Do you like theme park rides?",
      "What do you do when you are ill?",
      "Have you ever been ill on holiday?",
      "Do you go to the pharmacy or the doctor?"
    ],
    "say": [
      "I had a bad cough and a sore throat.",
      "I bought some medicine at the pharmacy.",
      "I stayed at the hotel and rested.",
      "The rides at the theme park were exciting."
    ]
  },
  "a2-u13-d1": {
    "title": "A Place to Live",
    "theme": "homes",
    "picture": "a2/speaking/u13-d1.svg",
    "pics": [
      "a house",
      "a flat",
      "a villa with a garden",
      "a quiet street",
      "a house with a garage"
    ],
    "warm": [
      "Do you live in a house or a flat?",
      "Is your street quiet or noisy?",
      "Who are your neighbours?",
      "Is rent expensive in your city?",
      "Would you like to live alone one day?"
    ],
    "say": [
      "I live in a flat on the second floor.",
      "Our neighbours are friendly and quiet.",
      "The rent is too expensive here.",
      "We can't afford a bigger house."
    ]
  },
  "a2-u13-d3": {
    "title": "Helping in an Emergency",
    "theme": "people who help in an emergency",
    "picture": "a2/speaking/u13-d3.svg",
    "pics": [
      "an ambulance",
      "firefighters",
      "the police",
      "first aid",
      "calling for help"
    ],
    "warm": [
      "What is the emergency number in your country?",
      "Have you ever learned first aid?",
      "Have you ever seen an accident?",
      "Do you know your full address?",
      "Do you read the news?"
    ],
    "say": [
      "I called the ambulance quickly.",
      "She gave him first aid.",
      "Everyone should know their address.",
      "The reporter wrote about the accident."
    ]
  },
  "a2-u13-d5": {
    "title": "Weddings and Saying Sorry",
    "theme": "special family events",
    "picture": "a2/speaking/u13-d5.svg",
    "pics": [
      "a wedding",
      "a new baby",
      "a graduation",
      "Eid",
      "a new home"
    ],
    "warm": [
      "Have you been to a wedding recently?",
      "How do you say sorry to a friend?",
      "Do you wear glasses?",
      "When did you last have an eye test?",
      "Do you write in a diary?"
    ],
    "say": [
      "I'm sorry I missed your wedding.",
      "Please forgive me.",
      "There were many guests at the wedding.",
      "The optician said I need glasses."
    ]
  },
  "a2-u14-d1": {
    "title": "Waiting",
    "theme": "places where people wait",
    "picture": "a2/speaking/u14-d1.svg",
    "pics": [
      "a hospital waiting room",
      "a car repair shop",
      "an airport",
      "a bank",
      "a bus stop"
    ],
    "warm": [
      "Where do you often have to wait?",
      "What do you do while you wait?",
      "Has your car ever broken down?",
      "Are you a patient person?",
      "What does a receptionist do?"
    ],
    "say": [
      "I waited for my turn for an hour.",
      "Our car broke down on the way.",
      "The mechanic repaired the engine.",
      "I take a number and sit down."
    ]
  },
  "a2-u14-d3": {
    "title": "After the Storm",
    "theme": "bad weather",
    "picture": "a2/speaking/u14-d3.svg",
    "pics": [
      "a storm",
      "strong wind",
      "a flood",
      "a sandstorm",
      "a broken tree"
    ],
    "warm": [
      "Have lessons ever been cancelled because of the weather?",
      "What happens after a storm in your city?",
      "Is your school or college building safe?",
      "Who repairs things at your college?",
      "What weather do you dislike?"
    ],
    "say": [
      "The storm damaged the roof.",
      "The head teacher cancelled the lessons.",
      "A branch fell on the gate.",
      "It was unsafe, so we stayed at home."
    ]
  },
  "a2-u14-d5": {
    "title": "Travelling and Neighbours",
    "theme": "problems when you travel",
    "picture": "a2/speaking/u14-d5.svg",
    "pics": [
      "lost luggage",
      "a late flight",
      "a long queue",
      "noisy neighbours",
      "a parcel at the wrong door"
    ],
    "warm": [
      "What do you pack in your suitcase?",
      "Have you ever lost your luggage?",
      "Do you know your neighbours?",
      "Have you ever complained about something?",
      "How do you complain politely?"
    ],
    "say": [
      "My suitcase didn't arrive at the airport.",
      "Excuse me, I think this parcel belongs to you.",
      "I'm sorry, but the music is very loud.",
      "Please could you be a bit quieter?"
    ]
  }
};

// A1 Writing Question Bank (30 questions): written tasks from the IATC A1 Writing Exam.
// Source: A1 Exam / A1 Writing Exam / A1_Writing_Question_Bank_Teacher_Version.docx (model answers and marking guide).
// Each task is 25 words with three 'Talk about' points. Exams are marked out of 15 with the A1 writing rubric (Content, Organisation, Language), as in the other writing exams.
import type { SourceRef } from '../types';

export interface WritingBankItem {
  n: number;
  title: string;
  prompt: string;
  bullets: string[];
  model: string;
  words: number;
}

export const WRITING_BANK_SRC: SourceRef = {
  file: 'A1 Exam/A1 Writing Exam/A1_Writing_Question_Bank_Teacher_Version.docx',
  doc: 'A1 Exam/A1 Writing Exam/A1_Writing_Question_Bank_Teacher_Version.docx',
  label: 'A1 Writing Question Bank (teacher version, model answers)',
};

export const WRITING_BANK: WritingBankItem[] = [
  {
    n: 1, title: "My Favourite Weather", prompt: "Write 25 words about your favourite weather.",
    bullets: ["what weather you like", "when this weather comes (month or season)", "what you do in this weather"],
    model: "I like cool and windy weather. In Riyadh, it is cool in December and January. On cool days, I go to the desert with my family and drink tea.", words: 29,
  },
  {
    n: 2, title: "My Mobile Phone", prompt: "Write 25 words about your mobile phone.",
    bullets: ["what phone you have", "what it looks like (colour, size)", "what you use it for"],
    model: "I have a Samsung phone. It is black and it has a big screen. I use it to call my family, send messages and watch football videos.", words: 27,
  },
  {
    n: 3, title: "My Favourite Animal", prompt: "Write 25 words about your favourite animal.",
    bullets: ["what animal it is", "what it looks like", "why you like it"],
    model: "My favourite animal is the camel. It is big and brown, and it has a long neck. I like camels because they are very strong. They can walk in the desert for days.", words: 33,
  },
  {
    n: 4, title: "My Favourite Teacher", prompt: "Write 25 words about your favourite teacher.",
    bullets: ["his name and what he teaches", "what he is like", "why you like him"],
    model: "My favourite teacher is Mr. Khalid. He teaches maths. He is kind and very patient. He explains the lessons slowly and he always helps me. I like his classes.", words: 29,
  },
  {
    n: 5, title: "My Classroom", prompt: "Write 25 words about your classroom.",
    bullets: ["where it is and how big it is", "what is in it", "what you do there"],
    model: "My classroom is on the first floor at IATC. It is big and clean. There are 28 chairs, a whiteboard and a projector. We study English there every day.", words: 29,
  },
  {
    n: 6, title: "At a Restaurant", prompt: "Write 25 words about a restaurant you like.",
    bullets: ["the name of the restaurant and where it is", "what you eat and drink there", "who you go with"],
    model: "I like Al Romansiah restaurant in Riyadh. I usually eat chicken kabsa and drink orange juice. I go there with my brothers on Fridays. The food is delicious.", words: 28,
  },
  {
    n: 7, title: "My Home", prompt: "Write 25 words about your home.",
    bullets: ["where your home is", "the rooms in your home", "your favourite room and why"],
    model: "I live in a big house in north Riyadh. It has five bedrooms, a kitchen and a living room. My favourite room is the living room because we watch TV there.", words: 31,
  },
  {
    n: 8, title: "Countries", prompt: "Write 25 words about a country you want to visit.",
    bullets: ["the name of the country and where it is", "what is there (places, food, weather)", "why you want to go there"],
    model: "I want to visit Malaysia. It is in Asia. There are green forests, big mosques and tall buildings. The weather is hot and rainy. I want to see Kuala Lumpur.", words: 30,
  },
  {
    n: 9, title: "About Me", prompt: "Write 25 words about yourself.",
    bullets: ["your name, age and city", "your studies", "your hobbies"],
    model: "My name is Faisal. I am nineteen years old and I am from Riyadh. I am a student at IATC and I study English. I like football and swimming.", words: 29,
  },
  {
    n: 10, title: "A Person's Life", prompt: "Write 25 words about the life of an older person in your family.",
    bullets: ["where and when he was born", "his job", "what he did in his life"],
    model: "My grandfather was born in Al-Qassim in 1950. He was a farmer. He grew dates and he had many camels. In 1980, he moved to Riyadh with his family.", words: 29,
  },
  {
    n: 11, title: "An Invitation", prompt: "Write 25 words about an invitation to your friend to come to your home.",
    bullets: ["the day and the time", "where your home is", "what you can do together"],
    model: "Hi Saad, please come to my home on Friday at 8 p.m. My house is near Al Nakheel Mall. We can eat kabsa and watch the football match together. See you!", words: 31,
  },
  {
    n: 12, title: "A Place I Visited", prompt: "Write 25 words about a place you visited.",
    bullets: ["where you went and when", "who you went with", "what you did there"],
    model: "Last year, I visited AlUla with my family. We went by car. We saw beautiful mountains and old buildings. We ate dinner outside and took many photos.", words: 27,
  },
  {
    n: 13, title: "Last Weekend", prompt: "Write 25 words about last weekend.",
    bullets: ["where you went", "who you were with", "what you did"],
    model: "Last weekend, I went to Salam Park with my cousins. We played football and walked by the lake. Then we ate burgers. I went home at ten. It was fun.", words: 30,
  },
  {
    n: 14, title: "My Daily Routine", prompt: "Write 25 words about your daily routine.",
    bullets: ["when you get up", "what you do in the day", "what you do in the evening"],
    model: "I get up at 6 o'clock and I pray. Then I have breakfast. I go to college at 12 o'clock. In the evening, I do my homework and I go to bed at 11.", words: 34,
  },
  {
    n: 15, title: "At the Shops", prompt: "Write 25 words about shopping.",
    bullets: ["where you go shopping", "what you buy", "how much things cost"],
    model: "I go shopping at Riyadh Park Mall on Saturdays. I usually buy clothes and shoes. A new thobe costs about 150 riyals. Good shoes are about 200 riyals.", words: 28,
  },
  {
    n: 16, title: "My Likes", prompt: "Write 25 words about the things you like.",
    bullets: ["food and drinks you like", "sports you like", "places you like"],
    model: "I like rice and chicken. My favourite drink is Arabic coffee. I like football and I play it every Thursday. I also like the desert and the sea.", words: 28,
  },
  {
    n: 17, title: "A Person I Know", prompt: "Write 25 words about a person you know.",
    bullets: ["who he is and his name", "his job", "what he is like"],
    model: "My uncle's name is Nasser. He is forty-five years old. He is an aircraft engineer in the Royal Saudi Air Force. He is tall, clever and very friendly.", words: 28,
  },
  {
    n: 18, title: "My Family", prompt: "Write 25 words about your family.",
    bullets: ["how many people are in your family", "their names and jobs", "what you do together"],
    model: "There are seven people in my family. My father is Ahmed. He is a pilot. My mother is a teacher. On Fridays, we eat lunch together at my grandfather's house.", words: 30,
  },
  {
    n: 19, title: "My Best Friend", prompt: "Write 25 words about your best friend.",
    bullets: ["his name and age", "where he lives or studies", "what you do together"],
    model: "My best friend is Omar. He is eighteen years old. He lives near my house and he studies at IATC too. We play football and drink coffee together.", words: 28,
  },
  {
    n: 20, title: "My Favourite Breakfast", prompt: "Write 25 words about your favourite breakfast.",
    bullets: ["what you eat", "what you drink", "when and where you have it"],
    model: "My favourite breakfast is eggs, cheese and bread. I drink tea with milk. I have breakfast at home at 7 o'clock with my brothers. On Fridays, we eat ful.", words: 29,
  },
  {
    n: 21, title: "My Favourite Snacks", prompt: "Write 25 words about your favourite snacks.",
    bullets: ["what snacks you like", "when you eat them", "where you buy them"],
    model: "I like chips, dates and chocolate. I eat snacks in the break at college and in the evening at home. I buy them from the supermarket near my house.", words: 29,
  },
  {
    n: 22, title: "My Favourite Hobby", prompt: "Write 25 words about your favourite hobby.",
    bullets: ["what your hobby is", "when and where you do it", "why you like it"],
    model: "My favourite hobby is swimming. I swim at the sports club on Monday and Wednesday evenings. I like it because it is good for my body and it is fun.", words: 30,
  },
  {
    n: 23, title: "My Favourite Movie", prompt: "Write 25 words about your favourite movie.",
    bullets: ["the name of the movie", "what it is about", "why you like it"],
    model: "My favourite movie is 'Cars'. It is a cartoon. It is about a fast red car. He wants to win a big race. I like it because it is funny and exciting.", words: 32,
  },
  {
    n: 24, title: "My Bedroom", prompt: "Write 25 words about your bedroom.",
    bullets: ["how big it is and its colour", "what is in it", "what you do there"],
    model: "My bedroom is small but nice. The walls are blue. There is a bed, a desk and a big wardrobe. I sleep, study and read in my room.", words: 28,
  },
  {
    n: 25, title: "My Favourite Football Team", prompt: "Write 25 words about your favourite football team.",
    bullets: ["the name of the team and its city", "its colours and players", "why you like it"],
    model: "My favourite football team is Al Hilal. It is in Riyadh. Its colours are blue and white. It has very good players. I like it because it wins many cups.", words: 30,
  },
  {
    n: 26, title: "My Favourite Season", prompt: "Write 25 words about your favourite season.",
    bullets: ["which season you like", "what the weather is like", "what you do in this season"],
    model: "My favourite season is spring. In spring, the weather is warm and sunny, and the desert is green. My family and I go camping and have barbecues.", words: 27,
  },
  {
    n: 27, title: "My Favourite Subject", prompt: "Write 25 words about your favourite subject.",
    bullets: ["what the subject is", "what you do in the lessons", "why you like it"],
    model: "My favourite subject is English. In the lessons, we learn new words, read short texts and write sentences. I like English because I need it for aircraft maintenance.", words: 28,
  },
  {
    n: 28, title: "My Favourite Car", prompt: "Write 25 words about your favourite car.",
    bullets: ["the name of the car", "its colour and size", "why you like it"],
    model: "My favourite car is the Toyota Land Cruiser. I like the white one. It is big and strong, and it is very good in the desert. My father has one.", words: 30,
  },
  {
    n: 29, title: "My Favourite Game", prompt: "Write 25 words about your favourite game.",
    bullets: ["what the game is", "who you play with and when", "why you like it"],
    model: "My favourite game is EA Sports FC on PlayStation. I play it with my brother every Thursday night. I like it because it is exciting and I usually win.", words: 29,
  },
  {
    n: 30, title: "My College", prompt: "Write 25 words about your college.",
    bullets: ["the name of the college and where it is", "what you study there", "what you like about it"],
    model: "My college is IATC. It is in Riyadh. Now I study English, and later I want to study aircraft maintenance. I like my college because the teachers are helpful.", words: 29,
  },
];

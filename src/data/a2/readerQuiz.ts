// "Check your understanding" as multiple choice for the A2 Graded Readers (one set of 3 per story).
// The first option is always the right one; the app shuffles the options on screen.
// Source stories: IATC English/Resources/A2/A2 Graded_Readers/A2_Graded_Readers_Stories_1-15.md
import type { McqItem } from '../../types';

const q = (question: string, right: string, ...wrong: string[]): McqItem => ({ q: question, options: [right, ...wrong], answer: 0 });

export const A2_READER_QUIZ: Record<number, McqItem[]> = {
  1: [
    q('What does Saad usually do in the day before the interview?', 'He plays video games or does nothing.', 'He works at a hotel.', 'He studies at college.'),
    q('Where is the manager, Mr Brown, from?', 'Canada', 'Mexico', 'Spain'),
    q('How often do the employees have training?', 'once a month', 'twice a month', 'every day'),
  ],
  2: [
    q('What is the weather like in Toronto at the moment?', "It's snowing, and it's freezing.", "It's hot and sunny.", "It's foggy and warm."),
    q('What is Turki\'s project about?', 'the climate and the environment', 'Canadian food', 'football in Canada'),
    q('What is happening in Riyadh during the call?', 'A strong wind is bringing sand from the desert.', "It's snowing.", 'There is heavy rain.'),
  ],
  3: [
    q('Where was Fahad last night?', 'at the cinema with his brother', 'at the office', 'at home with his laptop'),
    q('Why was the ending of the film awful?', 'It was all a dream.', 'The pilot died.', 'The computer stopped working.'),
    q('Who wrote the last comment under the photo?', 'their manager', "Fahad's brother", 'Sami'),
  ],
  4: [
    q('Why did Bandar fall over?', 'He ran back to catch a high ball.', 'The floor was wet.', 'Yousef pushed him.'),
    q('What should Bandar do for his ankle?', 'Put ice on it and keep his leg up.', 'Play padel every day.', 'Drive to work.'),
    q('What did Bandar do differently three weeks later?', 'He warmed up for ten minutes.', 'He played football.', 'He came late again.'),
  ],
  5: [
    q("Why didn't Ken want to go to AlUla?", 'There are a lot of tourists there.', "It's too far.", "It's too hot."),
    q('What happened while they were driving on the second day?', 'A strong wind started, and they couldn\'t see.', 'The car crashed into a camel.', 'They lost their luggage.'),
    q('What did they discover in the desert?', 'a small hotel', 'a campsite', 'a village'),
  ],
  6: [
    q('What did Nasser eat at home before the cooking course?', 'cereal', 'grilled fish', 'kabsa'),
    q("Why mustn't you run in Imran's kitchen?", 'The floor is often wet.', 'The cooker is hot.', 'It is too small.'),
    q('What happened on the last Saturday of the month?', 'Imran was ill, so Nasser cooked.', 'The restaurant was closed.', 'Nasser burned all the food.'),
  ],
  7: [
    q('How was Hamad different a year ago?', 'He was very shy.', 'He was the best actor in the club.', 'He was a teacher.'),
    q('Why did the speakers stop working?', 'because of a problem with the electricity', 'because Hamad dropped them', 'because the play was too long'),
    q('How did Hamad say his speech so that everyone could hear him?', 'loudly and slowly', 'quickly and quietly', 'with a new microphone'),
  ],
  8: [
    q("When did Turki's family move house?", 'two months ago, in April', 'last year', 'last week'),
    q('Where are the cups in the new kitchen?', 'in a box behind the door', 'next to the sink', 'in the garage'),
    q('Who did Turki live with in Canada for nine months?', 'a Canadian family', 'other Saudi students', 'his brother'),
  ],
  9: [
    q('Why was Majed unhappy with Saad?', "Saad didn't come to his son's party.", 'Saad was rude to him.', 'Saad lost his football.'),
    q('What advice did Grandma give Majed?', 'Call Saad tonight and listen to him.', 'Send Saad a message.', 'Forget about Saad.'),
    q('Where was Saad on the night of the party?', 'at the hospital with his grandfather', 'at work', 'at the football club'),
  ],
  10: [
    q('Why was Fahad late?', 'The taxi was stuck in a traffic jam.', 'His plane was late.', 'He forgot the time.'),
    q('Where is the restaurant, in the old man\'s directions?', 'opposite the old museum', 'next to the bridge', 'behind the mosque'),
    q('What will there probably be in Jeddah in the future, in Fahad\'s opinion?', 'a metro', 'no tourists', 'no old buildings'),
  ],
  11: [
    q('What did Hamad buy with his first salary?', 'trainers, a jacket and a watch', 'a new phone and a car', 'books from the bookshop'),
    q("What was Majed's plan for Hamad's salary?", 'Save one part, spend one part on things he needs, and buy things he wants with the last part.', 'Spend all of it at the mall.', 'Give all of it to Majed.'),
    q('Why did Hamad buy a second-hand phone?', 'It was good value for money.', 'It was the newest phone.', 'Turki gave it to him.'),
  ],
  12: [
    q("When was Mr Adel's old school built?", 'in 1975', 'in 1990', 'in 1995'),
    q('What did Turki see in the old photo from 1995?', 'the silver cup in the chemistry lab', 'a thief', 'the football team'),
    q('Who took the cup, and why?', 'a chemistry teacher, to clean it', 'a thief, to sell it', 'a student, as a joke'),
  ],
  13: [
    q('What does Sultan look like?', "He's short, with dark curly hair.", "He's tall, with straight black hair.", "He's got fair hair and blue eyes."),
    q('Why was Sultan in the shop window?', 'He climbed in and stood like a model.', 'He was hiding from Majed.', 'He was lost and scared.'),
    q('In Majed\'s review, how is Desert Star different from the other shops?', 'Its thobes are better and not as expensive.', 'It is the most expensive shop.', 'It only sells shoes.'),
  ],
  14: [
    q('What did Ali tell them to do on Mondays?', 'go cycling', 'do yoga', 'play tennis'),
    q('What did Daniel use to do when he was a boy?', 'run ten kilometres to school', 'play football every day', 'ride a horse to school'),
    q('Why was Yousef walking after seven kilometres?', 'He started too quickly and got tired.', 'He hurt his ankle.', 'He wanted to wait for Bandar.'),
  ],
  15: [
    q("What happened to Fahad's car?", 'It got stuck in a hole in the sand.', 'It hit a rock.', 'It had no petrol.'),
    q('What did Fahad find in his shoe?', 'a small insect', 'a big spider', 'a frog'),
    q("What was Grandma's secret?", 'She made a video of photos from the year.', 'She can cook a new dish.', 'She is going to Canada.'),
  ],
};

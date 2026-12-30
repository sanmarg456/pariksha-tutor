// Practice questions written for this app. None of them is copied from a past paper.
//
// TABLES  pairs of facts. The app turns each row into a question and takes the
//         wrong options from other rows of the same table. "claim" is the fact as
//         a full sentence. "noBluff" marks tables where a swapped answer could
//         still be partly true, so Bindu never bluffs with them.
// ONE     single questions: [subject, question, right answer, [three wrong], why]
// STATE   statement questions in the UPSC style: options stay in this order.

const TABLES = [
  { id: "articles", subject: "Polity", ask: k => `Which Article of the Constitution of India deals with ${k}?`, why: (k, v) => `${v} deals with ${k}.`, rows: [
    ["equality before law", "Article 14"], ["the abolition of untouchability", "Article 17"], ["freedom of speech and expression", "Article 19"],
    ["protection of life and personal liberty", "Article 21"], ["the right to free and compulsory education", "Article 21A"],
    ["the ban on child labour in factories and mines", "Article 24"], ["the right to move the Supreme Court to enforce fundamental rights", "Article 32"],
    ["the organisation of village panchayats", "Article 40"], ["a uniform civil code", "Article 44"], ["fundamental duties", "Article 51A"],
    ["the President's power to grant pardons", "Article 72"], ["the definition of a Money Bill", "Article 110"], ["the annual financial statement, or Union Budget", "Article 112"],
    ["the President's power to make ordinances", "Article 123"], ["the Comptroller and Auditor General", "Article 148"], ["the Finance Commission", "Article 280"],
    ["the Election Commission", "Article 324"], ["a proclamation of national emergency", "Article 352"], ["President's Rule in a state", "Article 356"],
    ["financial emergency", "Article 360"], ["the amendment of the Constitution", "Article 368"]] },
  { id: "schedules", subject: "Polity", ask: k => `Which Schedule of the Constitution of India covers ${k}?`, why: (k, v) => `The ${v} covers ${k}.`, rows: [
    ["the names of the states and union territories", "First Schedule"], ["the sharing of Rajya Sabha seats among states", "Fourth Schedule"],
    ["the administration of tribal areas in Assam, Meghalaya, Tripura and Mizoram", "Sixth Schedule"], ["the Union, State and Concurrent Lists", "Seventh Schedule"],
    ["the recognised languages", "Eighth Schedule"], ["the anti-defection law", "Tenth Schedule"], ["the powers of panchayats", "Eleventh Schedule"], ["the powers of municipalities", "Twelfth Schedule"]] },
  { id: "years", subject: "History", ask: k => `In which year did this happen: ${k}?`, why: (k, v) => `${k[0].toUpperCase() + k.slice(1)}: ${v}.`, claim: (k, v) => `${k[0].toUpperCase() + k.slice(1)}${k.includes(",") ? "," : ""} ${/ (founded|hanged|signed)\b/.test(k) ? "" : "happened "}in ${v}.`, near: true, rows: [
    ["the Battle of Plassey", "1757"], ["the Battle of Buxar", "1764"], ["the Permanent Settlement of Bengal", "1793"], ["the first session of the Indian National Congress", "1885"],
    ["the Partition of Bengal by Curzon", "1905"], ["the founding of the Muslim League", "1906"], ["the Surat split of the Congress", "1907"], ["the Morley-Minto Reforms", "1909"],
    ["the Lucknow Pact", "1916"], ["the Champaran Satyagraha", "1917"], ["the Jallianwala Bagh massacre", "1919"], ["the Chauri Chaura incident", "1922"],
    ["the Dandi March", "1930"], ["the Poona Pact", "1932"], ["the start of the Quit India Movement", "1942"], ["the arrival of the Cabinet Mission", "1946"]] },
  { id: "books", subject: "History", ask: k => `Who wrote "${k}"?`, why: (k, v) => `"${k}" was written by ${v}.`, rows: [
    ["Arthashastra", "Kautilya"], ["The Discovery of India", "Jawaharlal Nehru"], ["Gitanjali", "Rabindranath Tagore"], ["Anandamath", "Bankim Chandra Chattopadhyay"],
    ["Hind Swaraj", "M. K. Gandhi"], ["Poverty and Un-British Rule in India", "Dadabhai Naoroji"], ["Harshacharita", "Banabhatta"], ["Abhijnanashakuntalam", "Kalidasa"],
    ["Mudrarakshasa", "Vishakhadatta"], ["Rajatarangini", "Kalhana"], ["Akbarnama", "Abul Fazl"], ["Annihilation of Caste", "B. R. Ambedkar"],
    ["Unhappy India", "Lala Lajpat Rai"], ["Gita Rahasya", "Bal Gangadhar Tilak"], ["India Wins Freedom", "Maulana Abul Kalam Azad"]] },
  { id: "dams", subject: "Geography", ask: k => `On which river is the ${k} Dam built?`, why: (k, v) => `The ${k} Dam is on the ${v}.`, rows: [
    ["Hirakud", "Mahanadi"], ["Bhakra", "Sutlej"], ["Tehri", "Bhagirathi"], ["Nagarjuna Sagar", "Krishna"], ["Sardar Sarovar", "Narmada"], ["Mettur", "Kaveri"],
    ["Idukki", "Periyar"], ["Ukai", "Tapi"], ["Ranjit Sagar", "Ravi"], ["Salal", "Chenab"], ["Pong", "Beas"], ["Polavaram", "Godavari"]] },
  { id: "parks", subject: "Geography", ask: k => `In which state is ${k} National Park?`, why: (k, v) => `${k} National Park is in ${v}.`, rows: [
    ["Jim Corbett", "Uttarakhand"], ["Kanha", "Madhya Pradesh"], ["Gir", "Gujarat"], ["Ranthambore", "Rajasthan"], ["Silent Valley", "Kerala"], ["Bandipur", "Karnataka"],
    ["Simlipal", "Odisha"], ["Keibul Lamjao", "Manipur"], ["Namdapha", "Arunachal Pradesh"], ["Valmiki", "Bihar"], ["Betla", "Jharkhand"],
    ["Tadoba", "Maharashtra"], ["Nokrek", "Meghalaya"], ["Khangchendzonga", "Sikkim"], ["Kaziranga", "Assam"]] },
  { id: "passes", subject: "Geography", ask: k => `The ${k} pass is in which state?`, why: (k, v) => `${k} is in ${v}.`, rows: [
    ["Nathu La", "Sikkim"], ["Shipki La", "Himachal Pradesh"], ["Bomdi La", "Arunachal Pradesh"], ["Lipulekh", "Uttarakhand"], ["Palakkad", "Kerala"]] },
  { id: "dances", subject: "Culture", ask: k => `${k} is a dance form of which state?`, why: (k, v) => `${k} comes from ${v}.`, rows: [
    ["Bharatanatyam", "Tamil Nadu"], ["Kathakali", "Kerala"], ["Kuchipudi", "Andhra Pradesh"], ["Sattriya", "Assam"], ["Garba", "Gujarat"], ["Bhangra", "Punjab"],
    ["Ghoomar", "Rajasthan"], ["Lavani", "Maharashtra"], ["Yakshagana", "Karnataka"], ["Cheraw", "Mizoram"], ["Hojagiri", "Tripura"], ["Wangala", "Meghalaya"]] },
  { id: "si", subject: "Science", ask: k => `What is the SI unit of ${k}?`, why: (k, v) => `The SI unit of ${k} is the ${v}.`, rows: [
    ["force", "newton"], ["pressure", "pascal"], ["energy", "joule"], ["power", "watt"], ["electrical resistance", "ohm"], ["capacitance", "farad"], ["frequency", "hertz"],
    ["magnetic flux", "weber"], ["electric charge", "coulomb"], ["radioactivity", "becquerel"], ["luminous intensity", "candela"]] },
  { id: "shortage", subject: "Science", noBluff: true, ask: k => `A shortage of ${k} causes which disease?`, why: (k, v) => `A shortage of ${k} causes ${v}.`, rows: [
    ["vitamin A", "night blindness"], ["vitamin B1", "beriberi"], ["vitamin B3", "pellagra"], ["vitamin C", "scurvy"], ["vitamin D", "rickets"], ["iodine", "goitre"], ["iron", "anaemia"]] },
  { id: "chemicals", subject: "Science", ask: k => `What is the chemical name of ${k}?`, why: (k, v) => `${k[0].toUpperCase() + k.slice(1)} is ${v}.`, rows: [
    ["baking soda", "sodium bicarbonate"], ["quicklime", "calcium oxide"], ["slaked lime", "calcium hydroxide"], ["caustic soda", "sodium hydroxide"],
    ["marble", "calcium carbonate"], ["blue vitriol", "copper sulphate"], ["common salt", "sodium chloride"], ["washing soda", "sodium carbonate"]] },
  { id: "symbols", subject: "Science", ask: k => `What is the chemical symbol of ${k}?`, why: (k, v) => `The symbol of ${k} is ${v}.`, rows: [
    ["sodium", "Na"], ["potassium", "K"], ["iron", "Fe"], ["gold", "Au"], ["silver", "Ag"], ["lead", "Pb"], ["tin", "Sn"], ["mercury", "Hg"], ["tungsten", "W"], ["antimony", "Sb"], ["copper", "Cu"]] },
  { id: "bodies", subject: "World", ask: k => `Where is the headquarters of the ${k}?`, why: (k, v) => `The ${k} is based in ${v}.`, rows: [
    ["World Health Organization", "Geneva"], ["International Monetary Fund", "Washington, D.C."], ["Asian Development Bank", "Manila"], ["New Development Bank", "Shanghai"],
    ["Asian Infrastructure Investment Bank", "Beijing"], ["International Atomic Energy Agency", "Vienna"], ["Food and Agriculture Organization", "Rome"], ["International Court of Justice", "The Hague"],
    ["SAARC secretariat", "Kathmandu"], ["ASEAN secretariat", "Jakarta"], ["UN Environment Programme", "Nairobi"], ["International Criminal Police Organization (Interpol)", "Lyon"]] },
  { id: "short", subject: "Banking", ask: k => `What does ${k} stand for?`, why: (k, v) => `${k} stands for ${v}.`, rows: [
    ["CRR", "Cash Reserve Ratio"], ["SLR", "Statutory Liquidity Ratio"], ["NPA", "Non-Performing Asset"], ["MSF", "Marginal Standing Facility"], ["LAF", "Liquidity Adjustment Facility"],
    ["NEFT", "National Electronic Funds Transfer"], ["RTGS", "Real Time Gross Settlement"], ["IMPS", "Immediate Payment Service"], ["UPI", "Unified Payments Interface"],
    ["MICR", "Magnetic Ink Character Recognition"], ["FEMA", "Foreign Exchange Management Act"], ["CAR", "Capital Adequacy Ratio"], ["KYC", "Know Your Customer"]] },

  { id: "assam-parks", subject: "Assam", ask: k => `Which national park of Assam fits this description: ${k}?`, why: (k, v) => `${v} is known for this: ${k}.`, rows: [
    ["the largest home of the one-horned rhino, and a World Heritage Site since 1985", "Kaziranga"], ["on the Bhutan border, and a tiger reserve on the Manas river", "Manas"],
    ["known for its feral horses, in the east of the state", "Dibru-Saikhowa"], ["on the Jia Bhoroli river in Sonitpur", "Nameri"],
    ["often called the mini Kaziranga", "Orang"], ["in Kokrajhar, made a national park in 2021", "Raimona"], ["a lowland rainforest in Dibrugarh and Tinsukia, made a national park in 2021", "Dehing Patkai"]] },
  { id: "assam-years", subject: "Assam", ask: k => `In which year did this happen: ${k}?`, why: (k, v) => `${k[0].toUpperCase() + k.slice(1)}: ${v}.`, claim: (k, v) => `${k[0].toUpperCase() + k.slice(1)}${k.includes(",") ? "," : ""} ${/ (founded|hanged|signed)\b/.test(k) ? "" : "happened "}in ${v}.`, near: true, rows: [
    ["Sukaphaa founded the Ahom kingdom", "1228"], ["the Battle of Saraighat", "1671"], ["the Treaty of Yandabo", "1826"], ["the first issue of Orunodoi", "1846"],
    ["Maniram Dewan was hanged", "1858"], ["the Phulaguri uprising", "1861"], ["the Patharughat uprising", "1894"], ["the release of Joymoti, the first Assamese film", "1935"],
    ["the Assam Accord was signed", "1985"]] },
  { id: "assam-people", subject: "Assam", ask: k => `Who is this: ${k}?`, why: (k, v) => `${v}: ${k}.`, claim: (k, v) => `${v} was ${k}.`, rows: [
    ["the Ahom general who led the army at Saraighat", "Lachit Borphukan"], ["the saint who started Ekasarana Dharma and wrote Chihna Yatra", "Srimanta Sankardeva"],
    ["the disciple of Sankardeva who wrote the Naam Ghosa", "Madhavdeva"], ["the young freedom fighter shot at Gohpur in 1942", "Kanaklata Barua"],
    ["the first Chief Minister of Assam, given the Bharat Ratna in 1999", "Gopinath Bordoloi"], ["the singer given the Bharat Ratna in 2019", "Bhupen Hazarika"],
    ["the maker of the first Assamese film", "Jyoti Prasad Agarwala"], ["the poet who wrote O Mur Apunar Desh", "Lakshminath Bezbaroa"]] },
  { id: "assam-places", subject: "Assam", noBluff: true, ask: k => `Which place in Assam is known for ${k}?`, why: (k, v) => `${v} is known for ${k}.`, rows: [
    ["muga silk weaving", "Sualkuchi"], ["Asia's oldest working oil refinery", "Digboi"], ["the burial mounds of the Ahom kings", "Charaideo"], ["the satras on a large river island", "Majuli"],
    ["the Kamakhya temple", "Guwahati"], ["the Rang Ghar", "Sivasagar"], ["Agnigarh hill", "Tezpur"], ["the birthplace of Sankardeva", "Bordowa"]] },

  { id: "same", subject: "English", noBluff: true, ask: k => `Choose the word closest in meaning to "${k}".`, why: (k, v) => `"${k}" means ${v}.`, rows: [
    ["abundant", "plentiful"], ["candid", "frank"], ["diligent", "hardworking"], ["ephemeral", "short-lived"], ["frugal", "thrifty"], ["lucid", "clear"], ["obsolete", "outdated"],
    ["reluctant", "unwilling"], ["tranquil", "calm"], ["arrogant", "haughty"], ["genuine", "authentic"], ["novice", "beginner"], ["superficial", "shallow"],
    ["verbose", "wordy"], ["adversity", "misfortune"], ["conceal", "hide"], ["feeble", "weak"], ["audacious", "daring"], ["enormous", "huge"], ["commence", "begin"], ["mitigate", "lessen"]] },
  { id: "opposite", subject: "English", noBluff: true, ask: k => `Choose the word opposite in meaning to "${k}".`, why: (k, v) => `The opposite of "${k}" is "${v}".`, rows: [
    ["abundant", "scarce"], ["benevolent", "cruel"], ["ephemeral", "permanent"], ["hostile", "amicable"], ["lucid", "obscure"], ["prudent", "reckless"], ["reluctant", "eager"],
    ["vivid", "dull"], ["arrogant", "humble"], ["concise", "lengthy"], ["enormous", "tiny"], ["genuine", "fake"], ["novice", "expert"], ["rigid", "flexible"], ["superficial", "profound"],
    ["weary", "refreshed"], ["conceal", "reveal"], ["feeble", "strong"], ["commence", "conclude"], ["opaque", "transparent"]] },
  { id: "oneword", subject: "English", ask: k => `Choose one word for: ${k}.`, why: (k, v) => `${v[0].toUpperCase() + v.slice(1)}: ${k}.`, claim: (k, v) => `The word for ${k} is "${v}".`, rows: [
    ["a person who loves books", "bibliophile"], ["a person who hates mankind", "misanthrope"], ["government by a small group", "oligarchy"], ["the killing of a king", "regicide"],
    ["a person who speaks many languages", "polyglot"], ["the study of birds", "ornithology"], ["the study of insects", "entomology"], ["the fear of heights", "acrophobia"],
    ["the fear of closed spaces", "claustrophobia"], ["something that cannot be avoided", "inevitable"], ["writing that cannot be read", "illegible"], ["a person who does not believe in God", "atheist"],
    ["a speech made without preparation", "extempore"], ["a place where bees are kept", "apiary"], ["a place where birds are kept", "aviary"], ["repeated word for word", "verbatim"]] },
  { id: "idioms", subject: "English", ask: k => `What does the idiom "${k}" mean?`, why: (k, v) => `"${k}" means ${v}.`, rows: [
    ["once in a blue moon", "very rarely"], ["spill the beans", "to give away a secret"], ["burn the midnight oil", "to work late into the night"], ["a piece of cake", "something very easy"],
    ["under the weather", "slightly ill"], ["beat around the bush", "to avoid the main point"], ["cost an arm and a leg", "to be very expensive"], ["at the eleventh hour", "at the last moment"],
    ["turn a blind eye", "to ignore something on purpose"], ["break the ice", "to start a friendly talk"], ["a white elephant", "a costly thing of little use"], ["bury the hatchet", "to end a quarrel"],
    ["face the music", "to accept the result of your actions"], ["read between the lines", "to find a hidden meaning"], ["throw in the towel", "to give up"]] }
];

const SPELLING = [
  ["accommodation", "accomodation", "acommodation", "accommodetion"], ["committee", "comittee", "commitee", "committe"], ["embarrass", "embarass", "embarras", "emberrass"],
  ["occurrence", "occurence", "occurrance", "ocurrence"], ["separate", "seperate", "separete", "saperate"], ["privilege", "priviledge", "privilage", "previlege"],
  ["maintenance", "maintainance", "maintenence", "maintanence"], ["conscience", "concience", "consience", "conscence"], ["questionnaire", "questionaire", "questionnair", "questionniare"],
  ["millennium", "millenium", "milennium", "millenniam"], ["rhythm", "rythm", "rhythem", "rhytm"], ["necessary", "neccessary", "necesary", "neccesary"],
  ["entrepreneur", "enterpreneur", "entreprenuer", "entreprenor"], ["pronunciation", "pronounciation", "pronunsiation", "pronuntiation"]
];

const ONE = [
  // English
  ["English", "Fill in the blank: Neither of the two answers ___ correct.", "is", ["are", "were", "have been"], "\"Neither of\" takes a singular verb: neither is correct."],
  ["English", "Fill in the blank: She has been working here ___ 2019.", "since", ["for", "from", "by"], "Use \"since\" with a point in time and \"for\" with a length of time."],
  ["English", "Fill in the blank: If I ___ you, I would take the test again.", "were", ["am", "was being", "will be"], "An imagined condition uses \"were\" with every subject."],
  ["English", "Fill in the blank: He is senior ___ me by two years.", "to", ["than", "from", "of"], "\"Senior\", \"junior\" and \"prefer\" take \"to\", not \"than\"."],
  ["English", "Fill in the blank: The list of selected candidates ___ published yesterday.", "was", ["were", "are", "have been"], "The subject is \"list\", which is singular."],
  ["English", "Fill in the blank: Hardly had he left ___ it started raining.", "when", ["than", "then", "that"], "\"Hardly\" pairs with \"when\". \"No sooner\" pairs with \"than\"."],
  ["English", "Fill in the blank: She is good ___ mathematics.", "at", ["in", "on", "with"], "The set phrase is \"good at\" a subject or skill."],
  ["English", "Fill in the blank: He insisted ___ paying the bill.", "on", ["for", "to", "at"], "\"Insist\" is followed by \"on\" and the -ing form."],
  ["English", "Fill in the blank: One of my friends ___ in Jorhat.", "lives", ["live", "are living", "have lived"], "The subject is \"one\", so the verb is singular."],
  ["English", "Fill in the blank: The train ___ before we reached the station.", "had left", ["has left", "leaves", "was leaving"], "The earlier of two past actions takes the past perfect."],
  ["English", "Fill in the blank: He is ___ honest man.", "an", ["a", "the", "no article"], "\"Honest\" starts with a vowel sound because the h is silent."],
  ["English", "Fill in the blank: No sooner did the bell ring ___ the students left.", "than", ["when", "then", "as"], "\"No sooner\" is followed by \"than\"."],
  ["English", "Which sentence is correct?", "He does not know the answer.", ["He do not know the answer.", "He does not knows the answer.", "He not know the answer."], "After \"does\", the main verb stays in its base form."],
  ["English", "Which sentence is correct?", "Each of the boys has a book.", ["Each of the boys have a book.", "Each of the boy has a book.", "Each of the boys are having a book."], "\"Each\" is singular, and \"of the\" is followed by a plural noun."],
  ["English", "Which sentence is correct?", "I look forward to meeting you.", ["I look forward to meet you.", "I look forward for meeting you.", "I am look forward to meeting you."], "In \"look forward to\", \"to\" is a preposition, so the -ing form follows."],
  ["English", "Which sentence is correct?", "The news is good.", ["The news are good.", "The news were good.", "These news are good."], "\"News\" is an uncountable noun and takes a singular verb."],
  ["English", "Change to passive voice: \"The clerk checked the forms.\"", "The forms were checked by the clerk.", ["The forms are checked by the clerk.", "The forms had checked by the clerk.", "The forms have been checked by the clerk."], "Simple past becomes was or were with the past participle."],
  ["English", "Change to passive voice: \"They are building a bridge.\"", "A bridge is being built by them.", ["A bridge is built by them.", "A bridge was being built by them.", "A bridge has been built by them."], "Present continuous becomes is or are being with the past participle."],
  ["English", "Change to indirect speech: He said, \"I am busy.\"", "He said that he was busy.", ["He said that he is busy.", "He said that I was busy.", "He told that he was busy."], "The pronoun and the tense both shift: \"I am\" becomes \"he was\"."],
  ["English", "Change to indirect speech: She said to me, \"Where do you live?\"", "She asked me where I lived.", ["She asked me where did I live.", "She asked me where do I live.", "She told me where I lived."], "A reported question uses the order of a statement: where I lived."],
  // General studies
  ["Polity", "Who chairs a joint sitting of both Houses of Parliament?", "The Speaker of the Lok Sabha", ["The President", "The Vice-President", "The Prime Minister"], "Article 118 leaves this to the Speaker of the Lok Sabha."],
  ["Polity", "What is the minimum age to become a member of the Rajya Sabha?", "30 years", ["21 years", "25 years", "35 years"], "It is 30 for the Rajya Sabha, 25 for the Lok Sabha and 35 for President."],
  ["Polity", "Which amendment lowered the voting age from 21 to 18?", "61st Amendment", ["42nd Amendment", "44th Amendment", "73rd Amendment"], "The 61st Amendment Act of 1988 lowered it. It took effect in 1989."],
  ["Polity", "Which amendment added the words \"socialist\" and \"secular\" to the Preamble?", "42nd Amendment", ["24th Amendment", "44th Amendment", "52nd Amendment"], "The 42nd Amendment of 1976 added \"socialist\", \"secular\" and \"integrity\"."],
  ["Polity", "The basic structure doctrine comes from which case?", "Kesavananda Bharati case", ["Golaknath case", "Minerva Mills case", "Maneka Gandhi case"], "The Supreme Court set it out in Kesavananda Bharati v. State of Kerala in 1973."],
  ["Polity", "Who was the chairman of the Drafting Committee of the Constitution?", "B. R. Ambedkar", ["Rajendra Prasad", "Jawaharlal Nehru", "B. N. Rau"], "Rajendra Prasad presided over the Constituent Assembly. Ambedkar chaired the Drafting Committee."],
  ["History", "Who founded the Maurya Empire?", "Chandragupta Maurya", ["Ashoka", "Bindusara", "Bimbisara"], "He overthrew the Nandas around 321 BCE, guided by Chanakya."],
  ["History", "Who was the Governor-General when sati was banned in 1829?", "Lord William Bentinck", ["Lord Dalhousie", "Lord Cornwallis", "Lord Wellesley"], "Bentinck passed the regulation with the support of Raja Ram Mohan Roy."],
  ["History", "Who gave the slogan \"Do or Die\"?", "Mahatma Gandhi", ["Subhas Chandra Bose", "Bhagat Singh", "Bal Gangadhar Tilak"], "Gandhi gave it at the start of the Quit India Movement in August 1942."],
  ["History", "Which Mughal emperor built the Taj Mahal?", "Shah Jahan", ["Akbar", "Jahangir", "Aurangzeb"], "He built it at Agra in memory of Mumtaz Mahal."],
  ["History", "Which Harappan site is in the Kutch district of Gujarat?", "Dholavira", ["Kalibangan", "Banawali", "Mohenjo-daro"], "Dholavira became a World Heritage Site in 2021."],
  ["Geography", "Which is the longest river of peninsular India?", "Godavari", ["Krishna", "Narmada", "Kaveri"], "The Godavari is about 1,465 km long and is often called the Dakshin Ganga."],
  ["Geography", "Which line of latitude passes through the middle of India?", "Tropic of Cancer", ["Equator", "Tropic of Capricorn", "Arctic Circle"], "The Tropic of Cancer, at about 23.5° N, crosses eight Indian states."],
  ["Geography", "Which is the highest peak wholly or partly in India?", "Kangchenjunga", ["Nanda Devi", "Kamet", "Anamudi"], "Kangchenjunga, 8,586 m, is on the border of Sikkim and Nepal."],
  ["Geography", "Which soil is best suited to growing cotton?", "Black soil", ["Laterite soil", "Alluvial soil", "Desert soil"], "Black soil, or regur, holds moisture well."],
  ["Geography", "Which country has the longest land border with India?", "Bangladesh", ["China", "Pakistan", "Nepal"], "The border with Bangladesh is about 4,096 km long."],
  ["Science", "Which gas do plants take in for photosynthesis?", "Carbon dioxide", ["Oxygen", "Nitrogen", "Hydrogen"], "Plants use carbon dioxide and water, with sunlight, to make glucose and release oxygen."],
  ["Science", "Which part of the cell is called its powerhouse?", "Mitochondria", ["Ribosome", "Nucleus", "Golgi body"], "Mitochondria make ATP, which the cell uses for energy."],
  ["Science", "Which layer of the atmosphere holds most of the ozone?", "Stratosphere", ["Troposphere", "Mesosphere", "Thermosphere"], "The ozone layer lies mostly 15 to 35 km above the ground."],
  ["Science", "Which blood group is called the universal donor of red cells?", "O negative", ["AB positive", "A positive", "B negative"], "O negative red cells have no A, B or Rh antigens."],
  ["Science", "Which lens corrects short-sightedness (myopia)?", "Concave lens", ["Convex lens", "Cylindrical lens", "Bifocal lens"], "A concave lens spreads light so that the image falls on the retina."],
  ["Science", "Sound cannot travel through which of these?", "Vacuum", ["Water", "Steel", "Air"], "Sound needs a medium because it is a mechanical wave."],
  ["Economy", "Who sets the repo rate in India?", "The Monetary Policy Committee of the RBI", ["The Finance Ministry", "SEBI", "NITI Aayog"], "The six-member committee was set up in 2016 under the RBI Act."],
  ["Economy", "Which tax was brought in by the 101st Constitutional Amendment?", "Goods and Services Tax", ["Income tax", "Customs duty", "Wealth tax"], "GST started on 1 July 2017."],
  ["Economy", "Which body regulates the stock market in India?", "SEBI", ["RBI", "IRDAI", "NABARD"], "SEBI got its legal powers through the SEBI Act of 1992."],
  ["Economy", "What does a rise in the general price level over time mean?", "Inflation", ["Deflation", "Recession", "Devaluation"], "Inflation means that the same money buys less."],
  ["Banking", "For how long is a cheque valid from its date?", "3 months", ["1 month", "6 months", "12 months"], "The RBI cut it from 6 months to 3 months from 1 April 2012."],
  ["Banking", "Where is the head office of the Reserve Bank of India?", "Mumbai", ["New Delhi", "Kolkata", "Chennai"], "It moved from Calcutta to Bombay in 1937."],
  ["Banking", "In which year was the Reserve Bank of India set up?", "1935", ["1921", "1947", "1949"], "It started on 1 April 1935 and was nationalised in 1949."],
  ["Banking", "Which bank mainly supports farming and rural development?", "NABARD", ["SIDBI", "EXIM Bank", "National Housing Bank"], "NABARD was set up in July 1982."],
  ["Culture", "Bihu is the main festival of which state?", "Assam", ["Odisha", "Tripura", "Nagaland"], "There are three Bihus: Rongali, Kongali and Bhogali."],
  ["Culture", "The Hornbill Festival is held in which state?", "Nagaland", ["Mizoram", "Manipur", "Meghalaya"], "It is held at Kisama, near Kohima, in the first days of December."],
  // Assam
  ["Assam", "How many seats does the Assam Legislative Assembly have?", "126", ["119", "120", "140"], "Assam has 126 Assembly seats, 14 Lok Sabha seats and 7 Rajya Sabha seats."],
  ["Assam", "What is the state bird of Assam?", "White-winged wood duck", ["Hornbill", "Hargila", "Peacock"], "It is called deo hanh in Assamese."],
  ["Assam", "What is the state tree of Assam?", "Hollong", ["Agar", "Sal", "Bamboo"], "The hollong is a tall tree of the rainforests of upper Assam."],
  ["Assam", "What is the state flower of Assam?", "Foxtail orchid", ["Lotus", "Nahor", "Rhododendron"], "It is called kopou phool and is worn during Rongali Bihu."],
  ["Assam", "The Bhupen Hazarika Setu is built over which river?", "Lohit", ["Subansiri", "Dhansiri", "Manas"], "The 9.15 km bridge joins Dhola and Sadiya. It opened in 2017."],
  ["Assam", "The Bogibeel Bridge joins Dibrugarh with which district?", "Dhemaji", ["Majuli", "Lakhimpur", "Tinsukia"], "The rail and road bridge opened in December 2018."],
  ["Assam", "Who built the Rang Ghar?", "Pramatta Singha", ["Rudra Singha", "Gadadhar Singha", "Sukaphaa"], "The present structure was built in the 1740s. Ahom kings watched sports from it."],
  ["Assam", "Who was the first person from Assam to receive the Jnanpith Award?", "Birendra Kumar Bhattacharya", ["Mamoni Raisom Goswami", "Nilmani Phookan", "Homen Borgohain"], "He received it in 1979 for the novel Mrityunjay."],
  ["Assam", "In which year did Majuli become a district?", "2016", ["2001", "2011", "2019"], "It was India's first river island district."],
  ["Assam", "The Jonbeel Mela is known for what?", "Trade by barter", ["Boat races", "Elephant sale", "Silk weaving"], "It is held near Jagiroad in Morigaon district every January."],
  ["Assam", "Which wetland near Guwahati is a Ramsar site?", "Deepor Beel", ["Son Beel", "Chandubi Lake", "Maguri Beel"], "It became Assam's first Ramsar site in 2002."],
  ["Assam", "What were the historical chronicles of the Ahoms called?", "Buranjis", ["Satras", "Borgeets", "Charitputhis"], "They were first written in Tai Ahom and later in Assamese."],
  ["Assam", "Which revolt weakened the Ahom kingdom in the late 1700s?", "Moamoria rebellion", ["Phulaguri uprising", "Patharughat uprising", "Khasi uprising"], "It began in 1769 and lasted, in phases, into the early 1800s."],
  ["Assam", "Bodoland Territorial Region is run under which Schedule of the Constitution?", "Sixth Schedule", ["Fifth Schedule", "Seventh Schedule", "Ninth Schedule"], "Karbi Anglong and Dima Hasao are also Sixth Schedule areas."],
  ["Assam", "Assamese was given classical language status in which year?", "2024", ["2013", "2019", "2021"], "The Union Cabinet approved it in October 2024, with Bengali, Marathi, Pali and Prakrit."]
];

const TWO = ["1 only", "2 only", "Both 1 and 2", "Neither 1 nor 2"];
const HOW = ["Only one", "Only two", "All three", "None"];
// [subject, stem, statements, options, index of the right option, why]
const STATE = [
  ["Polity", "Consider these statements about Money Bills:", ["A Money Bill can be introduced only in the Lok Sabha.", "The Rajya Sabha can reject a Money Bill."], TWO, 0, "The Rajya Sabha can only suggest changes, and must return the Bill within 14 days (Article 109)."],
  ["Polity", "Consider these statements about the anti-defection law:", ["It was added to the Constitution by the 52nd Amendment.", "The presiding officer's decision cannot be reviewed by any court."], TWO, 0, "In Kihoto Hollohan (1992) the Supreme Court held that the decision is open to judicial review."],
  ["Polity", "Consider these statements about fundamental duties:", ["They were added after the Swaran Singh Committee's report.", "A citizen can go straight to the Supreme Court to enforce them."], TWO, 0, "They came with the 42nd Amendment. Courts cannot enforce them the way they enforce fundamental rights."],
  ["Polity", "Consider these statements about ordinances of the President:", ["They cannot be made when both Houses are in session.", "They lapse six weeks after Parliament meets again unless they are approved."], TWO, 2, "Both come from Article 123."],
  ["Polity", "Consider these statements about the Comptroller and Auditor General:", ["The CAG is appointed by the President.", "The CAG can take another central government post after leaving office."], TWO, 0, "Article 148(4) bars any further office under the Union or a state."],
  ["Polity", "Consider these statements about the Finance Commission:", ["The President sets it up every five years, or earlier.", "Its recommendations are binding on the Union government."], TWO, 0, "Article 280 sets it up. Its advice is not binding."],
  ["Polity", "How many of these powers belong to the Rajya Sabha?", ["Letting Parliament make a law on a State List subject, by a two-thirds vote", "Allowing a new All India Service to be created", "Removing the Council of Ministers by a no-confidence motion"], HOW, 1, "The first is Article 249 and the second is Article 312. Only the Lok Sabha can vote out the government."],
  ["Polity", "Consider these statements about writs:", ["The Supreme Court can issue writs under Article 32 only to enforce fundamental rights.", "High Courts can issue writs for other legal rights as well."], TWO, 2, "Article 226 gives High Courts the wider power."],
  ["Polity", "In how many of these states does the Sixth Schedule apply to tribal areas?", ["Nagaland", "Mizoram", "Tripura"], HOW, 1, "It covers Assam, Meghalaya, Tripura and Mizoram."],
  ["Polity", "Consider these statements about panchayats under the 73rd Amendment:", ["At least one-third of the seats are reserved for women.", "A candidate must be at least 25 years old."], TWO, 0, "The minimum age is 21 (Article 243F)."],
  ["Polity", "Consider these statements about emergencies:", ["Parliament must approve a national emergency within one month.", "Parliament must approve President's Rule within two months."], TWO, 2, "The one-month limit for a national emergency came with the 44th Amendment."],
  ["History", "Which is the correct order, earliest first?", ["Chauri Chaura incident", "Champaran Satyagraha", "Dandi March", "Rowlatt Satyagraha"], ["2, 4, 1, 3", "2, 1, 4, 3", "4, 2, 1, 3", "4, 2, 3, 1"], 0, "Champaran 1917, Rowlatt 1919, Chauri Chaura 1922, Dandi 1930."],
  ["History", "Consider these statements about the Government of India Act, 1935:", ["It gave autonomy to the provinces.", "It brought dyarchy to the provinces for the first time."], TWO, 0, "Provincial dyarchy came with the 1919 Act. The 1935 Act ended it."],
  ["History", "How many of these are true of the Harappan civilisation?", ["Dholavira had a planned system to store water.", "Lothal is known for its dockyard.", "Iron tools were in wide use."], HOW, 1, "It was a Bronze Age civilisation, so iron was not in use."],
  ["History", "Consider these statements about Ashoka's inscriptions:", ["Most of them are in Prakrit.", "Kharosthi script was used for some in the north-west."], TWO, 2, "Most are in Prakrit in Brahmi script. Shahbazgarhi and Mansehra use Kharosthi."],
  ["History", "Consider these statements about the Gupta period:", ["The Allahabad Pillar inscription praises Samudragupta.", "It was composed by Harishena."], TWO, 2, "Harishena, a court poet, composed the prashasti."],
  ["History", "Consider these statements about the Gandhi-Irwin Pact of 1931:", ["Congress agreed to attend the Second Round Table Conference.", "The government agreed to free political prisoners not convicted of violence."], TWO, 2, "Both were terms of the pact signed in March 1931."],
  ["Geography", "Consider these statements about the Ghats:", ["The Western Ghats are more continuous than the Eastern Ghats.", "The Eastern Ghats are higher on average."], TWO, 0, "The Western Ghats are higher. Rivers flowing east cut the Eastern Ghats into parts."],
  ["Geography", "Consider these statements about the Narmada and the Tapi:", ["Both flow west into the Arabian Sea.", "Both form large deltas at the mouth."], TWO, 0, "They flow through rift valleys and form estuaries, not deltas."],
  ["Geography", "Through how many of these states does the Tropic of Cancer pass?", ["Tripura", "Mizoram", "Manipur"], HOW, 1, "In the North-East it passes through Tripura and Mizoram only."],
  ["Geography", "Consider these statements about laterite soil:", ["It forms where heavy rain washes out the soil.", "It is naturally rich in nitrogen and lime."], TWO, 0, "Leaching leaves iron and aluminium and removes lime and silica."],
  ["Geography", "Consider these statements about El Niño:", ["It is a warming of the central and eastern equatorial Pacific.", "It has led to drought in India every time."], TWO, 0, "It raises the risk of a weak monsoon but does not always cause one. 1997 was close to normal."],
  ["Geography", "How many of these statements about the Brahmaputra are correct?", ["It is called the Yarlung Tsangpo in Tibet.", "It enters India in Arunachal Pradesh.", "Its main channel is called the Jamuna in Bangladesh."], HOW, 2, "All three are correct. In Arunachal Pradesh it is called the Siang."],
  ["Economy", "Consider these statements about the repo rate:", ["It is the rate at which the RBI lends short-term money to banks against securities.", "A rise in the repo rate usually makes loans cheaper."], TWO, 0, "A higher repo rate raises banks' costs, so loans usually cost more."],
  ["Economy", "Consider these statements about deficits:", ["Fiscal deficit is total spending minus total receipts other than borrowing.", "Primary deficit is fiscal deficit minus interest payments."], TWO, 2, "Both are the standard definitions used in the Union Budget."],
  ["Economy", "Consider these statements about price indices:", ["The RBI's inflation target is based on the Consumer Price Index.", "The Wholesale Price Index includes services."], TWO, 0, "The WPI covers goods only."],
  ["Economy", "Consider these statements about the GST Council:", ["It was set up under the 101st Amendment.", "The Union Finance Minister chairs it."], TWO, 2, "It is set up under Article 279A."],
  ["Economy", "Consider these statements about the Cash Reserve Ratio:", ["Banks keep it as cash with the RBI.", "The RBI pays interest on it."], TWO, 0, "The RBI pays no interest on CRR balances."],
  ["Environment", "How many of these statements about the Ramsar Convention are correct?", ["It is about protecting wetlands.", "It was signed in Iran in 1971.", "Deepor Beel in Assam is a Ramsar site."], HOW, 2, "All three are correct."],
  ["Environment", "Consider these statements about the Montreal Protocol:", ["It is about substances that harm the ozone layer.", "Its Kigali Amendment aims to cut the use of HFCs."], TWO, 2, "HFCs do not harm ozone much, but they are strong greenhouse gases."],
  ["Environment", "Consider these statements about blue carbon:", ["It is carbon stored in coastal and marine ecosystems.", "Mangroves and seagrass store it."], TWO, 2, "Salt marshes store it too."],
  ["Science", "How many of these statements about Aditya-L1 are correct?", ["It studies the Sun from near the L1 point.", "L1 is about 1.5 million km from Earth.", "It was launched by an LVM3 rocket."], HOW, 1, "It was launched by PSLV-C57 in September 2023."],
  ["Science", "Consider these statements about mRNA vaccines:", ["They contain a weakened live virus.", "They tell cells to make a protein that the body learns to fight."], TWO, 1, "They carry genetic instructions, not a virus."],
  ["Assam", "How many of these statements about the Battle of Saraighat are correct?", ["It was fought in 1671.", "Lachit Borphukan led the Ahom army.", "Raja Ram Singh led the Mughal army."], HOW, 2, "All three are correct. It was a naval battle on the Brahmaputra at Guwahati."],
  ["Assam", "Consider these statements about the Treaty of Yandabo:", ["It ended the First Anglo-Burmese War.", "It was signed in 1826."], TWO, 2, "It ended Burmese control over Assam and opened the way for British rule."],
  ["Assam", "Consider these statements about Sattriya:", ["It began in the satras under Srimanta Sankardeva.", "It was recognised as a classical dance in 2000."], TWO, 2, "The Sangeet Natak Akademi recognised it in 2000."],
  ["Assam", "Consider these statements about Kaziranga:", ["It became a World Heritage Site in 1985.", "It was made a tiger reserve before it was made a national park."], TWO, 0, "It became a national park in 1974 and a tiger reserve in 2006."],
  ["Assam", "Consider these statements about the Assam Accord:", ["It was signed on 15 August 1985.", "It called for foreigners who came on or after 25 March 1971 to be detected and expelled."], TWO, 2, "It ended the six-year Assam Movement."],
  ["Assam", "Consider these statements about the Charaideo Moidams:", ["They are burial mounds of Ahom royalty.", "They became a World Heritage Site in 2024."], TWO, 2, "They are the first cultural World Heritage Site in North-East India."],
  ["Assam", "How many of these join the Brahmaputra from the north bank?", ["Subansiri", "Jia Bhoroli", "Kopili"], HOW, 1, "The Kopili joins from the south bank."],
  ["Assam", "Consider these statements about the Phulaguri uprising:", ["It was a peasant uprising in Nagaon district.", "It followed a ban on growing poppy and talk of new taxes."], TWO, 2, "It took place in October 1861."]
];

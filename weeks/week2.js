/* ============================================================
   포디의 영어 퀘스트 · Week 2
   ------------------------------------------------------------
   학교 구석구석 — 매점 · 체육관 · 도서관 · 미술 동아리 · 현장학습
   1주차(week1.js)와 같은 구조입니다.
   ============================================================ */
window.PODI_WEEKS = window.PODI_WEEKS || {};

window.PODI_WEEKS['week2'] = {
  id: 'week2',
  number: 2,
  label: '2주차',
  title: '학교 구석구석',
  titleEn: 'Around the School',
  intro: '태국 국제학교 2주차. 매점에서 간식을 사고, 체육관에서 공을 주고받고, 도서관에서 책을 빌리고, 방과후 미술 동아리에서 그림을 그리고, 현장학습 날 박물관에 다녀와요.',
  goal: '이번 주 목표 · 학교 곳곳에서 필요한 말을 영어로 하기',
  phrasesTarget: 24,

  stages: [
    /* ---------------------------------------------------------- STAGE 1 */
    {
      id: 'w2s1',
      no: 1,
      title: '매점에서 간식 사기',
      titleEn: 'Snack Shop — Buying a Snack',
      place: '매점 Snack Shop',
      emoji: '🍌',
      image: 'assets/week2-stage1.jpg',
      scene: '점심 전 쉬는 시간. 매점 앞에 친구들이 줄을 서 있어요. 포디는 바나나 우유와 샌드위치를 사고 싶어요. 지갑에는 50밧 지폐 한 장이 들어 있어요. 매점 아주머니가 환하게 웃으며 물어요.',
      learn: ['Can I have a banana milk, please?', 'How much is it?', 'Here you are. I have 50 baht.', "Yes, that's fine. Thank you!"],
      turns: [
        {
          id: 'w2s1t1',
          pt: 'order',
          gen: { en: 'Sure! A banana milk and a sandwich. Anything else?', ko: '그래! 바나나 우유하고 샌드위치구나. 더 필요해?' },
          speaker: 'Shop Auntie',
          avatar: '🧑‍🍳',
          npc: 'Hi, sweetie! What would you like?',
          npcKo: '안녕, 얘야! 뭐 먹을래?',
          choices: [
            {
              en: 'Can I have a banana milk and a sandwich, please?',
              ko: '바나나 우유하고 샌드위치 하나 주세요.',
              good: true,
              reply: 'Sure! A banana milk and a sandwich. Anything else?',
              replyKo: '그래! 바나나 우유하고 샌드위치구나. 더 필요해?',
              tip: "주문할 때는 'Can I have ~, please?'가 가장 자연스러워요. 한국어 '주세요'를 'Give me'로 옮기면 명령처럼 들려요."
            },
            {
              en: 'Banana milk.',
              ko: '바나나 우유.',
              good: false,
              reply: 'Banana milk? Okay... And anything else?',
              replyKo: '바나나 우유? 그래… 더는?',
              tip: "단어 하나보다 문장으로! 'Can I have a banana milk, please?'라고 말해 보세요."
            },
            {
              en: 'I want banana milk.',
              ko: '나 바나나 우유 원해.',
              good: false,
              reply: 'Oh, you want a banana milk? Okay... Here you go.',
              replyKo: '아, 바나나 우유 원하는구나? 그래… 여기.',
              tip: "'I want ~'도 통하지만, 가게에서는 'Can I have ~, please?'가 더 공손해요."
            }
          ]
        },
        {
          id: 'w2s1t2',
          pt: 'price',
          gen: { en: "A banana milk is 20 baht, and a sandwich is 25 baht. That's 45 baht.", ko: '바나나 우유는 20밧, 샌드위치는 25밧이야. 다 해서 45밧이야.' },
          speaker: 'Shop Auntie',
          avatar: '🧑‍🍳',
          npc: 'Your banana milk and sandwich are ready. Anything else?',
          npcKo: '바나나 우유하고 샌드위치 나왔어. 더 필요한 거 있어?',
          choices: [
            {
              en: 'No, thank you. How much is it?',
              ko: '아니요, 괜찮아요. 얼마예요?',
              good: true,
              reply: "A banana milk is 20 baht, and a sandwich is 25 baht. That's 45 baht.",
              replyKo: '바나나 우유는 20밧, 샌드위치는 25밧이야. 다 해서 45밧이야.',
              tip: "값을 물을 때는 'How much is it?'이에요. 물건이 여러 개면 'How much are they?'라고 해요."
            },
            {
              en: 'How much money?',
              ko: '얼마 돈?',
              good: false,
              reply: "How much? It's 45 baht.",
              replyKo: '얼마냐고? 45밧이야.',
              tip: "'How much money?'도 뜻은 통하지만, 'How much is it?'이 자연스러워요."
            },
            {
              en: 'It is how much?',
              ko: '그거 얼마야?',
              good: false,
              reply: "It's 45 baht.",
              replyKo: '45밧이야.',
              tip: "영어에서는 의문사를 맨 앞에! 'How much is it?'이에요."
            }
          ]
        },
        {
          id: 'w2s1t3',
          pt: 'pay',
          gen: { en: 'Thank you! Oh dear, I only have a 10-baht coin. Do you have 5 baht?', ko: '고마워! 이런, 나 10밧 동전밖에 없네. 5밧 있어?' },
          speaker: 'Shop Auntie',
          avatar: '🧑‍🍳',
          npc: "That's 45 baht, please.",
          npcKo: '45밧이에요.',
          choices: [
            {
              en: 'Here you are. I have 50 baht.',
              ko: '여기요. 50밧 있어요.',
              good: true,
              reply: 'Thank you! Oh dear, I only have a 10-baht coin. Do you have 5 baht?',
              replyKo: '고마워! 이런, 나 10밧 동전밖에 없네. 5밧 있어?',
              tip: "물건을 건넬 때 'Here you are.'를 쓰고, 가진 돈을 말할 때는 'I have 50 baht.'예요."
            },
            {
              en: 'Money.',
              ko: '돈.',
              good: false,
              reply: 'Oh, here is 50 baht? Thank you!',
              replyKo: '아, 여기 50밧이구나? 고마워!',
              tip: "'Here you are.' 한 마디로 돈을 건넬 수 있어요. 'Here you are. I have 50 baht.'"
            },
            {
              en: 'Fifty.',
              ko: '50.',
              good: false,
              reply: 'Fifty baht? Got it. Thank you!',
              replyKo: '50밧? 알았어. 고마워!',
              tip: "숫자만 말하지 말고 'Here is 50 baht.'처럼 문장으로 말해요."
            }
          ]
        },
        {
          id: 'w2s1t4',
          pt: 'offer',
          gen: { en: 'Here you are! Enjoy your snack, Podi.', ko: '여기! 간식 맛있게 먹어, 포디.' },
          negEn: 'Oh, okay. Wait a minute, I will find some coins for you.', negKo: '아, 그래. 잠깐만, 동전 좀 찾아볼게.',
          speaker: 'Shop Auntie',
          avatar: '🧑‍🍳',
          npc: "Sorry, I'm out of 5-baht coins. Is a 5-baht candy okay instead?",
          npcKo: '미안, 5밧 동전이 다 떨어졌어. 대신 5밧 사탕으로 해도 될까?',
          choices: [
            {
              en: "Yes, that's fine. Thank you!",
              ko: '네, 괜찮아요. 고마워요!',
              good: true,
              reply: 'Here you are! Enjoy your snack, Podi.',
              replyKo: '여기! 간식 맛있게 먹어, 포디.',
              tip: "제안을 기쁘게 받을 때는 'Yes, that's fine. Thank you!'면 충분해요."
            },
            {
              en: 'No. Give me money.',
              ko: '싫어. 돈 내놔.',
              good: false,
              reply: 'Oh... I only have candy today. Sorry.',
              replyKo: '아… 오늘은 사탕밖에 없어. 미안해.',
              tip: "'No. Give me money.'는 무례하게 들려요. 'No, thank you. I need the coins.'처럼 정중하게 말해요."
            },
            {
              en: 'Candy?',
              ko: '사탕?',
              good: false,
              reply: 'Yes, a candy! Orange or strawberry?',
              replyKo: '응, 사탕! 오렌지 아니면 딸기?',
              tip: "되묻기만 하면 대화가 이어지지 않아요. 'Yes, that's fine!'로 분명하게 답해요."
            }
          ]
        },
        {
          id: 'w2s1t5',
          pt: 'goodbye',
          gen: { en: "You're welcome! Let's hurry!", ko: '천만에! 서두르자!' },
          speaker: 'Mali',
          avatar: '👧',
          npc: "The bell is going to ring! Let's go back to class.",
          npcKo: '종이 곧 울린다! 교실로 돌아가자.',
          choices: [
            {
              en: "Okay, let's go! Thanks for waiting with me, Mali.",
              ko: '그래, 가자! 나랑 같이 기다려줘서 고마워, 말리.',
              good: true,
              reply: "You're welcome! Let's hurry!",
              replyKo: '천만에! 서두르자!',
              tip: "친구에게 고마움을 말할 때는 'Thanks for -ing'를 쓰면 아주 자연스러워요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay! Hurry!',
              replyKo: '알았어! 서두르자!',
              tip: "'Okay'만보다 'Okay, let's go!'처럼 함께 가자는 말을 붙이면 좋아요."
            },
            {
              en: 'Bye.',
              ko: '바이.',
              good: false,
              reply: 'Bye? We are going to class together! This way!',
              replyKo: '바이? 우린 같이 교실 가는 거야! 이쪽이야!',
              tip: '같이 돌아가자는 말에는 "Okay, let\'s go together!"라고 답해요.'
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 2 */
    {
      id: 'w2s2',
      no: 2,
      title: '체육 시간, 패스!',
      titleEn: 'PE Class — Pass It!',
      place: '체육관 Gym',
      emoji: '⚽',
      image: 'assets/week2-stage2.jpg',
      scene: '체육 시간. Mr. Ben이 반을 파인애플 팀과 망고 팀으로 나눠요. 포디는 처음 하는 농구가 조금 떨리지만, 친구들이 먼저 패스를 건네요. 운동장에는 웃음소리와 응원 소리가 가득해요.',
      learn: ["It's my turn!", 'Pass me the ball, please.', 'Good job! Nice shot!', 'Are you okay? Do you need help?'],
      turns: [
        {
          id: 'w2s2t1',
          pt: 'turn',
          gen: { en: 'Great! Here is the ball, Podi.', ko: '좋아! 포디, 여기 공이야.' },
          speaker: 'Mr. Ben',
          avatar: '👨‍🏫',
          npc: 'Okay, team pineapple! Who wants to go first?',
          npcKo: '좋아, 파인애플 팀! 먼저 할 사람?',
          choices: [
            {
              en: "It's my turn! Please pass me the ball.",
              ko: '내 차례야! 공 좀 나한테 패스해 줘.',
              good: true,
              reply: 'Great! Here is the ball, Podi.',
              replyKo: '좋아! 포디, 여기 공이야.',
              tip: "차례를 말할 때는 'It's my turn!'이에요. 'Please pass me the ball.'을 붙이면 대화가 이어져요."
            },
            {
              en: 'Me!',
              ko: '나!',
              good: false,
              reply: 'You? Okay, here you go!',
              replyKo: '너? 그래, 여기!',
              tip: "한 단어보다 'It's my turn!' 한 문장으로 말해 보세요."
            },
            {
              en: 'My turn?',
              ko: '내 차례?',
              good: false,
              reply: 'Yes, you are next! Here is the ball.',
              replyKo: '응, 네가 다음이야! 여기 공.',
              tip: "확실할 때는 물음표 대신 느낌표로! 'It's my turn!'이라고 말해요."
            }
          ]
        },
        {
          id: 'w2s2t2',
          pt: 'pass',
          gen: { en: 'Here it goes! Nice catch!', ko: '간다! 잘 잡았어!' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'Podi, are you ready? Here comes the ball!',
          npcKo: '포디, 준비됐어? 공 간다!',
          choices: [
            {
              en: "Yes, I'm ready! Pass it to me!",
              ko: '응, 준비됐어! 나한테 패스해!',
              good: true,
              reply: 'Here it goes! Nice catch!',
              replyKo: '간다! 잘 잡았어!',
              tip: "공을 받을 준비가 됐다고 말할 때는 'I'm ready!'를 써요. 'Pass it to me!'는 '나한테 패스해!'라는 뜻이에요."
            },
            {
              en: 'Yes.',
              ko: '응.',
              good: false,
              reply: '(The ball flies past her) Oh no, Podi! Look out!',
              replyKo: '(공이 포디를 지나쳐 날아간다) 이런, 포디! 조심해!',
              tip: "'Yes.'만 하면 준비된 느낌이 부족해요. 'Yes, I'm ready!'라고 말해요."
            },
            {
              en: 'Ball!',
              ko: '공!',
              good: false,
              reply: 'Yes, the ball! Catch it!',
              replyKo: '응, 공! 잡아!',
              tip: "'Pass it to me!'처럼 상대에게 무엇을 해 달라고 말해 보세요."
            }
          ]
        },
        {
          id: 'w2s2t3',
          pt: 'cheer',
          gen: { en: 'Thank you! That was for our team!', ko: '고마워! 우리 팀을 위한 거였어!' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'I scored! Did you see that, Podi?',
          npcKo: '나 득점했어! 포디, 봤어?',
          choices: [
            {
              en: 'Good job! Nice shot!',
              ko: '잘했어! 멋진 슛이야!',
              good: true,
              reply: 'Thank you! That was for our team!',
              replyKo: '고마워! 우리 팀을 위한 거였어!',
              tip: "친구가 잘했을 때는 'Good job!'과 'Nice shot!'으로 마음을 전해요."
            },
            {
              en: 'Yes.',
              ko: '응.',
              good: false,
              reply: 'Yes? Ha ha, okay...',
              replyKo: '응? 하하, 그래…',
              tip: "친구가 자랑스러워하고 있어요. 'Good job!'이라고 칭찬해 주세요."
            },
            {
              en: 'I can do better.',
              ko: '난 더 잘할 수 있는데.',
              good: false,
              reply: 'Oh... okay. Then show me!',
              replyKo: '아… 그래. 그럼 한번 보여 줘!',
              tip: "친구가 기뻐할 때는 먼저 함께 기뻐해 주세요. 'Good job! Nice shot!'"
            }
          ]
        },
        {
          id: 'w2s2t4',
          pt: 'care',
          gen: { en: "I'm okay. Thank you for asking, Podi.", ko: '괜찮아. 물어봐 줘서 고마워, 포디.' },
          speaker: 'Nok',
          avatar: '👧',
          npc: 'Ouch! (Nok falls down and holds her knee)',
          npcKo: '아야! (녹이 넘어져 무릎을 잡는다)',
          choices: [
            {
              en: 'Are you okay? Do you need help?',
              ko: '괜찮아? 도와줄까?',
              good: true,
              reply: "I'm okay. Thank you for asking, Podi.",
              replyKo: '괜찮아. 물어봐 줘서 고마워, 포디.',
              tip: "다친 친구에게는 'Are you okay?'와 'Do you need help?' 두 문장이면 충분해요."
            },
            {
              en: 'Oh.',
              ko: '아.',
              good: false,
              reply: '... (She tries to stand up alone)',
              replyKo: '… (혼자 일어나려고 한다)',
              tip: "'Are you okay?' 한 마디만 건네도 마음이 전해져요."
            },
            {
              en: 'Be careful!',
              ko: '조심해!',
              good: false,
              reply: 'I know... it hurts.',
              replyKo: '알아… 아파.',
              tip: "'Be careful'은 충고라서 차갑게 들려요. 먼저 'Are you okay?'로 걱정해 주세요."
            }
          ]
        },
        {
          id: 'w2s2t5',
          pt: 'offer',
          gen: { en: "Okay! Let's go, team pineapple!", ko: '좋아! 파인애플 팀, 가자!' },
          negEn: "Oh, okay! Maybe next time. Let's take a rest.", negKo: '아, 그래! 다음에 하자. 좀 쉬자.',
          speaker: 'Mr. Ben',
          avatar: '👨‍🏫',
          npc: 'Good game, everyone! Do you want to play one more game?',
          npcKo: '다들 좋은 경기였어! 한 판 더 할래?',
          choices: [
            {
              en: "Yes, I'd love to! Let's play together.",
              ko: '응, 좋아! 같이 하자.',
              good: true,
              reply: "Okay! Let's go, team pineapple!",
              replyKo: '좋아! 파인애플 팀, 가자!',
              tip: "하고 싶을 때 'Yes, I'd love to!'라고 답하면 아주 신나 보여요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay? Great! One more game!',
              replyKo: '알았어? 좋아! 한 판 더!',
              tip: "'Okay'도 괜찮지만 'Yes, I'd love to!'라고 말하면 친구가 더 신나요."
            },
            {
              en: '(Shake head and walk away)',
              ko: '(고개를 젓고 걸어간다)',
              good: false,
              reply: 'Oh... okay, see you after class.',
              replyKo: '아… 그래, 수업 끝나고 보자.',
              tip: "쉬고 싶으면 'No, thank you. I'm tired.'처럼 정중하게 말해요."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 3 */
    {
      id: 'w2s3',
      no: 3,
      title: '도서관에서 책 빌리기',
      titleEn: 'Library — Borrow a Book',
      place: '도서관 Library',
      emoji: '📚',
      image: 'assets/week2-stage3.jpg',
      scene: '점심시간 도서관. 책 냄새가 솔솔 나고, 창밖으로 야자나무가 보여요. 포디는 동물에 관한 책을 찾고 있어요. 사서 선생님이 반갑게 맞아 주시고, 말리는 재미있는 그림책을 발견했어요.',
      learn: ['Where can I find animal books?', 'May I borrow this book, please?', 'When is it due?', 'We should be quiet in the library.'],
      turns: [
        {
          id: 'w2s3t1',
          pt: 'where',
          gen: { en: 'Over there, next to the science books. Come, I will show you.', ko: '저기, 과학 책 옆에 있어. 이리 와, 보여 줄게.' },
          speaker: 'Librarian',
          avatar: '👩‍🏫',
          npc: 'Welcome to the library! Can I help you find something?',
          npcKo: '도서관에 온 걸 환영해! 뭐 찾는 거 도와줄까?',
          choices: [
            {
              en: 'Yes, please. Where can I find books about animals?',
              ko: '네, 부탁해요. 동물 책은 어디에 있어요?',
              good: true,
              reply: 'Over there, next to the science books. Come, I will show you.',
              replyKo: '저기, 과학 책 옆에 있어. 이리 와, 보여 줄게.',
              tip: "찾는 것이 있을 때는 'Where can I find ~?'라고 물어요. please를 붙이면 더 공손해요."
            },
            {
              en: 'Animals.',
              ko: '동물.',
              good: false,
              reply: 'Animals? Over there! Let me show you.',
              replyKo: '동물? 저기 있단다! 보여 줄게.',
              tip: "단어 하나보다 'Where can I find books about animals?'처럼 문장으로 물어보세요."
            },
            {
              en: 'I want animal book.',
              ko: '나 동물 책 원해.',
              good: false,
              reply: 'An animal book? They are over there.',
              replyKo: '동물 책? 저기 있단다.',
              tip: "'I want ~'도 통하지만, 'Where can I find ~?'가 도서관에서 쓰는 가장 좋은 질문이에요."
            }
          ]
        },
        {
          id: 'w2s3t2',
          pt: 'borrow',
          gen: { en: 'Of course. Please come to the desk. I will check it out for you.', ko: '그럼. 데스크로 오렴. 내가 대출해 줄게.' },
          speaker: 'Librarian',
          avatar: '👩‍🏫',
          npc: 'Here are the animal books. This one looks good!',
          npcKo: '여기 동물 책들이 있단다. 이게 좋아 보이네!',
          choices: [
            {
              en: 'May I borrow this book, please?',
              ko: '이 책 빌려도 될까요?',
              good: true,
              reply: 'Of course. Please come to the desk. I will check it out for you.',
              replyKo: '그럼. 데스크로 오렴. 내가 대출해 줄게.',
              tip: "물건을 빌릴 때는 'May I borrow ~?'를 써요. 책을 빌릴 때 아주 자주 쓰는 표현이에요."
            },
            {
              en: 'Book, please.',
              ko: '책 주세요.',
              good: false,
              reply: 'Here you are. You may borrow it for two weeks.',
              replyKo: '여기. 두 주 동안 빌릴 수 있단다.',
              tip: "'Book, please.'도 통하지만, 'May I borrow this book, please?'가 정식 표현이에요."
            },
            {
              en: 'Give me book.',
              ko: '책 내놔.',
              good: false,
              reply: 'Oh... You can borrow it, but please ask nicely.',
              replyKo: '아… 빌릴 수는 있단다. 하지만 예쁘게 물어보렴.',
              tip: "'Give me ~'는 명령처럼 들려요. 'May I borrow this book, please?'라고 말해 보세요."
            }
          ]
        },
        {
          id: 'w2s3t3',
          pt: 'due',
          gen: { en: 'It is due on Friday, two weeks from today. I will write it here.', ko: '오늘부터 두 주 뒤 금요일까지란다. 여기에 적어 둘게.' },
          speaker: 'Librarian',
          avatar: '👩‍🏫',
          npc: 'Please bring it back in two weeks.',
          npcKo: '두 주 안에 돌려놓으렴.',
          choices: [
            {
              en: 'Okay. When is it due?',
              ko: '알겠어요. 반납일이 언제예요?',
              good: true,
              reply: 'It is due on Friday, two weeks from today. I will write it here.',
              replyKo: '오늘부터 두 주 뒤 금요일까지란다. 여기에 적어 둘게.',
              tip: "반납 날짜를 물을 때는 'When is it due?'예요. 도서관에서 꼭 알아 두면 좋은 표현이에요."
            },
            {
              en: 'When return?',
              ko: '언제 반납?',
              good: false,
              reply: 'In two weeks. You can return it at this desk.',
              replyKo: '두 주 뒤에. 이 데스크에 반납하면 된단다.',
              tip: "'When is it due?' 또는 'When should I return it?'이라고 완전한 문장으로 물어요."
            },
            {
              en: 'Okay.',
              ko: '알겠어요.',
              good: false,
              reply: 'Good. The date is on this card.',
              replyKo: '그래. 날짜는 이 카드에 적혀 있단다.',
              tip: "날짜를 꼭 확인하세요. 'When is it due?'라고 물어보는 습관이 좋아요."
            }
          ]
        },
        {
          id: 'w2s3t4',
          pt: 'quiet',
          gen: { en: "Oh, sorry! You're right. I will be quiet.", ko: '아, 미안! 네 말이 맞아. 조용히 할게.' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Podi! Look at this funny book! Hahaha!',
          npcKo: '포디! 이 웃긴 책 좀 봐! 하하하!',
          choices: [
            {
              en: 'Shh! We should be quiet in the library.',
              ko: '쉿! 도서관에서는 조용히 해야 해.',
              good: true,
              reply: "Oh, sorry! You're right. I will be quiet.",
              replyKo: '아, 미안! 네 말이 맞아. 조용히 할게.',
              tip: "도서관에서는 'Shh!' 또는 'We should be quiet.'로 조용히 하자고 말해요."
            },
            {
              en: '(Laugh loudly too)',
              ko: '(같이 크게 웃는다)',
              good: false,
              reply: '(The librarian looks over and puts a finger to her lips)',
              replyKo: '(사서 선생님이 쳐다보며 입에 손가락을 댄다)',
              tip: "도서관에서는 작은 목소리로 말해요. 'We should be quiet in the library.'"
            },
            {
              en: 'Be quiet!',
              ko: '조용히 해!',
              good: false,
              reply: 'Oh! Okay, sorry...',
              replyKo: '아! 알았어, 미안…',
              tip: "'Be quiet!'는 조금 화난 것처럼 들려요. 'Shh! We should be quiet.'라고 부드럽게 말해요."
            }
          ]
        },
        {
          id: 'w2s3t5',
          pt: 'goodbye',
          gen: { en: 'You are welcome. See you next time, Podi!', ko: '천만에. 다음에 또 봐, 포디!' },
          speaker: 'Librarian',
          avatar: '👩‍🏫',
          npc: 'Did you find everything you need?',
          npcKo: '필요한 걸 다 찾았니?',
          choices: [
            {
              en: 'Yes, thank you for your help! See you next time!',
              ko: '네, 도와주셔서 고마워요! 다음에 또 봐요!',
              good: true,
              reply: 'You are welcome. See you next time, Podi!',
              replyKo: '천만에. 다음에 또 봐, 포디!',
              tip: "'Thank you for your help!'는 도움을 받았을 때 가장 좋은 감사 표현이에요."
            },
            {
              en: 'Yes.',
              ko: '네.',
              good: false,
              reply: 'Great! Have a nice day.',
              replyKo: '좋아! 좋은 하루 보내렴.',
              tip: "고마움을 말로 표현해 보세요. 'Thank you for your help!'"
            },
            {
              en: 'No.',
              ko: '아니요.',
              good: false,
              reply: 'Oh? Is there something else you need?',
              replyKo: '아? 더 필요한 게 있니?',
              tip: "다 찾았다면 'Yes, thank you!'라고 대답해요."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 4 */
    {
      id: 'w2s4',
      no: 4,
      title: '방과후 미술 동아리',
      titleEn: 'After-School Art Club',
      place: '미술실 Art Room',
      emoji: '🎨',
      image: 'assets/week2-stage4.jpg',
      scene: '방과후 활동 시간. 미술실에는 물감 냄새와 친구들의 웃음이 가득해요. 포디는 오늘 처음 미술 동아리에 가입해요. Ms. Kim이 반갑게 맞아 주고, 다라와 녹이 옆자리에 앉아 있어요.',
      learn: ['Can I join the art club?', 'I like drawing and painting.', "Let's work together!", 'Can I help you?'],
      turns: [
        {
          id: 'w2s4t1',
          pt: 'offer',
          gen: { en: "Of course! We're happy to have you, Podi.", ko: '그럼! 포디, 우리와 함께해서 기뻐.' },
          speaker: 'Ms. Kim',
          avatar: '👩‍🏫',
          npc: 'Welcome to the art club! Are you here to join us?',
          npcKo: '미술 동아리에 온 걸 환영해! 가입하러 왔니?',
          choices: [
            {
              en: 'Yes! Can I join the art club?',
              ko: '네! 미술 동아리에 들어가도 될까요?',
              good: true,
              reply: "Of course! We're happy to have you, Podi.",
              replyKo: '그럼! 포디, 우리와 함께해서 기뻐.',
              tip: "'Can I join ~?'는 동아리나 모임에 들어가고 싶을 때 쓰는 표현이에요."
            },
            {
              en: 'Yes.',
              ko: '네.',
              good: false,
              reply: 'Great! Here is your apron.',
              replyKo: '좋아! 여기 네 앞치마.',
              tip: "'Yes.'도 괜찮지만 'Can I join the art club?'이라고 물어보면 더 정확해요."
            },
            {
              en: 'Art club.',
              ko: '미술 동아리.',
              good: false,
              reply: 'Yes, this is the art club! Do you want to join?',
              replyKo: '응, 여기가 미술 동아리란다! 가입하고 싶니?',
              tip: "가입하고 싶다는 마음을 문장으로 말해요. 'Can I join the art club?'"
            }
          ]
        },
        {
          id: 'w2s4t2',
          pt: 'like',
          gen: { en: 'Wonderful! Then you will love our art club.', ko: '멋지구나! 그럼 우리 미술 동아리를 정말 좋아하게 될 거야.' },
          speaker: 'Ms. Kim',
          avatar: '👩‍🏫',
          npc: 'Tell us about yourself, Podi. What do you like?',
          npcKo: '포디, 너를 소개해 줘. 뭘 좋아하니?',
          choices: [
            {
              en: 'I like drawing and painting.',
              ko: '나는 그림 그리기와 색칠하기를 좋아해요.',
              good: true,
              reply: 'Wonderful! Then you will love our art club.',
              replyKo: '멋지구나! 그럼 우리 미술 동아리를 정말 좋아하게 될 거야.',
              tip: "'I like + -ing'로 좋아하는 활동을 말해요. 두 가지를 말할 때는 and로 이어 줘요."
            },
            {
              en: 'I like draw.',
              ko: '나는 그리기 좋아해.',
              good: false,
              reply: 'You like drawing? Great!',
              replyKo: '그리기 좋아한다고? 멋지다!',
              tip: 'like 뒤에는 동사에 -ing를 붙여요. "I like drawing."'
            },
            {
              en: 'Art.',
              ko: '미술.',
              good: false,
              reply: 'You like art? Me too!',
              replyKo: '미술 좋아해? 나도!',
              tip: "'I like art.'처럼 문장으로 말해 보세요. 좋아하는 활동을 말하면 대화가 더 이어져요."
            }
          ]
        },
        {
          id: 'w2s4t3',
          pt: 'offer',
          gen: { en: "Great idea! Let's work together!", ko: '좋은 생각이야! 우리 같이 하자!' },
          speaker: 'Dara',
          avatar: '🧒',
          npc: 'I want to make a robot poster. What about you, Podi?',
          npcKo: '나는 로봇 포스터를 만들고 싶어. 포디, 너는?',
          choices: [
            {
              en: "Let's work together! We can make a big robot.",
              ko: '우리 같이 하자! 큰 로봇을 만들 수 있어.',
              good: true,
              reply: "Great idea! Let's work together!",
              replyKo: '좋은 생각이야! 우리 같이 하자!',
              tip: "'Let's ~'는 '우리 ~하자'라는 뜻이에요. 친구와 함께 할 때 아주 좋은 표현이에요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay! Here is a big paper for us.',
              replyKo: '알았어! 우리 쓸 큰 종이 여기 있어.',
              tip: "'Let's work together!'라고 먼저 말을 걸면 친구가 더 반가워해요."
            },
            {
              en: 'Robot.',
              ko: '로봇.',
              good: false,
              reply: 'Yes, a robot! What color do you want?',
              replyKo: '응, 로봇! 무슨 색으로 할까?',
              tip: "'Let's make a robot!'처럼 문장으로 말해 보세요."
            }
          ]
        },
        {
          id: 'w2s4t4',
          pt: 'care',
          gen: { en: 'Yes, please! Thank you, Podi. You are a good friend.', ko: '응, 부탁해! 고마워, 포디. 너 정말 좋은 친구다.' },
          speaker: 'Mali',
          avatar: '👧',
          npc: "Oh no, I can't draw a horse. It looks like a potato!",
          npcKo: '이런, 나 말을 못 그리겠어. 감자처럼 보여!',
          choices: [
            {
              en: "Don't worry. Can I help you?",
              ko: '걱정 마. 내가 도와줄까?',
              good: true,
              reply: 'Yes, please! Thank you, Podi. You are a good friend.',
              replyKo: '응, 부탁해! 고마워, 포디. 너 정말 좋은 친구다.',
              tip: "친구가 어려워할 때는 'Don't worry.'로 걱정을 덜어 주고 'Can I help you?'로 도와줄 수 있어요."
            },
            {
              en: 'Yes.',
              ko: '응.',
              good: false,
              reply: 'Yes? ...Um, what did you mean?',
              replyKo: '응? …음, 무슨 뜻이야?',
              tip: "무엇을 하겠다는 뜻인지 분명하게 말해요. 'Can I help you?'"
            },
            {
              en: "It's a potato.",
              ko: '감자 맞네.',
              good: false,
              reply: 'Hey! I tried... (looks sad)',
              replyKo: '야! 나 열심히 그렸는데… (시무룩해진다)',
              tip: "실수한 친구에게는 놀리지 말고 'Don't worry. You can do it!'이라고 힘을 주세요."
            }
          ]
        },
        {
          id: 'w2s4t5',
          pt: 'praise',
          gen: { en: 'You are a great artist! See you next week.', ko: '너는 훌륭한 화가야! 다음 주에 봐.' },
          speaker: 'Ms. Kim',
          avatar: '👩‍🏫',
          npc: 'Wow, your picture is wonderful, Podi!',
          npcKo: '와, 포디, 네 그림 정말 멋지구나!',
          choices: [
            {
              en: "Thank you, Ms. Kim! I'll try my best.",
              ko: '감사합니다, 선생님! 최선을 다해 볼게요.',
              good: true,
              reply: 'You are a great artist! See you next week.',
              replyKo: '너는 훌륭한 화가야! 다음 주에 봐.',
              tip: "칭찬에는 'Thank you!'로 답하고, 'I'll try my best.'를 붙이면 아주 멋져요."
            },
            {
              en: 'No, I am not good.',
              ko: '아니에요, 잘 못해요.',
              good: false,
              reply: 'You are better than you think, Podi.',
              replyKo: '포디, 너는 네가 생각하는 것보다 잘하고 있어.',
              tip: '칭찬을 받으면 부정하지 말고 "Thank you!"라고 해 보세요.'
            },
            {
              en: 'Okay.',
              ko: '네.',
              good: false,
              reply: 'Ha ha, okay! See you next week.',
              replyKo: '하하, 그래! 다음 주에 보자.',
              tip: "'Thank you, Ms. Kim!'이라고 이름을 붙여 감사해 보세요."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 5 */
    {
      id: 'w2s5',
      no: 5,
      title: '현장학습 날, 박물관',
      titleEn: 'Field Trip to the Museum',
      place: '박물관 Museum',
      emoji: '🏛️',
      image: 'assets/week2-stage5.jpg',
      scene: '현장학습 날! 반 친구들이 버스를 타고 자연사 박물관에 왔어요. 커다란 공룡 뼈가 천장까지 닿아요. 선생님은 짝꿍과 함께 다니라고 하셨어요. 포디는 신기한 것투성이인 전시관에서 몇 시에 모이는지, 사진을 찍어도 되는지 궁금해요.',
      learn: ['What time is it?', 'Can I take a picture?', 'Where is the aquarium room?', "Don't worry. I'll help you."],
      turns: [
        {
          id: 'w2s5t1',
          pt: 'time',
          gen: { en: "It's ten thirty. You have lots of time.", ko: '지금 10시 반이란다. 시간이 많아.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: "Listen carefully, everyone. We are meeting at the front gate at two o'clock.",
          npcKo: '다들 잘 들어. 우린 2시에 정문에서 만난다.',
          choices: [
            {
              en: "Okay, two o'clock. What time is it now?",
              ko: '알겠어요, 2시. 지금은 몇 시예요?',
              good: true,
              reply: "It's ten thirty. You have lots of time.",
              replyKo: '지금 10시 반이란다. 시간이 많아.',
              tip: "시간을 물을 때는 'What time is it?'이에요. 'at two o'clock'은 '2시에'라는 뜻이에요."
            },
            {
              en: 'Two.',
              ko: '2시.',
              good: false,
              reply: "Yes, two o'clock. Don't be late!",
              replyKo: '응, 2시. 늦지 마!',
              tip: "'Okay, two o'clock.'처럼 한 번 더 확인하고 'What time is it now?'를 물어보세요."
            },
            {
              en: 'What time now?',
              ko: '지금 몇 시?',
              good: false,
              reply: "It's ten thirty.",
              replyKo: '10시 반이란다.',
              tip: "'What time is it?'에 is it을 꼭 넣어요."
            }
          ]
        },
        {
          id: 'w2s5t2',
          pt: 'photo',
          gen: { en: 'Sure, but please turn off the flash.', ko: '그럼, 하지만 플래시는 꼭 꺼 줘.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Podi, do you want a picture of the dinosaur?',
          npcKo: '포디, 공룡 사진 찍고 싶니?',
          choices: [
            {
              en: 'Yes, please! Can I take a picture?',
              ko: '네, 부탁해요! 사진 찍어도 돼요?',
              good: true,
              reply: 'Sure, but please turn off the flash.',
              replyKo: '그럼, 하지만 플래시는 꼭 꺼 줘.',
              tip: "허락을 구할 때는 'Can I take a picture?'라고 해요. 박물관에서는 플래시를 꺼야 해요."
            },
            {
              en: 'Camera.',
              ko: '카메라.',
              good: false,
              reply: 'Camera? Do you have one?',
              replyKo: '카메라? 너 카메라 있어?',
              tip: "'Can I take a picture?'처럼 문장으로 물어보세요."
            },
            {
              en: 'Photo!',
              ko: '사진!',
              good: false,
              reply: 'Yes, a photo! Let me take it for you.',
              replyKo: '응, 사진! 내가 찍어 줄게.',
              tip: "'Can I take a picture?'라고 물어보면 선생님이 허락해 주셔요."
            }
          ]
        },
        {
          id: 'w2s5t3',
          pt: 'where',
          gen: { en: 'Go straight and turn right. It is next to the gift shop.', ko: '곧장 가서 오른쪽으로 돌면 돼. 선물 가게 옆이란다.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Next stop is the aquarium room. Look at your map.',
          npcKo: '다음은 수족관이란다. 지도를 봐.',
          choices: [
            {
              en: 'Where is the aquarium room?',
              ko: '수족관이 어디에 있어요?',
              good: true,
              reply: 'Go straight and turn right. It is next to the gift shop.',
              replyKo: '곧장 가서 오른쪽으로 돌면 돼. 선물 가게 옆이란다.',
              tip: "길을 물을 때는 'Where is ~?'예요. 'Go straight'는 '곧장 가'라는 뜻이에요."
            },
            {
              en: 'Aquarium.',
              ko: '수족관.',
              good: false,
              reply: 'Yes, the aquarium room! Follow me.',
              replyKo: '응, 수족관! 따라와.',
              tip: "'Where is the aquarium room?'처럼 문장으로 물어보세요."
            },
            {
              en: 'Where aquarium?',
              ko: '수족관 어디?',
              good: false,
              reply: 'It is over there, next to the gift shop.',
              replyKo: '저기, 선물 가게 옆이란다.',
              tip: "'Where is the aquarium room?'에 is를 꼭 넣어요."
            }
          ]
        },
        {
          id: 'w2s5t4',
          pt: 'care',
          gen: { en: "Thank you, Podi! You're a good buddy.", ko: '고마워, 포디! 너 정말 좋은 짝꿍이다.' },
          speaker: 'Nok',
          avatar: '👧',
          npc: 'Oh no! I dropped my water bottle!',
          npcKo: '이런! 내 물병 떨어뜨렸어!',
          choices: [
            {
              en: "Don't worry. I'll help you find it.",
              ko: '걱정 마. 내가 찾는 거 도와줄게.',
              good: true,
              reply: "Thank you, Podi! You're a good buddy.",
              replyKo: '고마워, 포디! 너 정말 좋은 짝꿍이다.',
              tip: "'Don't worry.'로 친구를 안심시키고 'I'll help you.'로 도와줄게요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay? ...Can you help me look for it?',
              replyKo: '알았어? …같이 찾아줄 수 있어?',
              tip: "친구가 곤란할 때는 'I'll help you.' 한 마디를 꼭 해 주세요."
            },
            {
              en: 'Be careful!',
              ko: '조심해!',
              good: false,
              reply: 'I know... it rolled under the bench.',
              replyKo: '알아… 벤치 밑으로 굴러갔어.',
              tip: "먼저 'Don't worry.'로 다독여 주고 'I'll help you.'라고 말해요."
            }
          ]
        },
        {
          id: 'w2s5t5',
          pt: 'favorite',
          gen: { en: 'The dinosaur room! Me too. Now let us go back to the bus.', ko: '공룡관이구나! 나도 그래. 이제 버스로 돌아가자.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Did you have fun today, Podi? What was your favorite part?',
          npcKo: '포디, 오늘 재밌었니? 뭐가 제일 좋았어?',
          choices: [
            {
              en: 'I loved the dinosaur room! It was amazing!',
              ko: '공룡관이 정말 좋았어요! 멋졌어요!',
              good: true,
              reply: 'The dinosaur room! Me too. Now let us go back to the bus.',
              replyKo: '공룡관이구나! 나도 그래. 이제 버스로 돌아가자.',
              tip: "좋았던 것을 말할 때는 'I loved ~!'를 써요. 'It was amazing!'을 붙이면 생생해요."
            },
            {
              en: 'Yes.',
              ko: '네.',
              good: false,
              reply: 'Yes? Ha ha, what was your favorite part?',
              replyKo: '응? 하하, 뭐가 제일 좋았는데?',
              tip: "'Yes.'만으로는 대답이 짧아요. 'I loved the dinosaur room!'처럼 말해 보세요."
            },
            {
              en: 'Dinosaur.',
              ko: '공룡.',
              good: false,
              reply: 'The dinosaurs? They were cool, right?',
              replyKo: '공룡? 멋졌지?',
              tip: "'I loved the dinosaur room!'처럼 문장으로 말해요."
            }
          ]
        }
      ]
    }
  ],

  /* ---------------------------------------------------------- 표현짝맞추기 (24개) */
  phrases: [
    { id: 'p1', en: 'Can I have a banana milk, please?', ko: '바나나 우유 하나 주세요.', stage: 'w2s1' },
    { id: 'p2', en: 'How much is it?', ko: '얼마예요?', stage: 'w2s1' },
    { id: 'p3', en: 'Here you are. I have 50 baht.', ko: '여기요. 50밧 있어요.', stage: 'w2s1' },
    { id: 'p4', en: "Yes, that's fine. Thank you!", ko: '네, 괜찮아요. 고마워요!', stage: 'w2s1' },
    { id: 'p5', en: "Thank you! See you next break!", ko: '고마워요! 다음 쉬는 시간에 봐요!', stage: 'w2s1' },
    { id: 'p6', en: 'Whose turn is it?', ko: '누구 차례야?', stage: 'w2s2' },
    { id: 'p7', en: "It's my turn!", ko: '내 차례야!', stage: 'w2s2' },
    { id: 'p8', en: 'Pass me the ball, please.', ko: '공 좀 나한테 패스해 줘.', stage: 'w2s2' },
    { id: 'p9', en: 'Good job! Nice shot!', ko: '잘했어! 멋진 슛이야!', stage: 'w2s2' },
    { id: 'p10', en: 'That was a great game!', ko: '정말 멋진 경기였어!', stage: 'w2s2' },
    { id: 'p11', en: 'Where can I find animal books?', ko: '동물 책은 어디에 있어요?', stage: 'w2s3' },
    { id: 'p12', en: 'May I borrow this book, please?', ko: '이 책 빌려도 될까요?', stage: 'w2s3' },
    { id: 'p13', en: 'When is it due?', ko: '반납일이 언제예요?', stage: 'w2s3' },
    { id: 'p14', en: 'We should be quiet in the library.', ko: '도서관에서는 조용히 해야 해요.', stage: 'w2s3' },
    { id: 'p15', en: 'Thank you for your help!', ko: '도와주셔서 고마워요!', stage: 'w2s3' },
    { id: 'p16', en: 'Can I join the art club?', ko: '미술 동아리에 들어가도 될까요?', stage: 'w2s4' },
    { id: 'p17', en: 'I like drawing and painting.', ko: '나는 그림 그리기와 색칠하기를 좋아해.', stage: 'w2s4' },
    { id: 'p18', en: "Let's work together!", ko: '우리 같이 하자!', stage: 'w2s4' },
    { id: 'p19', en: 'Can I help you?', ko: '내가 도와줄까?', stage: 'w2s4' },
    { id: 'p20', en: "Don't worry. You can do it!", ko: '걱정 마. 너는 할 수 있어!', stage: 'w2s4' },
    { id: 'p21', en: 'What time is it?', ko: '지금 몇 시예요?', stage: 'w2s5' },
    { id: 'p22', en: 'Can I take a picture?', ko: '사진 찍어도 돼요?', stage: 'w2s5' },
    { id: 'p23', en: 'Where is the aquarium room?', ko: '수족관이 어디에 있어요?', stage: 'w2s5' },
    { id: 'p24', en: "Don't worry. I'll help you.", ko: '걱정 마. 내가 도와줄게.', stage: 'w2s5' }
  ],
  matchRounds: 4,       /* 한 판에 phrases.length / matchRounds 개씩 */
  matchPerRound: 6,

  /* ---------------------------------------------------------- 상황 퀴즈 (10문항) */
  quiz: [
    {
      id: 'q1',
      situation: '매점에서 아주머니가 "What would you like?"라고 물어요. 바나나 우유를 사고 싶어요.',
      ask: '뭐라고 말할까?',
      options: [
        'Banana milk.',
        'Can I have a banana milk, please?',
        'I want banana milk.',
        'Give me banana milk.'
      ],
      answer: 1,
      hint: "주문할 때는 'Can I have ~, please?'가 가장 자연스러워요."
    },
    {
      id: 'q2',
      situation: '간식을 다 골랐어요. 가격이 궁금해서 매점 아주머니께 물어요.',
      ask: '뭐라고 말할까?',
      options: [
        'How much money?',
        'It is how much?',
        'How much is it?',
        'How many?'
      ],
      answer: 2,
      hint: "값을 물을 때는 'How much is it?'이에요."
    },
    {
      id: 'q3',
      situation: '간식 값이 45밧이에요. 지갑에 50밧 지폐가 있어요. 아주머니께 돈을 드려요.',
      ask: '뭐라고 말할까?',
      options: [
        'Here you are. I have 50 baht.',
        'Fifty.',
        'Money.',
        'Give it back to me.'
      ],
      answer: 0,
      hint: "물건을 건넬 때 'Here you are.'를 쓰고, 가진 돈을 말할 때는 'I have 50 baht.'예요."
    },
    {
      id: 'q4',
      situation: '체육 시간, 친구 테오가 "Here comes the ball!"이라고 하며 공을 준비해요.',
      ask: '뭐라고 말할까?',
      options: [
        'Yes.',
        'Ball!',
        "Yes, I'm ready! Pass it to me!",
        'Be careful!'
      ],
      answer: 2,
      hint: "'Yes, I'm ready! Pass it to me!'라고 말하면 준비가 됐다는 뜻이 잘 전해져요."
    },
    {
      id: 'q5',
      situation: '친구 테오가 농구 골을 넣었어요. "I scored! Did you see that?"이라고 자랑해요.',
      ask: '뭐라고 말할까?',
      options: [
        'I can do better.',
        'Ye.',
        'Good job! Nice shot!',
        'Oh.'
      ],
      answer: 2,
      hint: "잘한 친구를 칭찬할 때는 'Good job! Nice shot!'이에요."
    },
    {
      id: 'q6',
      situation: '도서관에서 동물에 관한 책을 찾고 있어요. 사서 선생님께 물어봐요.',
      ask: '뭐라고 말할까?',
      options: [
        'Where can I find books about animals?',
        'Animals.',
        'I want animal book.',
        'Where animals?'
      ],
      answer: 0,
      hint: "찾는 것이 있을 때는 'Where can I find ~?'라고 물어요."
    },
    {
      id: 'q7',
      situation: '마음에 드는 동물 책을 찾았어요. 사서 선생님께 빌려도 되는지 물어요.',
      ask: '뭐라고 말할까?',
      options: [
        'Book, please.',
        'Give me book.',
        'May I borrow this book, please?',
        'I take this book.'
      ],
      answer: 2,
      hint: "물건을 빌릴 때는 'May I borrow ~?'를 써요."
    },
    {
      id: 'q8',
      situation: '사서 선생님이 "Please bring it back in two weeks."라고 하셨어요. 반납 날짜를 정확히 알고 싶어요.',
      ask: '뭐라고 말할까?',
      options: [
        'When return?',
        'When is it due?',
        'Okay.',
        'Two weeks.'
      ],
      answer: 1,
      hint: "반납 날짜를 물을 때는 'When is it due?'예요."
    },
    {
      id: 'q9',
      situation: '방과후 미술 동아리에 들어가고 싶어요. 선생님께 가입해도 되는지 물어요.',
      ask: '뭐라고 말할까?',
      options: [
        'Art club.',
        'Yes.',
        'Can I join the art club?',
        'Give me art club.'
      ],
      answer: 2,
      hint: "동아리에 들어가고 싶을 때는 'Can I join the art club?'이라고 해요."
    },
    {
      id: 'q10',
      situation: '현장학습 날, 박물관에서 공룡 사진을 찍고 싶어요. 선생님께 허락을 구해요.',
      ask: '뭐라고 말할까?',
      options: [
        'Photo!',
        'Camera.',
        'I want photo.',
        'Can I take a picture?'
      ],
      answer: 3,
      hint: "사진을 찍어도 되는지 물을 때는 'Can I take a picture?'예요."
    }
  ],

  /* ---------------------------------------------------------- 여권·배지 */
  badges: [
    { id: 'b1', stage: 'w2s1', emoji: '🍌', name: '매점 첫 주문', desc: '매점에서 간식을 주문하고 계산했어요', stamp: 'SNACK SHOP' },
    { id: 'b2', stage: 'w2s2', emoji: '⚽', name: '체육관 패스', desc: '차례를 지키고 공을 주고받았어요', stamp: 'PE CLASS' },
    { id: 'b3', stage: 'w2s3', emoji: '📚', name: '도서관 이용', desc: '책을 빌리고 반납 날짜를 확인했어요', stamp: 'LIBRARY' },
    { id: 'b4', stage: 'w2s4', emoji: '🎨', name: '동아리 친구', desc: '동아리에 가입하고 함께 그림을 그렸어요', stamp: 'ART CLUB' },
    { id: 'b5', stage: 'w2s5', emoji: '🏛️', name: '현장학습 짝꿍', desc: '시간을 지키고 친구를 도왔어요', stamp: 'FIELD TRIP' },
    { id: 'b6', key: 'match', emoji: '🧩', name: '표현 짝맞추기', desc: '24개 표현 카드를 모두 맞췄어요', stamp: 'PHRASE MATCH' },
    { id: 'b7', key: 'quiz', emoji: '🎯', name: '상황 해결사', desc: '상황 퀴즈 10개를 모두 통과했어요', stamp: 'QUIZ CLEAR' },
    { id: 'b8', key: 'week', emoji: '🏅', name: '2주차 완주', desc: '이번 주 모든 활동을 끝냈어요', stamp: 'WEEK 2 DONE' }
  ]
};

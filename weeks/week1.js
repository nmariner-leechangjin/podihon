/* ============================================================
   포디의 영어 퀘스트 · Week 1
   ------------------------------------------------------------
   이 파일 하나가 1주차의 모든 내용을 담고 있습니다.
   2주차를 추가할 때는 weeks/week2.js 를 새로 만들고
   weeks/index.js 에 한 줄만 추가하면 됩니다. (README.md 참고)
   ============================================================ */
window.PODI_WEEKS = window.PODI_WEEKS || {};

window.PODI_WEEKS['week1'] = {
  id: 'week1',
  number: 1,
  label: '1주차',
  title: '첫날, 그리고 친구들',
  titleEn: 'First Day & New Friends',
  intro: '태국 국제학교 첫 주. 교실에서 이름을 말하고, 놀이터에서 같이 놀고, 선생님께 물어보고, 급식실에서 나누고, 버스에서 하루를 마무리해요.',
  goal: '이번 주 목표 · 내 이름과 하루를 영어로 말하기',
  phrasesTarget: 24,

  stages: [
    /* ---------------------------------------------------------- STAGE 1 */
    {
      id: 'w1s1',
      no: 1,
      title: '첫날, 자기소개',
      titleEn: 'First Day — Say Hello',
      place: '교실 Classroom',
      emoji: '🏫',
      image: 'assets/stage1.jpg',
      scene: '새 학기 첫날 아침. 교실 창밖으로는 햇살 좋은 리조트 수영장과 아침 식사 테라스가 보여요. 선생님이 포디를 반 친구들에게 소개해요. 태국 친구 말리, 인도 친구 다라, 여러 나라 친구들이 궁금한 얼굴로 쳐다봐요.',
      learn: ['I\'m Podi.', 'I\'m from Korea.', 'I\'m nine years old.', 'Nice to meet you!'],
      turns: [
        {
          id: 'w1s1t1',
          pt: 'name',
          gen: { en: 'Nice to meet you! Welcome to our class!', ko: '만나서 반가워! 우리 반에 온 걸 환영해!' },
          speaker: 'Mali',
          avatar: '👧',
          npc: "Hi! I'm Mali. What's your name?",
          npcKo: '안녕! 나는 말리야. 이름이 뭐야?',
          choices: [
            {
              en: "Hi, I'm Podi. Nice to meet you!",
              ko: '안녕, 나는 포디야. 만나서 반가워!',
              good: true,
              reply: "Nice to meet you too, Podi! Welcome to our class!",
              replyKo: '나도 만나서 반가워, 포디! 우리 반에 온 걸 환영해!',
              tip: "이름은 'I'm + 이름' 한 마디면 끝나요. 뒤에 'Nice to meet you!'를 붙이면 첫인상이 아주 좋아져요."
            },
            {
              en: 'Podi.',
              ko: '포디.',
              good: false,
              reply: 'Podi... Oh! Okay, hi!',
              replyKo: '포디… 아, 그래! 안녕!',
              tip: "이름만 말하면 대화가 뚝 끊겨요. 완전한 문장으로 'I'm Podi.'라고 말해 보세요. 훨씬 다정하게 들려요."
            },
            {
              en: 'I from Korea.',
              ko: '나 한국에서.',
              good: false,
              reply: "You're from Korea? Wow! ...And your name?",
              replyKo: '한국에서 왔어? 와! …그리고 이름은?',
              tip: "'from' 앞에는 반드시 be동사가 필요해요. 'I am from Korea.' 또는 'I'm from Korea.'가 맞아요."
            }
          ]
        },
        {
          id: 'w1s1t2',
          pt: 'origin',
          gen: { en: 'Wow, {x}! I want to visit {x} someday!', ko: '와, {x}! 나도 언젠가 {x}에 가 보고 싶어!' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Your English is good! Where are you from?',
          npcKo: '영어 잘한다! 어디에서 왔어?',
          choices: [
            {
              en: "I'm from Korea. I live in Daejeon.",
              ko: '나는 한국에서 왔어. 대전에 살아.',
              good: true,
              reply: 'Daejeon! I want to visit Korea someday!',
              replyKo: '대전! 나도 언젠가 한국에 가 보고 싶어!',
              tip: "나라를 말하고 도시까지 덧붙이면 대화가 두 배로 이어져요."
            },
            {
              en: 'Korea.',
              ko: '한국.',
              good: false,
              reply: 'Korea! Nice. Which city?',
              replyKo: '한국! 좋네. 어느 도시야?',
              tip: '한 단어보다 문장으로 답해 보세요. "I\'m from Korea." 한 마디만 더 하면 대화가 자연스러워져요.'
            },
            {
              en: 'I am Korea.',
              ko: '나는 한국이야.',
              good: false,
              reply: 'You are Korea? Ha ha! You mean you are from Korea?',
              replyKo: '네가 한국이라고? 하하! 한국에서 왔다는 뜻이지?',
              tip: "'나는 한국 사람이야'는 'I'm Korean.'이고, '한국에서 왔어'는 'I'm from Korea.'예요. 나라 이름 앞에는 'from'을 꼭 붙여요."
            }
          ]
        },
        {
          id: 'w1s1t3',
          pt: 'age',
          gen: { en: 'Thanks for telling me! Now we know each other better.', ko: '말해 줘서 고마워! 이제 우리 서로 더 잘 알게 됐네.' },
          speaker: 'Dara',
          avatar: '🧒',
          npc: 'How old are you, Podi?',
          npcKo: '포디, 몇 살이야?',
          choices: [
            {
              en: "I'm nine years old. How about you?",
              ko: '나는 아홉 살이야. 너는?',
              good: true,
              reply: "I'm nine too! We're the same age!",
              replyKo: '나도 아홉 살이야! 우리 동갑이네!',
              tip: "나이를 말한 뒤 'How about you?'로 되물으면 대화가 이어져요. 이게 진짜 대화의 기술이에요."
            },
            {
              en: 'Nine years.',
              ko: '아홉 해.',
              good: false,
              reply: 'Nine? Me too!',
              replyKo: '아홉? 나도!',
              tip: "영어에서 나이는 'years'만 쓰지 않아요. 'I'm nine.' 또는 'I'm nine years old.'가 자연스러워요."
            },
            {
              en: 'I have nine years.',
              ko: '나는 아홉 해를 가지고 있어.',
              good: false,
              reply: 'You have...? Oh, you are nine!',
              replyKo: '가지고 있다고? 아, 아홉 살이라는 거구나!',
              tip: "한국어 '나이는 ~살이다'를 have로 옮기면 어색해요. 나이는 be동사를 써서 'I'm nine.'이에요."
            }
          ]
        },
        {
          id: 'w1s1t4',
          pt: 'like',
          gen: { en: 'That sounds awesome! I like that too!', ko: '멋지다! 나도 그거 좋아해!' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Everyone, this is Podi. Podi, tell us one thing you like.',
          npcKo: '여러분, 포디예요. 포디, 좋아하는 것 하나를 말해 줄래?',
          choices: [
            {
              en: 'I like drawing and playing badminton.',
              ko: '나는 그림 그리기와 배드민턴 치는 것을 좋아해요.',
              good: true,
              reply: 'Wonderful! We have a badminton club on Fridays, Podi.',
              replyKo: '멋지구나! 포디, 우리 금요일마다 배드민턴 클럽이 있어.',
              tip: "'I like + -ing'로 좋아하는 활동을 말해요. 두 개를 말할 때는 and로 이어 주세요."
            },
            {
              en: 'I like dog.',
              ko: '나는 개를 좋아해.',
              good: false,
              reply: 'You like dogs? Me too!',
              replyKo: '강아지 좋아해? 나도!',
              tip: "셀 수 있는 것은 복수로! 'I like dogs.' 강아지 한 마리를 말할 때만 'a dog'를 써요."
            },
            {
              en: 'Yes.',
              ko: '네.',
              good: false,
              reply: 'Yes...? Yes, what? Ha ha, take your time.',
              replyKo: '네…? 네가 뭐? 하하, 천천히 해도 돼.',
              tip: '질문에 yes만 하면 무슨 말인지 알 수 없어요. 좋아하는 것을 하나 골라 "I like..."로 시작해 보세요.'
            }
          ]
        },
        {
          id: 'w1s1t5',
          pt: 'offer',
          gen: { en: "Yay! Let's be best friends this year!", ko: '신난다! 올해 우리 단짝 친구 하자!', negEn: "Oh, okay! Maybe next time. Let's be friends anyway!", negKo: '아, 그래! 다음에 하자. 그래도 우리 친구 하자!' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Do you want to sit next to me? We can be friends!',
          npcKo: '내 옆자리에 앉을래? 우리 친구 하자!',
          choices: [
            {
              en: "Yes, I'd love to! Thank you, Mali.",
              ko: '응, 그러고 싶어! 고마워, 말리.',
              good: true,
              reply: 'Yay! Let\'s be best friends this year!',
              replyKo: '신난다! 올해 우리 단짝 친구 하자!',
              tip: "'I'd love to'는 '정말 그러고 싶어'라는 뜻이에요. 제안에 기쁘게 답할 때 딱이에요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay! Come on, this seat is yours.',
              replyKo: '알았어! 이리 와, 이 자리 네 거야.',
              tip: "'Okay'도 틀리진 않지만 조금 무뚝뚝해요. 고마운 마음을 더하면 'Okay, thank you!' 정도로 말해 보세요."
            },
            {
              en: '(Just smile and say nothing)',
              ko: '(웃기만 하고 아무 말도 안 하기)',
              good: false,
              reply: 'Um... is that a yes? (smiles)',
              replyKo: '음… 그럼 좋다는 거지? (웃음)',
              tip: '친구가 물어보면 말로 대답해 주세요. "Yes, thank you!"만 해도 충분해요.'
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 2 */
    {
      id: 'w1s2',
      no: 2,
      title: '쉬는 시간, 같이 놀래?',
      titleEn: 'Break Time — Can I Join?',
      place: '놀이터 Playground',
      emoji: '⚽',
      image: 'assets/stage2.jpg',
      scene: '점심 전 쉬는 시간. 나무 그늘 아래에서 친구들이 공놀이를 해요. 포디는 공을 안고 조금 떨어진 곳에 서 있어요. 들어가고 싶은데 어떻게 말할지 모르겠어요.',
      learn: ['Can I join you?', 'Do you want to play with us?', 'Are you okay?', 'Thanks for playing with me.'],
      turns: [
        {
          id: 'w1s2t1',
          pt: 'offer',
          gen: { en: 'Of course! You are "it" first — run!', ko: '그럼! 네가 먼저 술래야 — 뛰어!', negEn: 'Oh, okay! Maybe after class. You can watch us!', negKo: '아, 그래! 수업 끝나고 같이 하자. 우리 하는 것만 봐도 돼!' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'Hey! We\'re playing tag. Do you want to play with us?',
          npcKo: '야! 우리 술래잡기 하는데. 너도 같이 놀래?',
          choices: [
            {
              en: 'Yes, I\'d love to! Can I join you?',
              ko: '응, 좋아! 나도 같이 해도 돼?',
              good: true,
              reply: 'Of course! You\'re "it" first — run!',
              replyKo: '그럼! 네가 먼저 술래야 — 뛰어!',
              tip: "'Can I join you?'는 '나도 껴 줘'라는 아주 편한 표현이에요. 놀이에도, 점심 테이블에도 쓸 수 있어요."
            },
            {
              en: '(Smile and stand still)',
              ko: '(웃기만 하고 가만히 서 있기)',
              good: false,
              reply: 'Do you want to play? Come on!',
              replyKo: '같이 놀래? 이리 와!',
              tip: '망설여질 때는 이 한 마디면 돼요. "Can I join you?" — 말해 보면 친구들이 거의 항상 "Sure!"라고 해요.'
            },
            {
              en: 'I can play?',
              ko: '나 놀 수 있어?',
              good: false,
              reply: 'Yes! Come on!',
              replyKo: '응! 이리 와!',
              tip: "알아듣긴 하지만 조금 어색해요. 'Can I play with you?' 또는 'Can I join you?'가 자연스러워요."
            }
          ]
        },
        {
          id: 'w1s2t2',
          pt: 'knowhow',
          gen: { en: 'No problem! I can teach you. It is easy!', ko: '괜찮아! 내가 알려 줄게. 쉬워!' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'Do you know how to play tag?',
          npcKo: '술래잡기 어떻게 하는지 알아?',
          choices: [
            {
              en: 'Not really, but I can learn. Can you show me?',
              ko: '잘은 모르지만 배울 수 있어. 보여 줄래?',
              good: true,
              reply: 'Sure! I\'ll show you. It\'s easy!',
              replyKo: '그럼! 알려 줄게. 쉬워!',
              tip: "'Not really, but I can learn.'은 모르는 것을 솔직하고 씩씩하게 말하는 표현이에요. 어른도 자주 써요."
            },
            {
              en: 'No.',
              ko: '아니.',
              good: false,
              reply: 'Oh... okay. It\'s easy, I can teach you!',
              replyKo: '아… 그래. 쉬워, 내가 알려 줄게!',
              tip: "'No.'만 하면 대화가 끝나 버려요. 'No, I don\'t. Can you teach me?'처럼 한 마디만 더 붙여 보세요."
            },
            {
              en: 'What is tag?',
              ko: '태그가 뭐야?',
              good: true,
              reply: 'Tag is a running game. I\'ll show you!',
              replyKo: '태그는 뛰어노는 놀이야. 보여 줄게!',
              tip: '모르는 단어는 이렇게 물어보면 돼요. "What is tag?" 또는 "What does tag mean?" 둘 다 좋아요.'
            }
          ]
        },
        {
          id: 'w1s2t3',
          pt: 'offer',
          gen: { en: 'Yes! Team mango, fighting!', ko: '좋아! 망고 팀, 파이팅!', negEn: 'Oh, okay! Maybe next game, then.', negKo: '아, 그래! 그럼 다음 판에 하자.' },
          speaker: 'Nok',
          avatar: '👧',
          npc: 'Wow, you\'re fast! Do you want to be on my team?',
          npcKo: '와, 너 빠르다! 우리 팀 할래?',
          choices: [
            {
              en: 'Yes! Let\'s be on the same team!',
              ko: '응! 우리 같은 팀 하자!',
              good: true,
              reply: 'Yes! Team mango, fighting!',
              replyKo: '좋아! 망고 팀, 파이팅!',
              tip: "'same team'은 '같은 팀'이에요. 'Let's ~'는 '우리 ~하자'라고 함께 하자는 말이에요."
            },
            {
              en: 'I am fast.',
              ko: '나는 빨라.',
              good: false,
              reply: 'Ha ha, yes you are! So, my team?',
              replyKo: '하하, 맞아 너 빠르지! 그래서, 우리 팀?',
              tip: "칭찬에는 'Thank you!'로 답하고, 제안에는 'Yes, let\'s!'로 답해요. 지금은 'Yes, I\'d love to!'가 딱이에요."
            },
            {
              en: 'Okay... maybe.',
              ko: '음… 아마도.',
              good: false,
              reply: 'Maybe? Ha ha, come on, it\'s fun!',
              replyKo: '아마도? 하하, 이리 와, 재밌어!',
              tip: "'maybe'는 확실하지 않다는 말이라 친구가 헷갈려요. 하고 싶으면 'Yes!' 하고 싶지 않으면 'No, thank you.'로 분명하게 말해요."
            }
          ]
        },
        {
          id: 'w1s2t4',
          pt: 'care',
          gen: { en: 'I am okay. Thank you for asking, Podi.', ko: '괜찮아. 물어봐 줘서 고마워, 포디.' },
          speaker: 'Nok',
          avatar: '👧',
          npc: 'Ouch! (She falls down and holds her knee)',
          npcKo: '아야! (녹이 넘어져 무릎을 잡는다)',
          choices: [
            {
              en: 'Are you okay? Do you need help?',
              ko: '괜찮아? 도와줄까?',
              good: true,
              reply: 'I\'m okay. Thank you for asking, Podi.',
              replyKo: '괜찮아. 물어봐 줘서 고마워, 포디.',
              tip: "친구가 다쳤을 때 이 두 문장이면 충분해요. 'Are you okay?' 다음에 'Do you need help?'를 붙이면 아주 다정한 친구가 돼요."
            },
            {
              en: 'Oh.',
              ko: '아.',
              good: false,
              reply: '... (She tries to stand up alone)',
              replyKo: '… (혼자 일어나려고 한다)',
              tip: "짧은 감탄만으로는 마음이 전해지지 않아요. 'Are you okay?' 한 마디만 건네 보세요."
            },
            {
              en: 'Be careful!',
              ko: '조심해!',
              good: false,
              reply: 'I know... it hurts.',
              replyKo: '알아… 아파.',
              tip: "'Be careful'은 충고라서 다친 친구에겐 조금 차갑게 들려요. 먼저 'Are you okay?'로 걱정을 표현해 주세요."
            }
          ]
        },
        {
          id: 'w1s2t5',
          pt: 'offer',
          gen: { en: 'Thank you for joining us! See you at lunch!', ko: '같이 놀아줘서 고마워! 점심때 봐!', negEn: 'Oh... okay. See you inside!', negKo: '아… 그래. 교실에서 보자!' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'There\'s the bell. Let\'s go back to class together.',
          npcKo: '종이 울렸다. 같이 교실로 돌아가자.',
          choices: [
            {
              en: 'Sure, let\'s go! Thanks for playing with me.',
              ko: '그래, 가자! 같이 놀아줘서 고마워.',
              good: true,
              reply: 'Thank you for joining us! See you at lunch!',
              replyKo: '같이 놀아줘서 고마워! 점심때 봐!',
              tip: "놀이가 끝나면 'Thanks for playing with me.' 한 마디. 이게 다음에 또 같이 놀게 만드는 비결이에요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay! Let\'s hurry.',
              replyKo: '알았어! 서두르자.',
              tip: "'Okay'도 괜찮지만, 고마움을 더하면 친구가 기억해요. 'Okay, let's go! Thank you!'"
            },
            {
              en: 'Bye.',
              ko: '바이.',
              good: false,
              reply: 'Oh... bye? (looks a little sad)',
              replyKo: '아… 바이? (조금 아쉬운 얼굴)',
              tip: '같이 가자는 말에 혼자 가겠다는 듯 인사만 하면 서운해요. "Sure, let\'s go together!"라고 답해 보세요.'
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 3 */
    {
      id: 'w1s3',
      no: 3,
      title: '선생님께 물어보기',
      titleEn: 'Asking the Teacher',
      place: '교실 Classroom',
      emoji: '🙋‍♀️',
      image: 'assets/stage3.jpg',
      scene: '수학 시간. 선생님이 설명을 하는데 단어가 너무 빨라요. 화장실도 급하고, 연필도 없어요. 손을 드는 게 제일 어려운 일이에요.',
      learn: ["I didn't catch that.", 'Could you say it again?', 'May I go to the restroom?', 'May I borrow a pencil?'],
      turns: [
        {
          id: 'w1s3t1',
          pt: 'understand',
          gen: { en: 'That is okay. I said, "What is 24 plus 8?" I will say it slowly.', ko: '괜찮아. 내가 "24 더하기 8은 뭐지?"라고 했어. 천천히 말해 줄게.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'So, do you understand the question, Podi?',
          npcKo: '그래서, 포디, 문제를 이해했니?',
          choices: [
            {
              en: "Sorry, I didn't catch that. Could you say it again, please?",
              ko: '미안해요, 잘 못 들었어요. 다시 한 번 말해 주시겠어요?',
              good: true,
              reply: 'Of course. I said, "What is 24 plus 8?"',
              replyKo: '그럼. 내가 "24 더하기 8은 뭐지?"라고 했어.',
              tip: "'I didn't catch that.'은 '못 들었어요'의 가장 자연스러운 표현이에요. please를 붙이면 예의도 완벽해요."
            },
            {
              en: 'Yes.',
              ko: '네.',
              good: false,
              reply: 'Great! Then what\'s the answer?',
              replyKo: '좋아! 그럼 답이 뭐지?',
              tip: '모를 때 yes라고 하면 다음이 더 어려워져요. 모르면 묻는 게 훨씬 용감하고 똑똑한 거예요.'
            },
            {
              en: 'Understand?',
              ko: '이해?',
              good: false,
              reply: 'Pardon? Are you asking me?',
              replyKo: '뭐라고? 나한테 묻는 거니?',
              tip: '되물을 때는 "Pardon?" 또는 "Could you say that again?"을 써요. "Understand?"만 쓰면 조금 무례하게 들려요.'
            }
          ]
        },
        {
          id: 'w1s3t2',
          pt: 'ask_perm',
          gen: { en: 'Yes, go ahead. Come back quickly.', ko: '그래, 다녀오렴. 빨리 돌아오고.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Does anyone have a question before we start?',
          npcKo: '시작하기 전에 질문 있는 사람?',
          choices: [
            {
              en: 'Excuse me, Ms. Anna. May I go to the restroom, please?',
              ko: '실례합니다, 선생님. 화장실에 가도 될까요?',
              good: true,
              reply: 'Yes, go ahead. Come back quickly.',
              replyKo: '그래, 다녀오렴. 빨리 돌아오고.',
              tip: "선생님께 허락을 구할 때는 'May I ~?'를 써요. 'Excuse me'로 시작하면 아주 예의 바른 학생이 돼요."
            },
            {
              en: 'Toilet!',
              ko: '화장실!',
              good: false,
              reply: '...You may go, but please ask in a full sentence.',
              replyKo: '…가도 되지만, 문장으로 말해 줄래?',
              tip: "단어 하나만 외치면 무례하게 들려요. 'May I go to the restroom?' 한 문장으로 말해 보세요."
            },
            {
              en: 'I want toilet.',
              ko: '나 화장실 원해.',
              good: false,
              reply: 'You want...? Ah, you may go.',
              replyKo: '원한다고…? 아, 가도 돼.',
              tip: "직역하면 어색해요. 화장실은 'restroom'(미국식) 또는 'toilet'(영국식)이라고 하고, 'May I go to the restroom?'이 정확해요."
            }
          ]
        },
        {
          id: 'w1s3t3',
          pt: 'borrow',
          gen: { en: 'Sure, here you are. You can keep it until lunch.', ko: '그래, 여기. 점심때까지 쓰고 있어.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Everyone, take out your pencils, please.',
          npcKo: '여러분, 연필 꺼내세요.',
          choices: [
            {
              en: 'Excuse me, I don\'t have a pencil. May I borrow one, please?',
              ko: '저기요, 연필이 없어요. 하나 빌려도 될까요?',
              good: true,
              reply: 'Sure, here you are. You can keep it until lunch.',
              replyKo: '그래, 여기. 점심때까지 쓰고 있어.',
              tip: '빌릴 때는 borrow, 빌려줄 때는 lend예요. "May I borrow one?"이면 완벽해요.'
            },
            {
              en: 'Pencil, please.',
              ko: '연필 주세요.',
              good: false,
              reply: 'Here you are. Try to say a full sentence next time.',
              replyKo: '여기. 다음엔 문장으로 말해 보자.',
              tip: "'Pencil, please.'도 통하지만, 'May I borrow a pencil, please?'가 교실에서 쓰는 정식 표현이에요."
            },
            {
              en: '(Say nothing and look at the desk)',
              ko: '(아무 말 없이 책상만 보기)',
              good: false,
              reply: 'Podi, do you need something?',
              replyKo: '포디, 뭐 필요한 거 있니?',
              tip: '필요한 건 말해야 도와받을 수 있어요. "I don\'t have a pencil. May I borrow one?" 딱 두 문장이면 돼요.'
            }
          ]
        },
        {
          id: 'w1s3t4',
          pt: 'word',
          gen: { en: 'It means "very big". Good question, Podi!', ko: '"아주 크다"라는 뜻이야. 좋은 질문이야, 포디!' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Look at this word on the board. Do you know it?',
          npcKo: '칠판에 이 단어를 봐. 이거 알아?',
          choices: [
            {
              en: 'Not yet. What does this word mean?',
              ko: '아직 몰라요. 이 단어 무슨 뜻이에요?',
              good: true,
              reply: 'It means "very big". Good question, Podi!',
              replyKo: '"아주 크다"라는 뜻이야. 좋은 질문이야, 포디!',
              tip: "'What does ~ mean?'은 단어 뜻을 물을 때 쓰는 가장 좋은 문장이에요. 그리고 'Could you spell it?'을 붙여도 좋아요."
            },
            {
              en: 'No.',
              ko: '몰라요.',
              good: false,
              reply: 'That\'s okay. Let me tell you!',
              replyKo: '괜찮아. 알려 줄게!',
              tip: "'No.' 대신 'I don't know. What does it mean?'라고 하면 선생님이 더 반가워하세요."
            },
            {
              en: 'How do you spell it?',
              ko: '철자가 어떻게 돼요?',
              good: true,
              reply: 'E-N-O-R-M-O-U-S. Enormous. Well asked!',
              replyKo: 'E-N-O-R-M-O-U-S. 엄청나다. 잘 물었어!',
              tip: '철자를 묻는 것도 아주 좋은 질문이에요. 단, 뜻을 모르면 "What does it mean?"이 먼저예요.'
            }
          ]
        },
        {
          id: 'w1s3t5',
          pt: 'praise',
          gen: { en: 'That is the spirit! See you tomorrow.', ko: '바로 그거야! 내일 봐.' },
          speaker: 'Ms. Anna',
          avatar: '👩‍🏫',
          npc: 'Good job today, Podi. You asked good questions!',
          npcKo: '포디, 오늘 잘했어. 좋은 질문을 했구나!',
          choices: [
            {
              en: "Thank you. I'll try my best.",
              ko: '감사합니다. 최선을 다해 볼게요.',
              good: true,
              reply: 'That\'s the spirit! See you tomorrow.',
              replyKo: '바로 그거야! 내일 봐.',
              tip: "칭찬에는 'Thank you.'로 답하고, 'I'll try my best.'를 붙이면 아주 멋진 학생이 돼요."
            },
            {
              en: 'No, I am not good.',
              ko: '아니에요, 저 잘 못해요.',
              good: false,
              reply: 'You are better than you think, Podi.',
              replyKo: '포디, 너는 네가 생각하는 것보다 잘하고 있어.',
              tip: '칭찬을 받으면 부정하지 말고 "Thank you!"라고 해 보세요. 영어권에서는 이게 예의예요.'
            },
            {
              en: 'Okay.',
              ko: '네.',
              good: false,
              reply: 'Ha ha, okay. See you tomorrow.',
              replyKo: '하하, 그래. 내일 봐.',
              tip: "'Okay'보다 'Thank you, Ms. Anna!'가 마음을 전해요. 이름을 붙이면 더 친근해져요."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 4 */
    {
      id: 'w1s4',
      no: 4,
      title: '급식실, 나눠 먹기',
      titleEn: 'Lunch Time — Sharing Food',
      place: '급식실 Cafeteria',
      emoji: '🍉',
      image: 'assets/stage4.jpg',
      scene: '점심시간 급식실. 포디는 김치와 과일을 가져왔고, 친구들은 타이 밥, 인도 커리, 샌드위치를 먹어요. 냄새도 낯설고, 친구가 낯선 음식을 권해요.',
      learn: ['Would you like to try some?', 'No, thank you. I\'m allergic to peanuts.', 'Help yourself.', 'It\'s delicious!'],
      turns: [
        {
          id: 'w1s4t1',
          pt: 'lunch',
          gen: { en: 'That looks yummy! Can I try some?', ko: '맛있겠다! 나도 조금 먹어 봐도 돼?' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Podi, what do you have for lunch today?',
          npcKo: '포디, 오늘 점심 뭐 가져왔어?',
          choices: [
            {
              en: 'I have rice and kimchi. It\'s Korean food. Would you like to try some?',
              ko: '밥과 김치가 있어. 한국 음식이야. 좀 먹어볼래?',
              good: true,
              reply: 'Yes, please! Wow, it\'s spicy but yummy!',
              replyKo: '응, 먹어볼래! 와, 맵지만 맛있다!',
              tip: "음식을 소개하고 'Would you like to try some?'으로 권하면 나누는 대화가 시작돼요."
            },
            {
              en: 'Kimchi.',
              ko: '김치.',
              good: false,
              reply: 'Kimchi? What is that? ...Red and spicy?',
              replyKo: '김치? 그게 뭐야? …빨갛고 매운 거야?',
              tip: '한 단어보다 "I have rice and kimchi. It\'s Korean food."처럼 설명까지 하면 친구가 더 궁금해해요.'
            },
            {
              en: 'I have Korean food. Maybe you don\'t like it.',
              ko: '한국 음식이야. 너는 아마 안 좋아할걸.',
              good: false,
              reply: 'How do you know? I want to try it!',
              replyKo: '어떻게 알아? 나 먹어보고 싶어!',
              tip: "먼저 안 좋아할 거라고 말하면 기회를 빼앗게 돼요. 'Would you like to try some?'으로 물어보세요."
            }
          ]
        },
        {
          id: 'w1s4t2',
          pt: 'allergy',
          gen: { en: 'Oh! I did not know. Sorry! I will keep them away.', ko: '아! 몰랐어. 미안! 내가 멀리 둘게.', negEn: 'Okay! No problem. I will eat them all!', negKo: '그래! 괜찮아. 내가 다 먹을게!' },
          speaker: 'Dara',
          avatar: '🧒',
          npc: 'Here, try my peanut cookies. My mom made them!',
          npcKo: '자, 내 땅콩 쿠키 먹어봐. 엄마가 만든 거야!',
          choices: [
            {
              en: 'No, thank you. I\'m allergic to peanuts.',
              ko: '고마워, 하지만 나는 땅콩 알레르기가 있어.',
              good: true,
              reply: 'Oh! I didn\'t know. Sorry! I\'ll keep them away.',
              replyKo: '아! 몰랐어. 미안! 내가 멀리 둘게.',
              tip: "알레르기는 반드시 분명하게 말해야 해요. 'No, thank you. I'm allergic to peanuts.'가 가장 안전하고 정중한 표현이에요."
            },
            {
              en: 'No.',
              ko: '싫어.',
              good: false,
              reply: 'Oh... okay. Are you sure? They\'re really good.',
              replyKo: '아… 그래. 정말 괜찮아? 진짜 맛있는데.',
              tip: "거절할 때도 'No, thank you.'로 말해요. 그리고 이유를 말해 주면 친구가 서운해하지 않아요."
            },
            {
              en: '(Take it and put it in your pocket quietly)',
              ko: '(조용히 받아서 주머니에 넣기)',
              good: false,
              reply: 'Aren\'t you going to eat it?',
              replyKo: '안 먹을 거야?',
              tip: '먹을 수 없는 음식은 받지 말고 이유를 말해요. 친구가 알면 다음부터 조심해 줄 수 있어요.'
            }
          ]
        },
        {
          id: 'w1s4t3',
          pt: 'spicy',
          gen: { en: 'Wow, I want to try it too! Can I have a little?', ko: '와, 나도 먹어 보고 싶다! 조금만 먹어도 돼?' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'Is that kimchi? It looks so spicy! Is it okay for you?',
          npcKo: '그거 김치야? 엄청 매워 보여! 너는 괜찮아?',
          choices: [
            {
              en: 'It\'s a little spicy, but it\'s delicious. Do you want to try?',
              ko: '조금 맵지만 아주 맛있어. 먹어볼래?',
              good: true,
              reply: 'Okay, just a little... Wow! It\'s delicious!',
              replyKo: '그래, 조금만… 와! 맛있다!',
              tip: "'a little spicy'처럼 정도를 붙여 말하면 훨씬 자연스러워요. 그리고 권해 보면 친구도 좋아해요."
            },
            {
              en: 'Yes, I\'m okay.',
              ko: '응, 나 괜찮아.',
              good: false,
              reply: 'Oh, good. But what does it taste like?',
              replyKo: '아, 다행이다. 그런데 무슨 맛이야?',
              tip: "'Yes, I'm okay.'도 좋지만, 맛을 설명해 주면 대화가 더 재미있어져요. 'It's sour, salty and a little spicy!'"
            },
            {
              en: 'It\'s too spicy for you.',
              ko: '너한테는 너무 매울걸.',
              good: false,
              reply: 'How do you know? Let me try!',
              replyKo: '어떻게 알아? 나 먹어볼래!',
              tip: '상대를 미리 판단하기보다 "Do you want to try?" 하고 물어보세요.'
            }
          ]
        },
        {
          id: 'w1s4t4',
          pt: 'give',
          gen: { en: 'Thank you! You are so kind, Podi.', ko: '고마워! 포디 너 정말 착하다.', negEn: 'Oh, okay. Maybe next time.', negKo: '아, 그래. 다음에 먹을게.' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Can I have some of your fruit?',
          npcKo: '네 과일 조금 먹어도 돼?',
          choices: [
            {
              en: 'Sure, here you are. Help yourself!',
              ko: '그럼, 여기. 마음껏 먹어!',
              good: true,
              reply: 'Thank you! You\'re so kind, Podi.',
              replyKo: '고마워! 포디 너 정말 착하다.',
              tip: "'Help yourself.'는 '마음껏 드세요'라는 뜻이에요. 음식을 권할 때 아주 자주 쓰는 표현이에요."
            },
            {
              en: 'Yes, take.',
              ko: '응, 가져.',
              good: false,
              reply: 'Thanks! (takes one piece)',
              replyKo: '고마워! (하나 집어 간다)',
              tip: "'Take.'보다 'Here you are.'가 자연스러워요. 양을 정해 줄 때는 'Just one, please!'라고 해도 좋아요."
            },
            {
              en: 'Fruit?',
              ko: '과일?',
              good: false,
              reply: 'Yes... the grapes? Can I have some?',
              replyKo: '응… 포도? 조금 먹어도 돼?',
              tip: '질문을 되묻기만 하면 친구가 다시 물어야 해요. "Sure, help yourself!"로 시원하게 답해 보세요.'
            }
          ]
        },
        {
          id: 'w1s4t5',
          pt: 'offer',
          gen: { en: 'Deal! I will bring something from my country too.', ko: '좋아! 나도 우리 나라 음식 가져올게.', negEn: 'Oh... okay. Maybe another day.', negKo: '아… 그래. 다음에 같이 먹자.' },
          speaker: 'Theo',
          avatar: '👦',
          npc: 'This is fun. Let\'s eat lunch together tomorrow too!',
          npcKo: '이거 재밌다. 내일도 같이 점심 먹자!',
          choices: [
            {
              en: 'Sure! That sounds fun. See you tomorrow!',
              ko: '그래! 재밌겠다. 내일 봐!',
              good: true,
              reply: 'Deal! I\'ll bring something from my country too.',
              replyKo: '좋아! 나도 우리 나라 음식 가져올게.',
              tip: "'That sounds fun.'은 '재밌겠다'라는 뜻이에요. 약속을 기쁘게 받아들이는 말이에요."
            },
            {
              en: 'I will see.',
              ko: '생각해 볼게.',
              good: false,
              reply: 'Oh... okay. (looks a little sad)',
              replyKo: '아… 그래. (조금 아쉬운 얼굴)',
              tip: "한국어 '볼게'를 직역하면 어색해요. 'Let me think about it.'이 맞고, 같이 먹고 싶으면 'Sure!'라고 답해요."
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay! Same table?',
              replyKo: '알았어! 같은 자리?',
              tip: "'Okay' 한 마디보다 'Sure, that sounds fun!'이 친구를 더 신나게 해요."
            }
          ]
        }
      ]
    },

    /* ---------------------------------------------------------- STAGE 5 */
    {
      id: 'w1s5',
      no: 5,
      title: '하교길과 몸이 아플 때',
      titleEn: 'School Bus & Feeling Sick',
      place: '버스·보건실 Bus & Nurse',
      emoji: '🚌',
      image: 'assets/stage5.jpg',
      scene: '수업이 끝나고 하교 시간. 버스 번호를 확인하고, 그런데 갑자기 머리가 아프고 어지러워요. 선생님과 보건 선생님께 말해야 해요.',
      learn: ['I\'m on bus number 3.', 'I don\'t feel well.', 'My head hurts.', 'Can I call my mom?'],
      turns: [
        {
          id: 'w1s5t1',
          pt: 'bus',
          gen: { en: 'Bus {x}? Got it! Hop on, Podi.', ko: '{x}번 버스구나! 알았어, 포디, 타렴.' },
          speaker: 'Bus Auntie',
          avatar: '🧑‍🔧',
          npc: 'Hello! Which bus are you on, sweetie?',
          npcKo: '안녕! 꼬마야, 너 몇 번 버스 타?',
          choices: [
            {
              en: "I'm on bus number 3. I'm Podi from Grade 4.",
              ko: '저는 3번 버스예요. 4학년 포디예요.',
              good: true,
              reply: 'Bus 3, Grade 4. Got it! Hop on, Podi.',
              replyKo: '3번, 4학년. 알았어! 포디, 타렴.',
              tip: '번호와 반을 함께 말하면 버스 선생님이 확인하기 쉬워요. "I\'m on bus number 3."'
            },
            {
              en: 'Three.',
              ko: '3.',
              good: false,
              reply: 'Three? Bus 3, right? And your class?',
              replyKo: '3? 3번 버스 맞지? 반은?',
              tip: '숫자 하나보다 문장으로! "I\'m on bus number 3."라고 말해 보세요.'
            },
            {
              en: 'I don\'t know.',
              ko: '몰라요.',
              good: false,
              reply: 'No problem. Let\'s check the list together.',
              replyKo: '괜찮아. 같이 명단을 확인해 보자.',
              tip: '모를 때는 괜찮아요. 다만 버스 번호와 반은 첫날에 꼭 외워 두면 하루가 편해져요.'
            }
          ]
        },
        {
          id: 'w1s5t2',
          pt: 'unwell',
          gen: { en: 'Oh no. Let us go to the nurse together.', ko: '이런. 같이 보건실 가자.' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Podi, are you okay? You look pale.',
          npcKo: '포디, 괜찮아? 얼굴이 하얘.',
          choices: [
            {
              en: "I don't feel well. My head hurts.",
              ko: '몸이 안 좋아. 머리가 아파.',
              good: true,
              reply: 'Oh no. Let\'s go to the nurse together.',
              replyKo: '이런. 같이 보건실 가자.',
              tip: "아플 때는 'I don't feel well.'로 시작해요. 어디가 아픈지 'My head hurts.'처럼 말하면 정확해요."
            },
            {
              en: "I'm fine.",
              ko: '괜찮아.',
              good: false,
              reply: 'Are you sure? Your face is white...',
              replyKo: '정말? 얼굴이 하얀데…',
              tip: '아플 때 괜찮다고 하면 더 나빠질 수 있어요. 솔직하게 "I don\'t feel well."이라고 말해요.'
            },
            {
              en: 'Head.',
              ko: '머리.',
              good: false,
              reply: 'Your head? Does it hurt?',
              replyKo: '머리? 아파?',
              tip: "'My head hurts.'처럼 '아프다'는 hurts를 붙여요. hurt는 '아프게 하다'라는 뜻이에요."
            }
          ]
        },
        {
          id: 'w1s5t3',
          pt: 'symptom',
          gen: { en: 'I see. Let us take your temperature and rest a little.', ko: '그렇구나. 체온을 재고 조금 쉬자.' },
          speaker: 'Nurse',
          avatar: '👩‍⚕️',
          npc: 'Come in, dear. What\'s the matter?',
          npcKo: '들어오렴. 어디가 아프니?',
          choices: [
            {
              en: 'My head hurts and I feel dizzy. I have a stomachache, too.',
              ko: '머리가 아프고 어지러워요. 배도 아파요.',
              good: true,
              reply: 'I see. Let\'s take your temperature and rest a little.',
              replyKo: '그렇구나. 체온을 재고 조금 쉬자.',
              tip: "증상을 세 가지로 말하면 보건 선생님이 바로 도와줄 수 있어요. dizzy = 어지러운, stomachache = 복통"
            },
            {
              en: 'Sick.',
              ko: '아파요.',
              good: false,
              reply: 'Sick where? Your head? Your tummy?',
              replyKo: '어디가? 머리? 배?',
              tip: "아프다는 말만으로는 부족해요. 'My head hurts.' 'I have a stomachache.'처럼 부위를 말해요."
            },
            {
              en: 'I am pain.',
              ko: '나는 아픔이에요.',
              good: false,
              reply: 'You are...? Oh, you are in pain!',
              replyKo: '네가 아픔이라고? 아, 아프구나!',
              tip: "pain은 '아픔(명사)'이라 'I am pain.'은 어색해요. 'It hurts.' 또는 'I'm in pain.'이 맞아요."
            }
          ]
        },
        {
          id: 'w1s5t4',
          pt: 'callmom',
          gen: { en: 'Of course. Here is the phone. Press 1 for an outside line.', ko: '그럼. 여기 전화기. 바깥으로 걸려면 1번을 눌러.', negEn: 'If you feel worse, tell me right away, okay?', negKo: '더 아프면 바로 말해, 알겠지?' },
          speaker: 'Nurse',
          avatar: '👩‍⚕️',
          npc: 'Do you want to call your mom?',
          npcKo: '엄마한테 전화할래?',
          choices: [
            {
              en: 'Yes, please. Can I call my mom?',
              ko: '네, 부탁해요. 엄마한테 전화해도 될까요?',
              good: true,
              reply: 'Of course. Here\'s the phone. Press 1 for an outside line.',
              replyKo: '그럼. 여기 전화기. 바깥으로 걸려면 1번을 눌러.',
              tip: "허락을 구할 때 'Can I ~?'를 쓰고, 부탁할 때는 'Yes, please.'라고 해요."
            },
            {
              en: 'Mom.',
              ko: '엄마.',
              good: false,
              reply: 'You want your mom? Okay, here\'s the phone.',
              replyKo: '엄마 부르고 싶구나? 그래, 여기 전화기.',
              tip: "'Can I call my mom?'처럼 완전한 문장으로 말하면 보건 선생님이 바로 이해해요."
            },
            {
              en: 'No, I am okay.',
              ko: '아니요, 괜찮아요.',
              good: false,
              reply: 'If you feel worse, tell me right away, okay?',
              replyKo: '더 아프면 바로 말해, 알겠지?',
              tip: '정말 괜찮을 때만 이렇게 답해요. 아프면 부모님께 알리는 게 가장 안전해요.'
            }
          ]
        },
        {
          id: 'w1s5t5',
          pt: 'goodbye',
          gen: { en: 'I will save you a seat! Bye!', ko: '네 자리 비워 둘게! 잘 가!' },
          speaker: 'Mali',
          avatar: '👧',
          npc: 'Get home safely, Podi! See you tomorrow!',
          npcKo: '포디, 집에 조심히 가! 내일 보자!',
          choices: [
            {
              en: 'Thank you, Mali. See you tomorrow! I\'ll be better!',
              ko: '고마워, 말리. 내일 봐! 내일은 나을 거야!',
              good: true,
              reply: 'I\'ll save you a seat! Bye!',
              replyKo: '네 자리 비워 둘게! 잘 가!',
              tip: "하루를 마무리할 때 'See you tomorrow!'와 짧은 마음 한 마디면 충분해요."
            },
            {
              en: 'Bye.',
              ko: '바이.',
              good: false,
              reply: 'Bye... (waves a little sadly)',
              replyKo: '바이… (조금 아쉽게 손을 흔든다)',
              tip: "'Thank you'를 붙여 보세요. 친구가 마음을 알아요. 'Thank you, see you tomorrow!'"
            },
            {
              en: 'Okay.',
              ko: '알았어.',
              good: false,
              reply: 'Okay! Take care!',
              replyKo: '알았어! 조심히 가!',
              tip: "'Okay'만으로도 되지만, 이름을 부르며 고마움을 말하면 훨씬 다정한 친구가 돼요."
            }
          ]
        }
      ]
    }
  ],

  /* ---------------------------------------------------------- 표현짝맞추기 (24개) */
  phrases: [
    { id: 'p1', en: "Hi, I'm Podi. Nice to meet you!", ko: '안녕, 나는 포디야. 만나서 반가워!', stage: 'w1s1' },
    { id: 'p2', en: "I'm from Korea.", ko: '나는 한국에서 왔어.', stage: 'w1s1' },
    { id: 'p3', en: "I'm nine years old.", ko: '나는 아홉 살이야.', stage: 'w1s1' },
    { id: 'p4', en: 'I like drawing and badminton.', ko: '나는 그림 그리기와 배드민턴을 좋아해.', stage: 'w1s1' },
    { id: 'p5', en: 'Do you want to sit next to me?', ko: '내 옆자리에 앉을래?', stage: 'w1s1' },
    { id: 'p6', en: 'Can I join you?', ko: '나도 같이 해도 돼?', stage: 'w1s2' },
    { id: 'p7', en: 'Do you want to play with us?', ko: '우리랑 같이 놀래?', stage: 'w1s2' },
    { id: 'p8', en: 'Not really, but I can learn.', ko: '잘은 모르지만 배울 수 있어.', stage: 'w1s2' },
    { id: 'p9', en: 'Are you okay? Do you need help?', ko: '괜찮아? 도와줄까?', stage: 'w1s2' },
    { id: 'p10', en: 'Thanks for playing with me.', ko: '같이 놀아줘서 고마워.', stage: 'w1s2' },
    { id: 'p11', en: 'Let\'s be on the same team.', ko: '우리 같은 팀 하자.', stage: 'w1s2' },
    { id: 'p12', en: "Sorry, I didn't catch that.", ko: '미안, 잘 못 들었어.', stage: 'w1s3' },
    { id: 'p13', en: 'Could you say it again, please?', ko: '다시 한 번 말해 주시겠어요?', stage: 'w1s3' },
    { id: 'p14', en: 'May I go to the restroom, please?', ko: '화장실에 가도 될까요?', stage: 'w1s3' },
    { id: 'p15', en: 'May I borrow a pencil?', ko: '연필 하나 빌려도 될까요?', stage: 'w1s3' },
    { id: 'p16', en: 'What does this word mean?', ko: '이 단어 무슨 뜻이에요?', stage: 'w1s3' },
    { id: 'p17', en: 'How do you spell it?', ko: '철자가 어떻게 돼요?', stage: 'w1s3' },
    { id: 'p18', en: "I'll try my best.", ko: '최선을 다해 볼게요.', stage: 'w1s3' },
    { id: 'p19', en: 'Would you like to try some?', ko: '좀 먹어볼래?', stage: 'w1s4' },
    { id: 'p20', en: "No, thank you. I'm allergic to peanuts.", ko: '고마워, 나는 땅콩 알레르기가 있어.', stage: 'w1s4' },
    { id: 'p21', en: 'Help yourself.', ko: '마음껏 먹어.', stage: 'w1s4' },
    { id: 'p22', en: "It's delicious!", ko: '정말 맛있어!', stage: 'w1s4' },
    { id: 'p23', en: "I don't feel well. My head hurts.", ko: '몸이 안 좋아. 머리가 아파.', stage: 'w1s5' },
    { id: 'p24', en: 'Can I call my mom?', ko: '엄마한테 전화해도 될까요?', stage: 'w1s5' }
  ],
  matchRounds: 4,       /* 한 판에 phrases.length / matchRounds 개씩 */
  matchPerRound: 6,

  /* ---------------------------------------------------------- 상황 퀴즈 (10문항) */
  quiz: [
    {
      id: 'q1',
      situation: '새 학기 첫날, 옆자리 친구가 "Hi! I\'m Mali. What\'s your name?"이라고 물어요.',
      ask: '뭐라고 대답할까?',
      options: [
        "Hi, I'm Podi. Nice to meet you!",
        "Podi.",
        'I from Korea.',
        "What's your name?"
      ],
      answer: 0,
      hint: "이름은 'I'm ~'로 말하고, 만나서 반가우면 'Nice to meet you!'를 붙여요."
    },
    {
      id: 'q2',
      situation: '쉬는 시간, 친구들이 공놀이를 하고 있어요. 같이 끼고 싶어요.',
      ask: '뭐라고 말할까?',
      options: [
        'I can play?',
        'Can I join you?',
        'Play ball!',
        'Come here!'
      ],
      answer: 1,
      hint: "'Can I join you?'는 '나도 같이 해도 돼?'라는 뜻이에요."
    },
    {
      id: 'q3',
      situation: '선생님이 설명을 하셨는데 너무 빨라서 못 알아들었어요.',
      ask: '뭐라고 말할까?',
      options: [
        'Yes, I understand.',
        'Speak slowly!',
        "Sorry, I didn't catch that. Could you say it again, please?",
        'What?'
      ],
      answer: 2,
      hint: "'I didn't catch that.'은 못 들었을 때 쓰는 정중한 표현이에요."
    },
    {
      id: 'q4',
      situation: '수업 중인데 화장실이 너무 급해요. 선생님 손을 들어야 해요.',
      ask: '뭐라고 말할까?',
      options: [
        'Excuse me, may I go to the restroom, please?',
        'Toilet!',
        'I want toilet.',
        'Go bathroom.'
      ],
      answer: 0,
      hint: "허락을 구할 때는 'May I ~?'를 써요. 'Excuse me'로 시작하면 더 예의 발라요."
    },
    {
      id: 'q5',
      situation: '필통을 두고 와서 연필이 없어요. 선생님께 빌리고 싶어요.',
      ask: '뭐라고 말할까?',
      options: [
        'Pencil, please.',
        'Give me pencil.',
        'Where pencil?',
        'I don\'t have a pencil. May I borrow one, please?'
      ],
      answer: 3,
      hint: '빌릴 때는 borrow예요. "May I borrow one?"이면 완벽해요.'
    },
    {
      id: 'q6',
      situation: '급식실에서 친구가 땅콩 쿠키를 권해요. 그런데 나는 땅콩 알레르기가 있어요.',
      ask: '뭐라고 말할까?',
      options: [
        'No.',
        "(Take it and hide it)",
        "No, thank you. I'm allergic to peanuts.",
        'Yes, I love it.'
      ],
      answer: 2,
      hint: '거절은 정중하게, 이유는 분명하게! "No, thank you. I\'m allergic to peanuts."'
    },
    {
      id: 'q7',
      situation: '놀이터에서 친구가 넘어졌어요. 무릎을 잡고 있어요.',
      ask: '뭐라고 말할까?',
      options: [
        'Be careful!',
        'Are you okay? Do you need help?',
        'Oh.',
        'Why did you fall?'
      ],
      answer: 1,
      hint: "'Are you okay?' 다음에 'Do you need help?'를 붙이면 아주 다정한 친구예요."
    },
    {
      id: 'q8',
      situation: '머리가 아프고 어지러워요. 보건 선생님께 말하려고 해요.',
      ask: '뭐라고 말할까?',
      options: [
        'I am pain.',
        'Sick!',
        "I don't feel well. My head hurts and I feel dizzy.",
        'I want go home now.'
      ],
      answer: 2,
      hint: "아플 때는 'I don't feel well.'로 시작해 부위와 증상을 말해요."
    },
    {
      id: 'q9',
      situation: '친구가 "How old are you?"라고 물어요. 나는 아홉 살이에요.',
      ask: '뭐라고 대답할까?',
      options: [
        "I'm nine years old.",
        'I have nine years.',
        'Nine years.',
        'My old is nine.'
      ],
      answer: 0,
      hint: '나이는 be동사로! "I\'m nine years old." 또는 "I\'m nine."'
    },
    {
      id: 'q10',
      situation: '하교 시간, 버스 선생님이 "Which bus are you on?"이라고 물어요. 나는 3번 버스예요.',
      ask: '뭐라고 대답할까?',
      options: [
        'Three.',
        "I'm on bus number 3.",
        'Bus is me.',
        'I go three bus.'
      ],
      answer: 1,
      hint: '"I\'m on bus number 3."처럼 문장으로 대답하면 확인이 쉬워요.'
    }
  ],

  /* ---------------------------------------------------------- 여권·배지 */
  badges: [
    { id: 'b1', stage: 'w1s1', emoji: '👋', name: '첫 인사', desc: '교실에서 내 이름을 영어로 말했어요', stamp: 'SAY HELLO' },
    { id: 'b2', stage: 'w1s2', emoji: '⚽', name: '놀이터 친구', desc: '먼저 다가가 같이 놀자고 했어요', stamp: 'BREAK TIME' },
    { id: 'b3', stage: 'w1s3', emoji: '🙋‍♀️', name: '용감한 질문', desc: '선생님께 묻는 법을 익혔어요', stamp: 'ASK TEACHER' },
    { id: 'b4', stage: 'w1s4', emoji: '🍉', name: '나누는 식탁', desc: '음식을 권하고, 안전하게 거절했어요', stamp: 'LUNCH TIME' },
    { id: 'b5', stage: 'w1s5', emoji: '🚌', name: '하루 마무리', desc: '버스와 보건실에서 도움을 청했어요', stamp: 'GO HOME' },
    { id: 'b6', key: 'match', emoji: '🧩', name: '표현 짝맞추기', desc: '24개 표현 카드를 모두 맞췄어요', stamp: 'PHRASE MATCH' },
    { id: 'b7', key: 'quiz', emoji: '🎯', name: '상황 해결사', desc: '상황 퀴즈 10개를 모두 통과했어요', stamp: 'QUIZ CLEAR' },
    { id: 'b8', key: 'week', emoji: '🏅', name: '1주차 완주', desc: '이번 주 모든 활동을 끝냈어요', stamp: 'WEEK 1 DONE' }
  ]
};

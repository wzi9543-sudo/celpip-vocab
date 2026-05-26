const SEED_WORDS = [
  { word: 'in charge of', cn: '负责；管理；主管', en: 'responsible for managing or taking care of something or someone', example: "I'm in charge of this project.", category: 'Work / Responsibility' },
  { word: 'raffle', cn: '抽奖；抽奖活动', en: 'a game where winners are chosen randomly from tickets or names', example: 'I won a prize in the raffle.', category: 'Events' },
  { word: 'coordination', cn: '协调；配合；组织安排', en: 'the act of organizing people or things so they work well together', example: 'Good coordination is important for a team.', category: 'Work / Organization' },
  { word: 'claim', cn: '声称；宣称 / 索赔；申请领取', en: 'to say that something is true, or to ask for money/rights you believe you should have', example: 'I need to make an insurance claim.', category: 'Daily / Formal' },
  { word: "Let's touch base next week.", cn: '我们下周再联系 / 再沟通一下', en: "let's talk briefly or follow up next week", example: "Let's touch base next week about the schedule.", category: 'Business English' },
  { word: 'keep on file', cn: '存档；留档；保存记录', en: 'to keep information or documents as a record', example: "We'll keep your resume on file.", category: 'Work / Documents' },
  { word: 'kit', cn: '套装；工具包；成套用品', en: 'a set of tools or items used for a specific purpose', example: 'I bought a first-aid kit.', category: 'Daily Items' },
  { word: 'camping trailer', cn: '露营拖车；旅行拖车', en: 'a trailer pulled by a vehicle and used for camping', example: 'We rented a camping trailer for the weekend.', category: 'Travel / Camping' },
  { word: 'soak / soaked', cn: '浸泡；使湿透 / 湿透的', en: 'to put something in liquid for a time; soaked means very wet', example: 'I got soaked in the rain.', category: 'Daily Life' },
  { word: 'head out', cn: '出发；离开；准备走', en: 'to leave or start going somewhere', example: 'I need to head out now.', category: 'Daily Conversation' },
  { word: 'seal / sealant', cn: '密封；封口 / 密封剂', en: 'seal means to close tightly; sealant is material used to seal gaps', example: 'Use sealant around the window to prevent leaks.', category: 'Home / Repair' },
  { word: "It simply didn't occur to me.", cn: '我真的没想到；我压根没想到这一点', en: 'I did not think of it at all', example: "Sorry, it simply didn't occur to me.", category: 'Natural Expression' },
  { word: 'rim', cn: '边缘；轮圈；杯口边', en: 'the outer edge of something, especially a wheel, cup, or glass', example: 'I scratched my rim on the curb.', category: 'Objects / Car' },
  { word: 'conference', cn: '会议；大型会议；研讨会', en: 'a formal meeting with many people, usually for work or study', example: "I'm attending a conference next week.", category: 'Work / Study' },
  { word: 'alternatively', cn: '或者；另一种选择是', en: 'used to introduce another option or possibility', example: 'You can pay by card. Alternatively, you can pay with cash.', category: 'Writing / Formal' },
  { word: 'wear out', cn: '用坏；磨损；使筋疲力尽', en: 'to become damaged from use, or to make someone very tired', example: 'My shoes are starting to wear out.', category: 'Daily Life' },
  { word: 'deteriorate', cn: '恶化；变差；退化', en: 'to become worse over time', example: 'His health started to deteriorate after the accident.', category: 'CELPIP / Formal' },
  { word: 'hazard', cn: '危险；隐患；危害因素', en: 'something that may cause danger, harm, or damage', example: 'Wet floors are a safety hazard.', category: 'Safety' },
  { word: 'restoration', cn: '修复；恢复；复原；翻新', en: 'the act of bringing something back to its original or good condition', example: 'The restoration of the old building took two years.', category: 'Home / Repair' },
  { word: 'fireplace', cn: '壁炉', en: 'a place in a room where a fire can be made for warmth', example: 'We sat by the fireplace to keep warm.', category: 'Home' },
  { word: 'correspondence', cn: '通信；信件往来 / 对应关系', en: 'communication by letters or emails; or a connection between two things', example: 'Please keep a copy of all correspondence.', category: 'Formal / Documents' },
  { word: 'prominent', cn: '突出的；显著的；重要的；知名的', en: 'noticeable, important, or well-known', example: 'She is a prominent scientist.', category: 'CELPIP / Formal' },
  { word: 'extensive', cn: '广泛的；大量的；大范围的', en: 'large in amount, area, range, or degree', example: 'The building suffered extensive damage after the fire.', category: 'CELPIP / Formal' },
  { word: 'renovation', cn: '装修；翻新；改造', en: 'the process of improving or repairing an old building or room', example: 'The kitchen is under renovation.', category: 'Home / Repair' },
  { word: 'designate', cn: '指定；指派；标明；命名为', en: 'to officially choose, name, or mark someone or something for a purpose', example: 'This area is designated for parking.', category: 'Formal / Work' },
  { word: 'plumb', cn: '安装水管 / 垂直的', en: 'to install water pipes; or perfectly vertical', example: 'The contractor will plumb the new bathroom.', category: 'Home / Construction' },
  { word: 'remark', cn: '评论；话语；评价', en: 'a comment or something someone says; also to say or comment on something', example: 'That was a rude remark.', category: 'Communication' },
];

async function seedIfEmpty() {
  const count = await dbCount();
  if (count > 0) return;
  const t = today();
  const rows = SEED_WORDS.map(w => ({ ...w, next_review: t, level: 0, lapses: 0, mastered: false }));
  for (const row of rows) {
    await dbAddWord(row);
  }
  console.log('Seeded 27 default words.');
}

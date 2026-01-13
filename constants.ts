
import { Theme, Question } from './types';

export const THEMES: Theme[] = [
  { id: 'wisdom', label: '奥丁的智慧 (Wisdom)', meaning: '在世界树的倒影中，知识是带刺的冠冕。', background: '当世界还是一片混沌，智慧之泉便已在根须下涌动。你选择的不仅仅是一个词，而是一个世界的基石。' },
  { id: 'ice', label: '尼福尔海姆之霜 (Frost)', meaning: '永恒的寂静，是万物终结的序曲。', background: '寒冷并非生命的对立面，而是万物最纯粹的状态。在冰霜的拥抱中，虚伪将无处遁形。' },
  { id: 'thunder', label: '托尔之怒 (Thunder)', meaning: '雷鸣是正义的战鼓，闪电是混沌的审判。', background: '力量并不总是破坏，它是一种重塑世界的意志。当雷声响起，众神也将为之侧目。' },
  { id: 'chaos', label: '洛基的诡计 (Chaos)', meaning: '秩序的裂痕里，生长着变革的种子。', background: '没有阴影，光芒便毫无意义。混沌是自由的另一种称呼，是尚未被定义的无限可能。' },
  { id: 'fate', label: '诺恩之丝 (Fate)', meaning: '编织者的手指，拨动着众生的琴弦。', background: '过去、现在与未来在泉水中交汇。每一根丝线的断裂，都意味着一个新的传奇开启。' },
  { id: 'courage', label: '英灵殿的荣光 (Courage)', meaning: '向死而生，方能直面诸神的黄昏。', background: '恐惧是凡人的锁链，而勇气是神性的觉醒。在战火与灰烬中，英雄的灵魂才开始闪耀。' },
  { id: 'silence', label: '虚无之境 (Silence)', meaning: '在众神噤声的时刻，真相才开始低语。', background: '语言往往是认知的迷雾。唯有在绝对的寂静中，你才能听见命运齿轮转动的声音。' }
];

export const QUESTIONS: Question[] = [
  { key: 'gender', label: '在这个主题的映射下，你心中的“TA”呈现何种形态？', subtext: '是魁梧的刚毅，还是柔韧的慈悲？(这将决定基础骨架模型)' },
  { key: 'hair', label: 'TA的冠冕——那发丝与首饰，承载着怎样的岁痕？', subtext: '银丝如雪，还是金缕如火？(请描述头部的装饰元素)' },
  { key: 'eyes', label: '透过TA的双眼，我能窥见哪个世界的余晖？', subtext: '描述那双眼睛的颜色、神态与其中蕴含的星辰。' },
  { key: 'attire', label: '身披何种武装或法袍，方能行走于你的神话中？', subtext: '描述整体服饰风格。注意：请避免遮挡四肢的宽大斗篷，以便观察角色结构。' },
  { key: 'decoration', label: '衣服上有什么独特的点缀或结构化装饰？', subtext: '如肩甲纹路、腰带卡扣或服饰花边。注意：不要有手持物，以免干扰骨骼绑定。' },
  { key: 'legs', label: '为了支撑那神圣的躯体，TA的双腿与足部有何细节？', subtext: '描述下肢细节。请确保双腿分立、清晰可见，以便后续进行完美的骨骼绑定。' }
];

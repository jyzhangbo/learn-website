const calc = (a, op, b, result, unit = '颗') => ({ a, op, b, result, unit });
const model = (count, total, per1, balance1, per2, balance2) => ({ count, total, first: { per: per1, balance: balance1 }, second: { per: per2, balance: balance2 } });
const diagram = (mode, caption, model, note, extra = {}) => ({ type: 'allocation', mode, caption, model, note, ...extra });
const step = (title, explanation, diagram, calculation) => ({ title, explanation, diagram, calculation });
const mother = model(5, 17, 3, 2, 4, -3);
const exact = model(6, 30, 3, 12, 5, 0);
const surpluses = model(5, 24, 2, 14, 4, 4);
const deficits = model(5, 23, 6, -7, 8, -17);
const hidden = model(5, 25, 3, 10, 5, 0);
const indirect = model(8, 36, 3, 12, 5, -4);

const coreSurplusLessons = [
  {
    id: 'candy-mother', kind: 'mixed', level: '基础母题', title: '剩2颗，到缺3颗', subtitle: '一盈一亏：把剩和缺接起来', answer: 17, model: mother,
    prompt: '给小朋友分一堆糖，每人分3颗，还剩2颗；每人分4颗，还缺3颗。有几个小朋友？一共有多少颗糖？',
    assumption: '两次都是同一堆糖、同一群小朋友；每次每人分得一样多。',
    connection: '母题先建立一个画面：同一堆糖，从有剩余到不够用，中间相差多少？',
    pitfall: '剩2颗和缺3颗在“恰好分完”的两边，要相加，不能算3−2。',
    takeaway: '总共需要多分2+3=5颗；每人多1颗，所以有5人。糖果总数是3×5+2=17颗。',
    steps: [
      step('先比较两种分法', '人数和糖果总数都没有变。每人从3颗增加到4颗，就会从剩2颗变成还缺3颗。图中先只画一个人的份额，人数用问号表示。', diagram('conditions', '同一群人，同一堆糖，两种分法', mother, '先看每人分多少，以及最后剩多少、缺多少。')),
      step('从剩到缺，一共差5颗', '先把剩下的2颗分出去，才到恰好分完；还要补3颗才够第二种分法。所以两种分法需要的糖相差2+3=5颗。', diagram('balance-gap', '剩2颗 → 恰好 → 缺3颗', mother, '经过“恰好”时，两边的距离要相加。'), calc(2, '+', 3, 5)),
      step('每个小朋友只多拿1颗', '两次每人的分法只相差4−3=1颗。总共多分的5颗，就是给每个小朋友各添1颗。', diagram('per-gap', '每人3颗 → 每人4颗', mother, '亮起的额外一颗，是一个人增加的份量。'), calc(4, '-', 3, 1)),
      step('把5颗按每人1颗分开', '一共需要多分5颗，每人多拿1颗，5÷1=5，所以有5个小朋友。现在才把真正的5个人展开。', diagram('count', '5颗额外的糖，对应5个小朋友', mother, '每一格代表一个小朋友多拿的1颗。'), calc(5, '÷', 1, 5, '人')),
      step('还原总数，检查两种分法', '5人每人3颗，先分出15颗，加上剩下的2颗，共17颗。换成每人4颗，需要20颗，17颗确实还缺3颗。答：有5个小朋友，共17颗糖。', diagram('verify', '3×5+2 = 4×5−3 = 17', mother, '两种分法都还原出同一个总数。'), calc(15, '+', 2, 17)),
    ],
  },
  {
    id: 'exact', kind: 'exact', level: '变式一', title: '这一次，恰好分完', subtitle: '把“恰好”看成剩0颗', answer: 30, model: exact,
    prompt: '给小朋友分糖，每人3颗，还剩12颗；每人5颗，恰好分完。有几个小朋友？一共有多少颗糖？',
    assumption: '人数和糖果总数相同；“恰好分完”表示既不剩，也不缺。',
    connection: '把母题的“缺几颗”换成“恰好”。恰好并不是少了条件，而是剩缺量等于0。',
    pitfall: '“恰好”要当作0来比较；12颗是所有人增加的总量，不是人数。',
    takeaway: '总共多分12颗，每人多分2颗，有6人；每人5颗恰好，共30颗。',
    steps: [
      step('把“恰好”写成0', '第一种分法剩12颗，第二种分法剩0颗。两次仍然是同样的人分同样多的糖。', diagram('conditions', '剩12颗 → 剩0颗', exact, '恰好分完，也是明确的数量条件。')),
      step('一共多分了12颗', '第二次把原来剩下的12颗全部分掉，没有再补糖。因此总共增加的量是12−0=12颗。', diagram('balance-gap', '从剩12颗走到恰好', exact, '不跨过恰好点，直接比较剩余量。'), calc(12, '-', 0, 12)),
      step('每个人多分2颗', '每人从3颗变成5颗，一个人多拿2颗。要把增加的12颗按每人2颗来分。', diagram('per-gap', '每人增加5−3=2颗', exact, '分糖总量的增加，来自每个人相同的增加。'), calc(5, '-', 3, 2)),
      step('求出小朋友人数', '12颗，每2颗分给一个小朋友，能够分成6份，所以有6人。', diagram('count', '12颗额外糖，按每人2颗分', exact, '数出6份，就是6个小朋友。'), calc(12, '÷', 2, 6, '人')),
      step('用恰好的一次求总数', '6人，每人5颗恰好分完，共30颗。检查：每人3颗分出18颗，30−18=12，正好剩12颗。答：有6人，共30颗糖。', diagram('verify', '3×6+12 = 5×6 = 30', exact, '优先选择“恰好”的条件求总量，更直接。'), calc(5, '×', 6, 30)),
    ],
  },
  {
    id: 'two-surpluses', kind: 'two-surpluses', level: '进阶一', title: '两次都还有剩余', subtitle: '两盈：只比较剩余的差', answer: 24, model: surpluses,
    prompt: '给小朋友分糖，每人2颗，还剩14颗；每人4颗，还剩4颗。有几个小朋友？一共有多少颗糖？',
    assumption: '两次分配的人数、糖果总量相同；两次都没有缺糖。',
    connection: '两次都在“剩余”这一边，没有从剩跨到缺，改用两个剩余量相减。',
    pitfall: '不能把14和4相加；第二次只是把14颗中的10颗分掉，还保留了4颗。',
    takeaway: '剩余减少14−4=10颗；每人增加2颗，所以有5人，总数24颗。',
    steps: [
      step('两种分法都剩糖', '每人分得更多后，剩余从14颗减少到4颗。两次都还有糖，说明没有跨过“恰好分完”。', diagram('conditions', '剩14颗 → 还剩4颗', surpluses, '剩余越少，表示分出去的糖越多。')),
      step('只拿剩余的差来比较', '原先剩14颗，现在仍剩4颗，真正多分出去的是14−4=10颗，而不是18颗。', diagram('balance-gap', '14颗中，拿出10颗，留下4颗', surpluses, '两盈在同一边，比的是距离之差。'), calc(14, '-', 4, 10)),
      step('求每个人增加了多少', '每人从2颗增加到4颗，一个人增加2颗。多分的10颗，是每人各增加2颗合起来的。', diagram('per-gap', '每人增加4−2=2颗', surpluses, '先求总共增加多少，再求每人增加多少。'), calc(4, '-', 2, 2)),
      step('用总增加量除以每人增加量', '10颗按照每人2颗分，正好分给5人。因此有5个小朋友。', diagram('count', '10颗，每人多2颗，分给5人', surpluses, '总增加量 ÷ 每人增加量 = 人数。'), calc(10, '÷', 2, 5, '人')),
      step('别忘记加回剩下的糖', '5人每人2颗，分出10颗，另外还剩14颗，共24颗。检查另一次：5×4+4=24。答：有5人，共24颗糖。', diagram('verify', '2×5+14 = 4×5+4 = 24', surpluses, '总数不只是分出的糖，还包括没分掉的糖。'), calc(10, '+', 14, 24)),
    ],
  },
  {
    id: 'two-deficits', kind: 'two-deficits', level: '进阶二', title: '两次都不够分', subtitle: '两亏：比较缺少量的差', answer: 23, model: deficits,
    prompt: '给小朋友分糖，每人6颗，还缺7颗；每人8颗，还缺17颗。有几个小朋友？一共有多少颗糖？',
    assumption: '同一群人分同一堆糖；“缺”表示计划要分的数量超过手里已有的数量。',
    connection: '两次都不够时，缺少量从7变17；增加的是缺口，而不是剩余。',
    pitfall: '求实际总数要从计划分配量中减去缺少量，不能把缺少的糖也当成已有的糖。',
    takeaway: '缺口增加17−7=10颗，每人增加2颗，有5人；实际共有6×5−7=23颗。',
    steps: [
      step('先分清已有和需要', '每人6颗都不够分；每人8颗，需要的糖更多，缺口也更大。虚线标签标出还缺少的糖，不把缺少量算作已有量。', diagram('conditions', '缺7颗 → 缺17颗', deficits, '两次都在“缺少”这一边。')),
      step('缺口增加了10颗', '从缺7颗变成缺17颗，新增加的需求只有17−7=10颗。原来就缺的7颗不能再算一次。', diagram('balance-gap', '缺口由7变17，扩大10颗', deficits, '两亏同样取差，不是17+7。'), calc(17, '-', 7, 10)),
      step('每人增加2颗的需求', '每人原来计划分6颗，后来计划分8颗，所以每个人多需要2颗。', diagram('per-gap', '每人增加8−6=2颗', deficits, '多出来的总需求，来自每个人的增加。'), calc(8, '-', 6, 2)),
      step('把增加的需求分成人数', '总需求增加10颗，每个人增加2颗，10÷2=5，所以有5人。', diagram('count', '10颗新增需求，对应5人', deficits, '即使糖还没凑齐，仍能用需求之差求人数。'), calc(10, '÷', 2, 5, '人')),
      step('从计划数量减掉缺口', '5人每人6颗计划要30颗，但还缺7颗，所以手中只有23颗。检查：5×8−17=23。答：有5人，共23颗糖。', diagram('verify', '6×5−7 = 8×5−17 = 23', deficits, '实际已有 = 计划需要 − 缺少。'), calc(30, '-', 7, 23)),
    ],
  },
  {
    id: 'hidden-balance', kind: 'hidden-balance', level: '综合一', title: '剩下的一袋也要算', subtitle: '先还原隐藏的剩余量', answer: 25, model: hidden,
    prompt: '给小朋友分糖，每人3颗，还剩1袋和2颗，每袋装8颗；每人5颗，恰好分完。有几个小朋友？一共有多少颗糖？',
    assumption: '剩下的袋子里正好有8颗糖；两次是同一群人分同一堆糖。',
    connection: '剩余量没有直接写成几颗，要先把袋装糖和散糖统一成“颗”，再比较分法。',
    pitfall: '不能把“1袋和2颗”当成3颗；袋和颗不是相同单位。',
    takeaway: '剩余先算8+2=10颗，再算每人多2颗，有5人，共25颗糖。',
    steps: [
      step('把1袋和2颗换成10颗', '一袋装8颗，再加上散着的2颗，剩余总量是10颗。先把单位统一，才能进入盈亏比较。', diagram('unpack', '打开1袋：8颗，再加散糖2颗', hidden, '袋装和散装要统一为同一种计数单位。', { bagSize: 8, loose: 2 }), calc(8, '+', 2, 10)),
      step('现在可以比较两种分法', '把题目改写成：每人3颗剩10颗，每人5颗剩0颗。隐藏条件已经处理完了。', diagram('conditions', '剩10颗 → 恰好分完', hidden, '“剩一袋和2颗”已经转换成“剩10颗”。')),
      step('求两种分法的总差', '第二次把这10颗全部分掉，没有剩余，也没有缺少。因此总共多分10颗。', diagram('balance-gap', '剩余从10颗减少到0颗', hidden, '处理完隐藏信息，回到熟悉的恰好模型。'), calc(10, '-', 0, 10)),
      step('求每人多拿多少', '每人从3颗变成5颗，一个人多拿2颗。', diagram('per-gap', '每人5−3=2颗的变化', hidden, '必须用“颗/人”的变化与总量变化对应。'), calc(5, '-', 3, 2)),
      step('求小朋友人数', '10颗多分的糖，每人多拿2颗，分给5人。', diagram('count', '10颗按每人2颗分，得到5人', hidden, '先求人数，再求糖果总量。'), calc(10, '÷', 2, 5, '人')),
      step('还原总量，检查剩余', '每人5颗，5人恰好分完，共25颗。每人3颗时分出15颗，剩10颗，正好是一袋8颗加2颗。答：有5人，共25颗糖。', diagram('verify', '3×5+10 = 5×5 = 25', hidden, '最后要检验题目中原来的袋装条件。'), calc(5, '×', 5, 25)),
    ],
  },
  {
    id: 'indirect-count', kind: 'indirect-count', level: '综合二', title: '求出人数，还没结束', subtitle: '盈亏求人数，再按2人分组', answer: 4, model: indirect,
    prompt: '给同学们分糖，每人3颗，还剩12颗；每人5颗，还缺4颗。这些同学每2人组成一个游戏小组，一共可以组成几个小组？',
    assumption: '两次分糖的人数和糖果总数相同；所有同学都参加分组，每组2人。',
    connection: '盈亏关系求出的是人数，但最终问题是组数；先求中间量，再回答真正的问题。',
    pitfall: '8是人数，不是组数；算出人数后还要除以每组2人。',
    takeaway: '先算(12+4)÷(5−3)=8人，再算8÷2=4组。',
    steps: [
      step('最终问的是几个小组', '分糖条件可以帮助我们求出有多少同学。知道总人数后，还要按每组2人重新分组。', diagram('conditions', '先解决分糖，再解决分组', indirect, '人数是中间量，小组数才是最终所求。')),
      step('求从剩到缺的总差', '从剩12颗到缺4颗，要先分掉12颗，再补4颗。第二种分法总共多需要16颗。', diagram('balance-gap', '剩12颗 → 恰好 → 缺4颗', indirect, '一盈一亏，剩和缺相加。'), calc(12, '+', 4, 16)),
      step('求每人的分配差', '每人从3颗变成5颗，每人增加2颗。', diagram('per-gap', '每人增加5−3=2颗', indirect, '每人增加量要与总增加量对应。'), calc(5, '-', 3, 2)),
      step('先算出8个同学', '16颗额外的糖，每人分2颗，说明一共有8个同学。这个结果还不是游戏小组数。', diagram('count', '16颗额外糖，对应8个同学', indirect, '先记住：8的单位是“人”。'), calc(16, '÷', 2, 8, '人')),
      step('检查刚求出的人数', '8人每人3颗分出24颗，加上剩12颗共36颗；8人每人5颗需要40颗，缺4颗，也对应36颗。两种分法一致。', diagram('verify', '3×8+12 = 5×8−4 = 36', indirect, '人数检验通过，再回答分组问题。'), calc(3, '×', 8, 24)),
      step('每2人分成一组', '8人，每2人一组，8÷2=4，可以组成4个小组。检查：4组×2人=8人。答：可以组成4个小组。', diagram('pairs', '8个同学，两两配对成4组', indirect, '最后一步的单位变成“组”。'), calc(8, '÷', 2, 4, '组')),
    ],
  },
];

export const surplusSections = [
  {id:'basic',title:'基本型',description:'一盈一亏先理解相加；恰好是剩缺为0的特殊情形。'},
  {id:'same-side',title:'同向型',description:'两盈、两亏都在同一边，比较剩余或缺口的差。'},
  {id:'hidden',title:'隐藏条件型',description:'先统一单位、找出实际剩余或每人分配量。'},
  {id:'surplus-synthesis',title:'综合篇',description:'把人数作为中间量，继续解决分组等最终问题。'},
  {id:'surplus-challenge',title:'进阶挑战',description:'人数也改变时，先换算成同一人数再比较。'},
];
const flow=(caption,cards,note)=>({type:'unit-model',mode:'flow',caption,cards,note});
const card=(label,value,unit,options={})=>({label,value,unit,...options});
const hiddenPer=model(6,26,3,8,5,-4);
const changingPeople=model(8,38,3,14,5,-2);
const shareLesson={
  id:'hidden-share',sectionId:'hidden',kind:'hidden-share',level:'隐藏条件 · 每人量',title:'每人再多分2颗',subtitle:'先还原第二次每人的分配量',answer:26,model:hiddenPer,
  prompt:'给小朋友分糖，每人分3颗，还剩8颗；如果每人再多分2颗，就还缺4颗。有几个小朋友？共有多少颗糖？',
  assumption:'两次人数和糖果总量相同；“再多分2颗”是每人都多分2颗。',
  connection:'不再直接给两次每人各分几颗，先把“再多分2颗”还原成第二次每人5颗。',
  pitfall:'第二次每人是3+2=5颗，不能误当作每人2颗；总变化是8+4，不是8−4。',
  takeaway:'第二次每人5颗；总差8+4=12颗，每人差2颗，人数12÷2=6人；总量3×6+8=26颗。',
  steps:[
    step('先还原第二次每人分多少','每人原来分3颗，再多分2颗，是每人分5颗。多2颗不是把第一次的3颗丢掉。',flow('每人3颗，再增加2颗',[card('原来每人',3,'颗'),card('每人多分',2,'颗',{operator:'+'}),card('第二次每人',5,'颗',{operator:'=',active:true})],'先把隐含的分配量写清楚。'),calc(3,'+',2,5)),
    step('现在可以比较剩与缺','统一条件后，两种分法是每人3颗剩8颗、每人5颗缺4颗。人数和总量相同，可以进入基本盈亏模型。',diagram('conditions','隐藏条件展开后，回到一盈一亏',hiddenPer,'先处理题目语言，再套数量关系。')),
    step('求总共多分多少','从剩8颗到缺4颗，先分掉8颗，再补4颗，共需要增加12颗。',diagram('balance-gap','剩8颗 → 恰好 → 缺4颗',hiddenPer,'一盈一亏跨过恰好点，取和。'),calc(8,'+',4,12)),
    step('求每人的增加量','每人从3颗变成5颗，增加2颗，与题目“再多分2颗”一致。',diagram('per-gap','5−3=2颗，检验还原出的条件',hiddenPer,'总变化12颗，分给每人2颗。'),calc(5,'-',3,2)),
    step('先求人数','12颗按照每人多2颗分，共6人。现在再求实际糖果总量。',diagram('count','12颗 ÷ 每人2颗 = 6人',hiddenPer,'别把12颗直接当成人数。'),calc(12,'÷',2,6,'人')),
    step('还原总量并检验','6人每人3颗分出18颗，加剩下8颗，共26颗。检查6×5−4=26，也符合第二种分法。答：有6人，共26颗糖。',diagram('verify','3×6+8 = 5×6−4 = 26',hiddenPer,'两种分法都还原成同一个总量。'),calc(18,'+',8,26)),
  ],
};
const peopleLesson={
  id:'changing-people',sectionId:'surplus-challenge',kind:'changing-people',level:'进阶挑战 · 选学',title:'又来了2个小朋友',subtitle:'先统一人数，才能比较分法',answer:38,model:changingPeople,
  normalization:{extraPeople:2,per:5,originalBalance:-12},
  prompt:'原来给参加活动的小朋友分糖，每人3颗，还剩14颗。后来又来了2个小朋友，糖的总量不变，若每人5颗，还缺12颗。原来有几个小朋友？共有多少颗糖？',
  assumption:'糖果总量不变；第二次人数比第一次多2人，必须先换算成原来的人数。',
  connection:'基本盈亏要求两次人数相同。这次人数变了，先扣除新增2人造成的需求，回到原来的人数。',
  pitfall:'不能直接(14+12)÷(5−3)，因为缺12颗中包含新增2人的需求。应先扣除这2人要的10颗。',
  takeaway:'新来的2人需10颗；只给原来的人每人5颗，其实只缺12−10=2颗。再用(14+2)÷2=8人，共3×8+14=38颗。',
  steps:[
    step('先发现人数也变化了','第一次是原来的人数，第二次又来2人。不能直接把剩14和缺12拿来求人数，因为两次分配的对象数不同。',diagram('changed-people','总糖果不变，但第二次多2人',changingPeople,'先统一人数，再使用盈亏关系。',{change:{extraPeople:2,balance:-12}})),
    step('新增2人共需要10颗','第二次每人5颗，新增2人要2×5=10颗。这10颗是人数变化额外带来的需求。',flow('把新增人数的需求单独拿出来',[card('新增人数',2,'人'),card('每人需要',5,'颗',{operator:'×'}),card('新增需求',10,'颗',{operator:'=',active:true})],'统一的是人数，不是改变糖果总量。'),calc(2,'×',5,10)),
    step('换成只给原来的人分','第二次总共缺12颗；如果不分给新增的2人，需求减少10颗，就只缺2颗。现在得到同一群人的第二种分法：每人5颗，缺2颗。',flow('原来的同一群人，只缺2颗',[card('含新人的缺口',12,'颗'),card('新增需求',10,'颗',{operator:'−'}),card('原人数的缺口',2,'颗',{operator:'=',active:true})],'现在两次人数相同，才可以比较。'),calc(12,'-',10,2)),
    step('统一后求总分配差','原来的人每人3颗剩14，每人5颗缺2。总共多需要14+2=16颗。',diagram('balance-gap','统一人数后：剩14 → 缺2',changingPeople,'这里用缺2，不能再用原题的缺12。'),calc(14,'+',2,16)),
    step('求每人的分配差','每人从3颗增加到5颗，每人多2颗。',diagram('per-gap','每人增加5−3=2颗',changingPeople,'总增加16颗，是给原来每个人各添2颗。'),calc(5,'-',3,2)),
    step('求原来的人数','16÷2=8，原来有8人。后来有10人，两个时刻的人数要分开。',diagram('count','原来8人，每人多2颗',changingPeople,'这里求出的8是原人数，不是后来的人数。'),calc(16,'÷',2,8,'人')),
    step('用原来和后来两种条件检验','原来8人每人3颗，分24颗再加剩14，共38颗。后来10人每人5颗需要50颗，50−38=12，符合题意。答：原来8人，共38颗糖。',diagram('verify','原8人3颗剩14；后10人5颗缺12',changingPeople,'图中同时核对统一后的两种分法；原题的10人条件也要检验。'),calc(24,'+',14,38)),
  ],
};
const surplusMetadata={
  mixed:{sectionId:'basic',level:'基本型 · 一盈一亏',focus:'同一人数、同一总量；剩到缺跨过恰好，数量变化取和。',method:'剩余量 + 缺少量 → 总分配差 → 人数',structure:'人数 = (剩余量+缺少量) ÷ 每人分配差。'},
  exact:{sectionId:'basic',level:'基本型 · 恰好分完',focus:'把恰好看作剩0颗或缺0颗，先统一剩缺表述。',method:'恰好记为0 → 总变化 ÷ 每人变化',structure:'恰好时剩缺量为0；人数 = 剩缺总变化 ÷ 每人分配差。'},
  'two-surpluses':{sectionId:'same-side',level:'同向型 · 两盈',focus:'两次都剩，比较两次剩余量的差，不相加。',method:'较多的剩余 − 较少的剩余 → 总分配差',structure:'人数 = 两次剩余量的差 ÷ 每人分配差。'},
  'two-deficits':{sectionId:'same-side',level:'同向型 · 两亏',focus:'两次都缺，比较缺口增加多少，不相加。',method:'较大的缺口 − 较小的缺口 → 总分配差',structure:'人数 = 两次缺少量的差 ÷ 每人分配差。'},
  'hidden-balance':{sectionId:'hidden',level:'隐藏条件 · 剩余量',focus:'先把袋与颗统一，把隐藏的剩余量算出来。',method:'统一计数单位 → 展开条件 → 基本盈亏',structure:'先还原剩余总量，再用数量变化 ÷ 每人变化求人。'},
  'hidden-share':{sectionId:'hidden',focus:'先展开“每人再多分2颗”，还原第二次每人分5颗。',method:'还原每人分配量 → 同一人数比较',structure:'第二次每人分配量 = 原每人分配量 + 增加量。'},
  'indirect-count':{sectionId:'surplus-synthesis',level:'综合篇 · 中间量',focus:'人数是中间量；求出人数后，继续回答小组数。',method:'盈亏求人 → 按人数分组 → 回答最终问题',structure:'人数 = 总分配差 ÷ 每人分配差；组数 = 人数 ÷ 每组人数。'},
  'changing-people':{sectionId:'surplus-challenge',focus:'先把两次分法统一到原人数，扣除新增人数的需求。',method:'扣除新增需求 → 原人数盈亏模型 → 总量检验',structure:'统一后的缺口 = 原题缺口 − 新增人数×每人分配量。'},
};
export const surplusLessons=[...coreSurplusLessons.slice(0,5),shareLesson,coreSurplusLessons[5],peopleLesson].map(lesson=>({...lesson,conditionLabel:'比较分法的前提',focusLabel:'这题先统一什么',...surplusMetadata[lesson.kind]}));

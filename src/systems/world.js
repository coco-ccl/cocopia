const zones = {
  school: {
    name:'마법학교 중앙 정원',
    ground:'#93b687',
    objects:[
      {id:'shop', type:'npc', name:'마법 도구점', x:320, y:410, color:'#b18a55', icon:'◆'},
      {id:'principal', type:'npc', name:'교장 루멘', x:480, y:410, color:'#a48dd1', icon:'✦'},
      {id:'class', type:'door', name:'마법 교실', x:170, y:278, to:'class', spawn:[480,480]},
      {id:'forest', type:'door', name:'별빛 숲', x:865, y:270, to:'forest', spawn:[95,455]}
    ],
    blocks:[
      [0,0,960,225], [410,225,225,145], [0,470,270,110], [700,470,260,110]
    ]
  },
  class: {
    name:'마법 교실',
    ground:'#d0bc9a',
    objects:[
      {id:'teacher', type:'npc', name:'엘라 선생님', x:475, y:302, color:'#6a98c4', icon:'✧'},
      {id:'school', type:'door', name:'학교 정원', x:480, y:520, to:'school', spawn:[175,310]}
    ],
    blocks:[
      [0,0,960,250], [0,250,255,330], [740,250,220,330]
    ]
  },
  forest: {
    name:'별빛 숲',
    ground:'#73966f',
    objects:[
      {id:'school', type:'door', name:'학교로', x:85, y:470, to:'school', spawn:[845,300]},
      {id:'guardian', type:'npc', name:'숲의 수호자', x:710, y:310, color:'#8ab86c', icon:'♣'},
      {id:'cave', type:'door', name:'봉인된 동굴', x:850, y:245, to:'cave', spawn:[100,470]},
      {id:'slime1', type:'enemy', name:'이끼 슬라임', x:265, y:340},
      {id:'slime2', type:'enemy', name:'이끼 슬라임', x:495, y:350},
      {id:'slime3', type:'enemy', name:'이끼 슬라임', x:590, y:325}
    ],
    blocks:[
      [0,0,960,215], [0,215,100,205], [890,215,70,365]
    ]
  },
  cave: {
    name:'별빛 동굴',
    ground:'#6e7181',
    objects:[
      {id:'forest', type:'door', name:'숲으로', x:90, y:470, to:'forest', spawn:[810,290]},
      {id:'boss', type:'enemy', name:'그림자 골렘', x:670, y:315, boss:true}
    ],
    blocks:[
      [0,0,960,210], [0,210,95,200], [865,210,95,370]
    ]
  }
};


Page({
  data: {
    messages: [],
    inputValue: '',
    isRecording: false,
    dialectType: '四川话',
    dialectTypes: ['四川话', '广东话', '上海话', '闽南语', '东北话'],
    isTranslating: false,
    showVirtualHumanSpeech: true,
    virtualHumanMessage: '欢迎来到方言对话！我是你的方言学习助手，请问有什么可以帮你的吗？',
    currentAvatar: '/assets/images/封面.gif',
    activeTab: 'chat', // 'chat' 或 'quickReply'
    // 新增：动画状态
    isAnimating: false,
    // 新增：快速回复选项，支持多种类型的对话
    quickReplies: [
      '你会说什么方言',
      '教我一句方言',
      '今天天气怎么样',
      '你好',
      '谢谢',
      '再见'
    ]
  },

  onLoad() {
    // 初始化音频上下文
    this.initAudioContext();
    
    // 添加欢迎消息和一些示例对话，让界面更充实
    this.initWelcomeMessages();
    
    // 页面进入动画
    this.startPageAnimation();
  },
  
  // 页面进入动画
  startPageAnimation() {
    this.setData({ isAnimating: true });
    setTimeout(() => {
      this.setData({ isAnimating: false });
    }, 800);
  },
  
  // 初始化欢迎消息和示例对话
  initWelcomeMessages() {
    // 第一条欢迎消息
    this.addMessage('system', '欢迎来到方言对话！我是你的方言学习助手，请问有什么可以帮你的吗？', true);
    
    // 添加延迟的示例对话，让用户看到功能展示
    setTimeout(() => {
      // 模拟用户可能的问题
      this.addMessage('user', '你会说什么方言？');
      
      // 系统响应
      setTimeout(() => {
        this.addMessage('system', '我会说四川话、广东话、上海话、闽南语和东北话，你想听哪种呢？', true);
        
        // 示例方言教学
        setTimeout(() => {
          this.addMessage('user', '教我一句方言');
          setTimeout(() => {
            const dialectExamples = {
              '四川话': '今天教你一句四川话："巴适得板"，意思是很舒服、很好！',
              '广东话': '今天教你一句广东话："好犀利"，意思是很厉害！',
              '上海话': '今天教你一句上海话："老好额"，意思是很好！',
              '闽南语': '今天教你一句闽南语："真好势"，意思是很好、很顺利！',
              '东北话': '今天教你一句东北话："贼毙了"，意思是非常好、太棒了！'
            };
            this.addMessage('system', dialectExamples[this.data.dialectType], true);
          }, 1000);
        }, 1000);
      }, 1000);
    }, 500);
  },

  // 初始化音频上下文
  initAudioContext() {
    this.innerAudioContext = wx.createInnerAudioContext();
  },

  // 添加消息到聊天记录
  addMessage(sender, content, isDialect = false) {
    const messages = this.data.messages;
    messages.push({
      id: messages.length + 1,
      sender: sender, // user, system
      content: content,
      isDialect: isDialect,
      time: new Date().toLocaleTimeString()
    });
    this.setData({ messages });
    // 如果是系统消息，更新虚拟人说话内容
    if (sender === 'system') {
      this.setData({
        showVirtualHumanSpeech: true,
        virtualHumanMessage: content
      });
    }
    // 滚动到底部
    this.scrollToBottom();
  },

  // 滚动到底部
  scrollToBottom() {
    setTimeout(() => {
      const query = wx.createSelectorQuery();
      query.select('.chat-messages').boundingClientRect();
      query.selectViewport().scrollOffset();
      query.exec((res) => {
        res[1].scrollTop = res[0].bottom;
      });
    }, 100);
  },

  // 输入框内容变化
  onInput(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },

  // 发送消息
  sendMessage() {
    const { inputValue } = this.data;
    
    // 增强的输入验证
    if (!inputValue || !inputValue.trim()) {
      wx.showToast({
        title: '请输入消息内容',
        icon: 'none'
      });
      return;
    }

    try {
      // 添加用户消息
      this.addMessage('user', inputValue);
      
      // 清空输入框
      this.setData({ inputValue: '' });

      // 模拟系统回复
      this.simulateSystemReply(inputValue);
    } catch (error) {
      console.error('发送消息失败:', error);
      wx.showToast({
        title: '发送失败，请重试',
        icon: 'none'
      });
    }
  },

  // 快速回复
  quickReply(e) {
    const { text } = e.currentTarget.dataset;
    // 切换到聊天标签页
    this.setData({ activeTab: 'chat' });
    // 设置输入框内容
    this.setData({ inputValue: text });
    // 发送消息
    this.sendMessage();
  },

  // 切换选项卡
  switchTab(e) {
    const { tab } = e.currentTarget.dataset;
    this.setData({ activeTab: tab });
  },

  // 模拟系统回复 - 增强版，支持更多对话场景
  simulateSystemReply(userInput) {
    // 扩展的回复逻辑，提供更丰富的对话体验
    let replies = {
      '你好': '你好呀！很高兴和你用方言交流～今天想学哪种方言呢？',
      '谢谢': '不用谢，有什么问题随时问我！学习方言很有趣吧？',
      '再见': '再见啦，下次再一起学方言！记得多练习哦～',
      '你会说什么方言': '我会说四川话、广东话、上海话、闽南语和东北话，你想听哪种呢？',
      '教我一句方言': this.getDialectExample(),
      '今天天气怎么样': `今天天气应该不错！用${this.data.dialectType}说"天气"就是"${this.getDialectWord('天气')}"`,
      '四川话': '四川话很有趣的！四川人爱说"巴适"表示舒服，"安逸"表示好，"瓜娃子"有时候是亲昵的称呼哦～',
      '广东话': '广东话又叫粤语，是中国方言里很有特色的一种。广东人常用"点样"表示怎么样，"食饭"表示吃饭，"饮咗茶未"是问喝了茶没有。',
      '上海话': '上海话软软糯糯的很好听！上海人说"阿拉"是我们，"侬"是你，"白相"是玩，"交关"是很、非常的意思。',
      '闽南语': '闽南语在福建和台湾很流行！"吃饭"叫"食饭"，"睡觉"叫"困"，"你好"是"恁好"，"谢谢"是"感谢"。',
      '东北话': '东北话直率又幽默！东北人常说"贼拉好"是特别好，"唠嗑"是聊天，"杠杠的"是非常好，"得劲"是舒服。',
      '怎么学习方言': '学习方言最好的方法是多听多说！可以通过听歌、看本地电视剧、和当地人交流来练习。我也可以教你一些基础词汇哦～',
      '方言有什么用': '方言是我们传统文化的重要组成部分，它承载着地方的历史、文化和情感。学习方言可以更好地了解不同地区的风土人情，也能增进人与人之间的亲切感。'
    };

    // 智能匹配回复，不区分大小写和标点符号
    const normalizedInput = userInput.replace(/[^一-龥a-zA-Z0-9]/g, '').toLowerCase();
    let reply = replies[userInput] || 
                Object.keys(replies).find(key => key.replace(/[^一-龥a-zA-Z0-9]/g, '').toLowerCase() === normalizedInput)?.value ||
                `我现在还不太明白"${userInput}"是什么意思，不过我会努力学习的！用${this.data.dialectType}说可能是"${userInput}${Math.random() > 0.5 ? '嘞' : '哒'}"`;
    
    // 显示正在输入状态
    this.setData({ isTranslating: true });
    
    // 延迟回复，模拟思考和翻译过程（根据回复长度调整延迟时间）
    const delayTime = 1000 + Math.min(reply.length * 5, 2000);
    setTimeout(() => {
      this.setData({ isTranslating: false });
      this.addMessage('system', reply, true);
    }, delayTime);
  },

  // 获取方言示例句子
  getDialectExample() {
    const dialectExamples = {
      '四川话': '今天教你一句四川话："巴适得板"，意思是很舒服、很好！',
      '广东话': '今天教你一句广东话："好犀利"，意思是很厉害！',
      '上海话': '今天教你一句上海话："老好额"，意思是很好！',
      '闽南语': '今天教你一句闽南语："真好势"，意思是很好、很顺利！',
      '东北话': '今天教你一句东北话："贼毙了"，意思是非常好、太棒了！'
    };
    return dialectExamples[this.data.dialectType] || '今天我们来学一句有趣的方言吧！';
  },

  // 获取方言词汇 - 扩展更多常用词汇
  getDialectWord(word) {
    const dialectWords = {
      '四川话': {
        '天气': '天气',
        '你好': '你好',
        '谢谢': '谢谢',
        '吃饭': '吃饭',
        '睡觉': '睡觉',
        '漂亮': '巴适',
        '好': '安逸',
        '朋友': '兄弟',
        '今天': '今儿',
        '明天': '明儿'
      },
      '广东话': {
        '天气': '天气',
        '你好': '你好',
        '谢谢': '多谢',
        '吃饭': '食饭',
        '睡觉': '瞓觉',
        '漂亮': '靓',
        '好': '好',
        '朋友': '朋友',
        '今天': '今日',
        '明天': '听日'
      },
      '上海话': {
        '天气': '天气',
        '你好': '侬好',
        '谢谢': '谢谢',
        '吃饭': '吃饭',
        '睡觉': '睏觉',
        '漂亮': '漂亮',
        '好': '好',
        '朋友': '朋友',
        '今天': '今朝',
        '明天': '明朝'
      },
      '闽南语': {
        '天气': '天气',
        '你好': '恁好',
        '谢谢': '感谢',
        '吃饭': '食饭',
        '睡觉': '困',
        '漂亮': '水',
        '好': '好',
        '朋友': '朋友',
        '今天': '今日',
        '明天': '明日'
      },
      '东北话': {
        '天气': '天儿',
        '你好': '你好',
        '谢谢': '谢谢',
        '吃饭': '吃饭',
        '睡觉': '睡觉',
        '漂亮': '带劲',
        '好': '贼拉好',
        '朋友': '哥们儿',
        '今天': '今儿个',
        '明天': '明儿个'
      }
    };
    return dialectWords[this.data.dialectType]?.[word] || word;
  },

  // 切换录音状态
  toggleRecord() {
    const newState = !this.data.isRecording;
    this.setData({ isRecording: newState });
    
    // 模拟录音功能
    const toastText = newState ? '正在录音...\n请说方言内容' : '录音已停止';
    wx.showToast({
      title: toastText,
      icon: 'none',
      duration: 1500
    });
    
    // 如果停止录音，模拟语音识别结果
    if (!newState) {
      setTimeout(() => {
        this.setData({ inputValue: '教我一句方言' });
        wx.showToast({
          title: '识别成功！点击发送',
          icon: 'success',
          duration: 1500
        });
      }, 1000);
    }
  },

  // 切换方言类型
  changeDialect() {
    const { dialectTypes, dialectType } = this.data;
    const currentIndex = dialectTypes.indexOf(dialectType);
    const nextIndex = (currentIndex + 1) % dialectTypes.length;
    const newDialect = dialectTypes[nextIndex];
    this.setData({ dialectType: newDialect });
    this.addMessage('system', `现在我将用${newDialect}和你对话！`, true);
  },

  // 分享对话
  shareDialogue() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  // 播放方言
  playDialect(e) {
    const { content } = e.currentTarget.dataset;
    wx.showToast({
      title: '正在播放方言...',
      icon: 'none',
      duration: 1000
    });
    // 实际项目中应该调用语音合成API播放方言
  },

  // 页面卸载时清理资源
  onUnload() {
    if (this.innerAudioContext) {
      this.innerAudioContext.destroy();
    }
  },

  // 分享给朋友
  onShareAppMessage() {
    return {
      title: '方言对话 - 学习中国各地方言',
      path: '/pages/dialogue/dialogue',
      imageUrl: '/assets/images/p1.jpg'
    };
  },

  // 分享到朋友圈
  onShareTimeline() {
    return {
      title: '方言对话 - 学习中国各地方言',
      query: 'dialectType=' + this.data.dialectType,
      imageUrl: '/assets/images/p1.jpg'
    };
  }
});
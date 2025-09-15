Page({
  data: {
    speechText: "你好，我是方言互动虚拟人~",
    ttsUrl: "" // 后续填讯飞 TTS 返回的音频 URL
  },

  onLoad() {
    this.recorder = wx.getRecorderManager()
    this.innerAudioContext = wx.createInnerAudioContext()
  },

  startRecord() {
    this.recorder.start({ format: "mp3" })
    wx.showToast({ title: "录音中...", icon: "none" })
  },

  stopRecord() {
    this.recorder.stop()
    this.recorder.onStop((res) => {
      wx.showToast({ title: "录音完成", icon: "success" })

      // 模拟用户输入
      const userText = "我说了一句话（模拟）"
      this.setData({ speechText: userText })

      // 模拟虚拟人回应
      setTimeout(() => {
        const botText = "收到啦！我用方言回复你~"
        this.setData({ speechText: botText })
        this.playVoice()
      }, 800)
    })
  },

  playVoice() {
    if (!this.data.ttsUrl) {
      wx.showToast({ title: "请先配置 TTS 音频", icon: "none" })
      return
    }
    this.innerAudioContext.src = this.data.ttsUrl
    this.innerAudioContext.play()
  },

  goGame() {
    wx.navigateTo({ url: "/pages/game/game" })
  },

  goStory() {
    wx.navigateTo({ url: "/pages/story/story" })
  }
})

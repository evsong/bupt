Page({
  data: {
    question: "“吃了吗？” 在某地方言中是什么意思？",
    options: ["打招呼", "真的问吃饭没"],
    result: ""
  },

  answerA() {
    this.setData({ result: "✅ 正确！这是打招呼。" })
  },

  answerB() {
    this.setData({ result: "❌ 不对哦，再试试！" })
  }
})

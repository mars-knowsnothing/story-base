// 测试导出功能
const testCharacter = {
  id: 1,
  name: "张三",
  age: "25岁",
  gender: "男",
  occupation: "软件工程师",
  personality: "性格开朗，善于沟通，但有时过于完美主义。喜欢挑战新技术，对工作认真负责。",
  appearance: "中等身材，戴眼镜，总是穿着整洁的衬衫。眼神专注而友善。",
  background: "从小就对计算机感兴趣，大学学习计算机科学，毕业后在一家互联网公司工作。",
  goals: "希望成为技术专家，同时平衡好工作与生活。",
  relationships: "与同事关系融洽，有几个志同道合的朋友。",
  story_settings_id: 1,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString()
};

const testExport = () => {
  const getSettingsName = (id) => "现代都市小说";
  
  let markdown = `# ${testCharacter.name} - 角色设定\n\n`;
  markdown += `**所属设定**: ${getSettingsName(testCharacter.story_settings_id)}\n`;
  markdown += `**导出时间**: ${new Date().toLocaleString('zh-CN')}\n\n`;
  
  // 基本信息表格
  markdown += `## 基本信息\n\n`;
  markdown += `| 属性 | 信息 |\n`;
  markdown += `|------|------|\n`;
  markdown += `| 姓名 | ${testCharacter.name} |\n`;
  if (testCharacter.age) markdown += `| 年龄 | ${testCharacter.age} |\n`;
  if (testCharacter.gender) markdown += `| 性别 | ${testCharacter.gender} |\n`;
  if (testCharacter.occupation) markdown += `| 职业 | ${testCharacter.occupation} |\n`;
  markdown += `| 所属设定 | ${getSettingsName(testCharacter.story_settings_id)} |\n`;
  markdown += `\n`;
  
  // 详细信息
  if (testCharacter.personality) {
    markdown += `## 性格特征\n\n`;
    markdown += `${testCharacter.personality}\n\n`;
  }
  
  if (testCharacter.appearance) {
    markdown += `## 外貌描述\n\n`;
    markdown += `${testCharacter.appearance}\n\n`;
  }
  
  if (testCharacter.background) {
    markdown += `## 背景故事\n\n`;
    markdown += `${testCharacter.background}\n\n`;
  }
  
  if (testCharacter.goals) {
    markdown += `## 目标动机\n\n`;
    markdown += `${testCharacter.goals}\n\n`;
  }
  
  if (testCharacter.relationships) {
    markdown += `## 人际关系\n\n`;
    markdown += `${testCharacter.relationships}\n\n`;
  }
  
  console.log("Generated Markdown:");
  console.log(markdown);
  
  return markdown;
};

// 执行测试
testExport();
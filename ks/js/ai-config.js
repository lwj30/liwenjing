/* ============================================================
   项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
   作者：24001011030 李汶静
   时间：2026-12-12
   文件：js/ai-config.js  大模型接入配置（智谱 AI · GLM-4-Flash）
   说明：
     1. 前端不保存任何 API Key，统一走自己的后端代理 /api/ai/chat，
        密钥只存在服务器环境变量 LI_AI_API_KEY 中；
     2. 因此代码可以公开上传 GitHub，别人拿不到密钥；
     3. 模型品牌与名称由后端 /api/ai/status 返回，无需在前端写死。
============================================================ */

const LI_AI_CONFIG = {
  /* 后端代理地址（相对路径，自动使用 LI_API_BASE） */
  chatPath: '/api/ai/chat',
  statusPath: '/api/ai/status',

  /* 前端展示用的兜底文案，实际以服务端返回为准 */
  brand: '智谱 AI',
  model: 'glm-4-flash',

  /* 调用参数 */
  temperature: 0.7,
  timeout: 40000
};

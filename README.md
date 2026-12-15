# 谜局 AI（MVP）

基于 Cloudflare Workers + Durable Objects 的多人在线剧本杀原型。

## 当前版本包含
- 创建房间、邀请码加入（最多 4 人）
- Durable Object 房间状态与 WebSocket 实时同步
- 每名玩家单独收到自己的角色秘密
- 公共聊天、调查线索、阶段推进、投票和结局
- 浏览器中文语音播报（使用设备自带 SpeechSynthesis）

## 部署
1. 在 Cloudflare 创建 Workers 项目并连接此 GitHub 仓库，或在本地运行 `npm install`。
2. 安装 Wrangler 后执行 `npx wrangler login`。
3. 执行 `npm run deploy`。
4. 使用部署后的 `workers.dev` 地址访问。

## 重要说明
这是可运行的联机原型，不是完整商业版本。当前示例剧本为固定内容；AI DM 使用规则和预设文本，不调用大模型。上线前还应增加房间过期清理、重连身份校验、主持权限转移、内容审核、速率限制和更完整的投票/胜负规则。

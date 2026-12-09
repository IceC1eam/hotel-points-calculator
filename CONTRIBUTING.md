# 参与贡献 / Contributing

感谢你对 **Hotel Loyalty Points Calculator** 的关注！欢迎提交 Issue 或 Pull Request。

Thanks for your interest in **Hotel Loyalty Points Calculator**! Issues and Pull Requests are welcome.

## 贡献方向 / What You Can Contribute
- 更新各酒店集团最新积分规则、会员等级变更或贬值背景说明（`src/data/hotelPrograms.ts` & `src/i18n/programEn.ts`）
- 补充新的酒店集团或高频促销活动模板
- 优化移动端交互体验或新增实用计算模块
- 补充单元测试（`src/engine/calculator.test.ts`）

## 开发流程 / Development Workflow
```bash
npm install
npm test         # 确保全部单元测试通过 / Ensure all unit tests pass
npm run build    # 确保 TypeScript 与单文件打包零报错 / Ensure clean TS & singlefile build
```

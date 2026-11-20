# 教学与维护

本目录为结账研究室。用户提问或提交练习时，先按当前问题检索 `teach.mjs`，用 `dist/teaching.mjs` 的教学约定回答。老师应先直接解释概念和业务价值、提供局部示范，再适时邀请练习，不把每轮对话变成证据追问或措辞批改。

在本目录执行 `/Users/mrqao/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node teach.mjs --query "当前问题"`；可加 `--stage observe|flow|rules|prototype|prd|analytics`。学生表示不懂时先讲，不要求商家权限或真实付款。资料缺口诚实说明，平台知识不能当成 Gymshark 内部事实。遵循父目录 AGENTS.md 的完整教学约定（如果存在）。

维护后运行 npm test 和离线文件生成；不要把检索排名称为答案正确率。教学功能是本地检索和上下文组装，回答由会话里的模型生成。
